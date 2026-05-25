import { Knex } from "knex";
import db from "../../db/connection";
import config from "../../config/config";
import { 
    IBooking, 
    ICreateBookingInput, 
    ICreateBookingMachineInput, 
    BookingStatus,
    IBookingDetail, 
} from "./booking.types";

const TB_BOOKINGS = config.tables.TB_BOOKINGS;
const TB_BOOKING_MACHINES = config.tables.TB_BOOKING_MACHINES;

class BookingModel {
    createBooking = async (data: ICreateBookingInput, trx?: Knex.Transaction): Promise<IBooking> => {
        const query = trx || db;

        const [booking] = await query(TB_BOOKINGS).insert(data).returning('*');

        return booking;
    };

    createBookingMachines = async (data: ICreateBookingMachineInput[], trx?: Knex.Transaction): Promise<void> => {
        const query = trx || db;

        await query(TB_BOOKING_MACHINES).insert(data);
    };

    getBookingById = async (id: number, trx?: Knex.Transaction): Promise<IBookingDetail | null> => {
        const query = trx || db;

        const booking = await query(TB_BOOKINGS).where({ id }).first();

        if (!booking) return null;

        const machines = await query(TB_BOOKING_MACHINES).where({ booking_id: id});

        return {
            ...booking,
            machines
        };
    };

    getBookingsByUser = async (user_id: number, trx?: Knex.Transaction): Promise<IBooking[]> => {
        const query = trx || db;

        const bookings = await query(TB_BOOKINGS).where({ user_id }).orderBy('date', 'desc').orderBy('start_time', 'desc');

        return bookings;
    };

    getBookingsByBranch = async (branch_id: number, date?: string, trx?: Knex.Transaction): Promise<IBooking[]> => {
        const query = trx || db;

        const q = query(TB_BOOKINGS).where({ branch_id });

        if (date) q.where({ date });

        return q.orderBy('date', 'desc').orderBy('start_time', 'asc');
    };

    updateBookingStatus = async (id: number, status: BookingStatus, trx?: Knex.Transaction): Promise<IBookingDetail> => {
        const query = trx || db;

        await query(TB_BOOKINGS).where({ id }).update({
            status,
            updated_at: db.fn.now()
        });

        return this.getBookingById(id, trx) as Promise<IBookingDetail>;
    };
}

export default new BookingModel();