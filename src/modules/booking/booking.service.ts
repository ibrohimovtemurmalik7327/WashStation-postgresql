import db from "../../db/connection";
import config from "../../config/config";
import bookingModel from "./booking.model";
import machineModel from "../machine/machine.model";
import branchModel from "../branch/branch.model";
import { findCombination } from "../../helpers/slotHelper";
import { addMinutesToTime } from "../../helpers/timeHelper";
import { checkBookingFinished } from "../../helpers/bookingHelper";
import { releaseMachines, occupyMachines } from "../../helpers/machineHelper";
import {
    BookingStatus,
    IBooking,
    IBookingDetail,
    ICreateBookingDto,
    ICreateBookingMachineInput
} from "./booking.types";
import { IServiceResponse } from "../../types/common.types";
import { BranchStatus } from "../branch/branch.types";

const DURATION_MIN = config.booking.durationMinutes;
const INTERVAL_MIN = config.booking.intervalMinutes;

class BookingService {
    
    createBooking = async (user_id: number, data: ICreateBookingDto): Promise<IServiceResponse<IBookingDetail>> => {
        try {
            return db.transaction(async(trx) => {
                const { branch_id, date, start_time, total_kg } = data;

                const branch = await branchModel.getBranchById(branch_id, trx);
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
                const wash_end_time = addMinutesToTime(start_time, DURATION_MIN);

                const availableMachines = await machineModel.getAvailableMachinesByDateTime(
                    branch_id, date, start_time, end_time, trx
                );

                if (!availableMachines.length) {
                    return {
                        success: false,
                        error: 'NO_AVAILABLE_MACHINES'
                    };
                }

                const combination = findCombination(total_kg, availableMachines);
                if (!combination) {
                    return {
                        success: false,
                        error: 'NO_AVAILABLE_COMBINATION'
                    };
                }

                const booking = await bookingModel.createBooking({
                    user_id,
                    branch_id,
                    date,
                    start_time,
                    end_time: wash_end_time,
                    total_kg
                }, trx);

                const bookingMachines: ICreateBookingMachineInput[] = combination.map(m => ({
                    booking_id: booking.id,
                    machine_id: m.id,
                    capacity_kg: m.capacity_kg
                }));

                await bookingModel.createBookingMachines(bookingMachines, trx);
                await occupyMachines(combination, trx);

                const result = await bookingModel.getBookingById(booking.id, trx);
                if (!result) throw new Error('Failed to fetch created booking');

                return {
                    success: true,
                    data: result
                }
            });
        } catch (error) {
            console.error('BookingService.createBooking error:', error);
            
            return {
                success: false,
                error: 'INTERNAL_ERROR'
            }
        }
    };

    getMyBookings = async (user_id: number): Promise<IServiceResponse<IBooking[]>> => {
        try {
            const bookings = await bookingModel.getBookingsByUser(user_id);
            return {
                success: true,
                data: bookings
            }
        } catch (error) {
            console.error('BookingService.getMyBookings error:', error);
            
            return {
                success: false,
                error: 'INTERNAL_ERROR'
            };
        }
    };

    getMyBookingById = async (user_id: number, booking_id: number): Promise<IServiceResponse<IBookingDetail>> => {
        try {
            const booking = await bookingModel.getBookingById(booking_id);
            if (!booking) {
                return {
                    success: false,
                    error: 'BOOKING_NOT_FOUND'
                };
            }

            if (booking.user_id !== user_id) {
                return {
                    success: false,
                    error: 'FORBIDDEN'
                };
            }

            return {
                success: true,
                data: booking
            };
        } catch (error) {
            console.error('BookingService.getMyBookingById error:', error);
            
            return {
                success: false,
                error: 'INTERNAL_ERROR'
            };
        }
    };

    cancelBooking = async (user_id: number, booking_id: number): Promise<IServiceResponse<IBookingDetail>> => {
        try {
            return db.transaction(async(trx) => {
                const booking = await bookingModel.getBookingById(booking_id, trx);
                if (!booking) {
                    return {
                        success: false,
                        error: 'BOOKING_NOT_FOUND'
                    };
                }

                if (booking.user_id !== user_id) {
                    return {
                        success: false,
                        error: 'FORBIDDEN'
                    };
                }

                const finished = checkBookingFinished(booking);
                if (finished) {
                    return {
                        success: false,
                        error: finished
                    };
                }

                if (booking.status === BookingStatus.ACTIVE) {
                    return {
                        success: false,
                        error: 'BOOKING_ALREADY_STARTED'
                    };
                }

                await releaseMachines(booking.machines, trx);

                const result = await bookingModel.updateBookingStatus(booking_id, BookingStatus.CANCELLED, trx);
                if (!result) throw new Error('Failed to cancel booking');

                return {
                    success: true, 
                    data: result
                };
            });
        } catch (error) {
            console.error('BookingService.cancelBooking error:', error);
            
            return {
                success: false,
                error: 'INTERNAL_ERROR'
            };
        }
    };

    getBookingsByBranch = async (branch_id: number, date?: string): Promise<IServiceResponse<IBooking[]>> => {
        try {
            const branch = await branchModel.getBranchById(branch_id);
            if (!branch) {
                return {
                    success: false,
                    error: 'BRANCH_NOT_FOUND'
                };
            }

            const bookings = await bookingModel.getBookingsByBranch(branch_id, date);
            return {
                success: true,
                data: bookings
            };
        } catch (error) {
            console.error('BookingService.getBookingsByBranch error:', error);
            
            return {
                success: false,
                error: 'INTERNAL_ERROR'
            };
        }
    };

    completeBooking = async (booking_id: number): Promise<IServiceResponse<IBookingDetail>> => {
        try {
            return db.transaction(async(trx) => {
                const booking = await bookingModel.getBookingById(booking_id, trx);
                if (!booking) {
                    return {
                        success: false,
                        error: 'BOOKING_NOT_FOUND'
                    };
                }

                const finished = checkBookingFinished(booking);
                if (finished) {
                    return {
                        success: false,
                        error: finished
                    };
                }

                await releaseMachines(booking.machines, trx);

                const result = await bookingModel.updateBookingStatus(booking_id, BookingStatus.COMPLETED, trx);

                if (!result) throw new Error('Failed to complete booking');

                return {
                    success: true,
                    data: result
                }
            });
        } catch (error) {
            console.error('BookingService.completeBooking error:', error);
            
            return {
                success: false,
                error: 'INTERNAL_ERROR'
            };
        }
    };
}

export default new BookingService();