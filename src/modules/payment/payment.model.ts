import { Knex } from "knex";
import db from "../../db/connection";
import config from "../../config/config";
import { 
    ICreatePaymentInput, 
    IPayment, 
    PaymentStatus 
} from "./payment.types";

const TB_PAYMENTS = config.tables.TB_PAYMENTS;

class PaymentModel {

    createPayment = async (data: ICreatePaymentInput, trx?: Knex.Transaction): Promise<IPayment> => {
        const query = trx || db;

        const [payment] = await query(TB_PAYMENTS)
        .insert(data)
        .returning('*');

        return payment;
    };

    getPaymentById = async (id: number, trx?: Knex.Transaction): Promise<IPayment | null> => {
        const query = trx || db;

        const payment = await query(TB_PAYMENTS)
        .where({ id })
        .first();

        return payment ?? null;
    };

    getPaymentByMerchantTransId = async (merchant_trans_id: string, trx?: Knex.Transaction): Promise<IPayment | null> => {
        const query = trx || db;

        const payment = await query(TB_PAYMENTS)
        .where({ merchant_trans_id })
        .first();

        return payment ?? null;
    };

    getPaymentsByUser = async (user_id: number, trx?: Knex.Transaction): Promise<IPayment[]> => {
        const query = trx || db;

        return query(TB_PAYMENTS)
        .where({ user_id })
        .orderBy('created_at', 'desc');
    };

    updatePaymentStatus = async (id: number, status: PaymentStatus, trx?: Knex.Transaction): Promise<IPayment> => {
        const query = trx || db;

        const [payment] = await query(TB_PAYMENTS)
        .where({ id })
        .update({
            status,
            updated_at: db.fn.now()
        }).returning('*');

        return payment;
    };

    setClickTransId = async (id: number, click_trans_id: string, trx?: Knex.Transaction): Promise<IPayment> => {
        const query = trx || db;

        const [payment] = await query(TB_PAYMENTS)
        .where({ id })
        .update({
            click_trans_id,
            updated_at: db.fn.now()
        }).returning('*');

        return payment;
    };

    setBookingId = async (id: number, booking_id: number, trx?: Knex.Transaction): Promise<IPayment> => {
        const query = trx || db;

        const [payment] = await query(TB_PAYMENTS)
        .where({ id })
        .update({
            booking_id,
            updated_at: db.fn.now()
        }).returning('*');

        return payment;
    };
}

export default new PaymentModel();