    import db from "../../db/connection";
    import config from "../../config/config";
    import paymentModel from "./payment.model";
    import bookingModel from "../booking/booking.model";
    import machineModel from "../machine/machine.model";
    import branchModel from "../branch/branch.model";
    import { findCombination } from "../../helpers/slotHelper";
    import { addMinutesToTime } from "../../helpers/timeHelper";
    import { occupyMachines } from "../../helpers/machineHelper";
    import { generateMerchantTransId, verifySignString } from "../../helpers/paymentHelper";
    import {
        IPayment,
        ICreatePaymentDto,
        ICreatePaymentInput,
        IClickPrepareDto,
        IClickCompleteDto,
        IClickPrepareResponse,
        IClickCompleteResponse,
        IPaymentCreateResult,
        PaymentStatus,
    } from "./payment.types";
    import { IServiceResponse } from "../../types/common.types";
    import { BranchStatus } from "../branch/branch.types";
    import { ICreateBookingMachineInput } from "../booking/booking.types";

    const DURATION_MIN = config.booking.durationMinutes;
    const INTERVAL_MIN = config.booking.intervalMinutes;
    const PRICE_PER_KG = config.billing.pricePerKg;
    const SERVICE_ID   = config.click.serviceId;

    class PaymentService {

        createPayment = async (user_id: number, data: ICreatePaymentDto): Promise<IServiceResponse<IPaymentCreateResult>> => {
            try {
                const { branch_id, date, start_time, total_kg } = data;

                const branch = await branchModel.getBranchById(branch_id);
                if (!branch) {
                    return {
                        success: false,
                        error: 'BRANCH_NOT_FOUND'
                    };
                }

                if (branch.status !== BranchStatus.ACTIVE) {
                    return {
                        success: false,
                        error: 'BRANCH_INACTIVE'
                    };
                }

                const end_time = addMinutesToTime(start_time, DURATION_MIN + INTERVAL_MIN);

                const availableMachines = await machineModel.getAvailableMachinesByDateTime(branch_id, date, start_time, end_time);

                const combination = findCombination(total_kg, availableMachines);
                if (!combination) {
                    return {
                        success: false,
                        error: 'NO_AVAILABLE_COMBINATION'
                    };
                }

                const amount = total_kg * PRICE_PER_KG;
                const merchant_trans_id = generateMerchantTransId();

                const input: ICreatePaymentInput = {
                    user_id,
                    branch_id,
                    date,
                    start_time,
                    total_kg,
                    amount,
                    merchant_trans_id
                };

                const payment = await paymentModel.createPayment(input);

                const payment_url = 
                `https://my.click.uz/services/pay?service_id=${SERVICE_ID}&merchant_id=${config.click.merchantId}&amount=${amount}&transaction_param=${merchant_trans_id}`;

                return {
                    success: true,
                    data: { 
                        payment_id: payment.id, 
                        amount, 
                        merchant_trans_id, 
                        payment_url 
                    }
                };
            } catch (error) {
                console.error('PaymentService.createPayment error:', error);
                
                return {
                    success: false,
                    error: 'INTERNAL_ERROR'
                };
            }
        };

        prepare = async (data: IClickPrepareDto): Promise<IClickPrepareResponse> => {
            const { click_trans_id, merchant_trans_id, amount } = data;

            if (!verifySignString(data)) {
                return {
                    click_trans_id,
                    merchant_trans_id,
                    merchant_prepare_id: 0,
                    error: -1,
                    error_note: 'SIGN CHECK FAILED'
                };
            }

            const payment = await paymentModel.getPaymentByMerchantTransId(merchant_trans_id);
            if (!payment) {
                return {
                    click_trans_id, 
                    merchant_trans_id,
                    merchant_prepare_id: 0,
                    error: -5,
                    error_note: 'PAYMENT NOT FOUND'
                }
            }

            if (payment.status === PaymentStatus.PAID) {
                return {
                    click_trans_id,
                    merchant_trans_id,
                    merchant_prepare_id: payment.id,
                    error: -4,
                    error_note: 'ALREADY PAID'
                };
            }

            if (payment.status === PaymentStatus.CANCELLED) {
                return {
                    click_trans_id, 
                    merchant_trans_id,
                    merchant_prepare_id: payment.id,
                    error: -9,
                    error_note: 'PAYMENT CANCELLED'
                };
            }

            if (Math.abs(payment.amount - amount) > 0.01) {
                return {
                    click_trans_id,
                    merchant_trans_id,
                    merchant_prepare_id: payment.id,
                    error: -2,
                    error_note: 'INCORRECT PARAMETER AMOUNT'
                };
            }

            await paymentModel.setClickTransId(payment.id, String(click_trans_id));

            return {
                click_trans_id,
                merchant_trans_id,
                merchant_prepare_id: payment.id,
                error: 0,
                error_note: 'SUCCESS'
            };
        };

        complete = async (data: IClickCompleteDto): Promise<IClickCompleteResponse> => {
            const { click_trans_id, merchant_trans_id, merchant_prepare_id } = data;

            if (!verifySignString(data, merchant_prepare_id)) {
                return {
                    click_trans_id,
                    merchant_trans_id,
                    merchant_confirm_id: 0,
                    error: -1,
                    error_note: 'SIGN CHECK FAILED'
                };
            }

            const payment = await paymentModel.getPaymentByMerchantTransId(merchant_trans_id);
            if (!payment) {
                return {
                    click_trans_id,
                    merchant_trans_id,
                    merchant_confirm_id: 0,
                    error: -5,
                    error_note: 'PAYMENT NOT FOUND'
                };
            }

            if (payment.status === PaymentStatus.PAID) {
                return {
                    click_trans_id,
                    merchant_trans_id,
                    merchant_confirm_id: payment.id,
                    error: -4,
                    error_note: 'ALREADY PAID'
                };
            }

            if (payment.status === PaymentStatus.CANCELLED) {
                return {
                    click_trans_id,
                    merchant_trans_id, 
                    merchant_confirm_id: payment.id,
                    error: -9,
                    error_note: 'PAYMENT CANCELLED'
                };
            }

            if (data.error < 0) {
                await paymentModel.updatePaymentStatus(payment.id, PaymentStatus.FAILED);
                return {
                    click_trans_id,
                    merchant_trans_id,
                    merchant_confirm_id: payment.id,
                    error: 0,
                    error_note: 'SUCCESS'
                };
            }

            try {
                return db.transaction(async(trx) => {
                    const { branch_id, date, start_time, total_kg } = payment;

                    const end_time      = addMinutesToTime(start_time, DURATION_MIN + INTERVAL_MIN);
                    const wash_end_time = addMinutesToTime(start_time, DURATION_MIN);

                    const availableMachines = await machineModel.getAvailableMachinesByDateTime(branch_id, date, start_time, end_time, trx);

                    const combination = findCombination(total_kg, availableMachines);
                    if (!combination) {
                        await paymentModel.updatePaymentStatus(payment.id, PaymentStatus.FAILED, trx);
                        return {
                            click_trans_id,
                            merchant_trans_id, 
                            merchant_confirm_id: payment.id,
                            error: -8, 
                            error_note: 'NO_AVAILABLE_COMBINATION'
                        };
                    }

                    const booking = await bookingModel.createBooking({
                        user_id: payment.user_id,
                        branch_id,
                        date,
                        start_time,
                        end_time: wash_end_time,
                        total_kg
                    }, trx);

                    const bookingMachines: ICreateBookingMachineInput[] = combination.map(m => ({
                        booking_id:  booking.id,
                        machine_id:  m.id,
                        capacity_kg: m.capacity_kg
                    }));

                    await bookingModel.createBookingMachines(bookingMachines, trx);
                    await occupyMachines(combination, trx);

                    await paymentModel.updatePaymentStatus(payment.id, PaymentStatus.PAID, trx);
                    await paymentModel.setBookingId(payment.id, booking.id, trx);

                    return {
                        click_trans_id,
                        merchant_trans_id, 
                        merchant_confirm_id: payment.id,
                        error: 0,
                        error_note: 'SUCCESS'
                    };
                });
            } catch (error) {
                console.error('PaymentService.complete error:', error);
                await paymentModel.updatePaymentStatus(payment.id, PaymentStatus.FAILED);
                
                return {
                    click_trans_id,
                    merchant_trans_id,
                    merchant_confirm_id: payment.id,
                    error: -6, 
                    error_note: 'INTERNAL_ERROR'
                };
            }
        };

        getMyPayments = async (user_id: number): Promise<IServiceResponse<IPayment[]>> => {
            try {
                const payments = await paymentModel.getPaymentsByUser(user_id);
                return {
                    success: true,
                    data: payments
                }
            } catch (error) {
                console.error('PaymentService.getMyPayments error:', error);
                
                return {
                    success: false,
                    error: 'INTERNAL_ERROR'
                };
            }
        };
    }

    export default new PaymentService();