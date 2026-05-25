import { Knex } from "knex";
import db from "../../db/connection";
import config from "../../config/config";
import { 
    ICreateTicketInput, 
    ITicket, 
    OtpPurpose, 
    TicketStatus 
} from "./auth.types";

const TB_TICKETS = config.tables.TB_TICKETS;

class AuthModel {
    createTicket = async (data: ICreateTicketInput, trx?: Knex.Transaction): Promise<ITicket> => {
        const query = trx || db;

        const [ticket] = await query(TB_TICKETS).insert(data).returning('*');

        return ticket;
    };

    getTicketById = async (id: number, trx?: Knex.Transaction): Promise<ITicket | null> => {
        const query = trx || db;

        const ticket = await query(TB_TICKETS).where({ id }).first();

        return ticket ?? null;
    };

    getPendingTicketByTypeAndPhone = async (type: OtpPurpose, phone: string, trx?: Knex.Transaction): Promise<ITicket | null> => {
        const query = trx || db;

        const ticket = await query(TB_TICKETS).where({
            type,
            phone,
            status: TicketStatus.PENDING
        }).first();

        return ticket ?? null;
    };

    incrementAttempts = async (id: number, trx?: Knex.Transaction): Promise<boolean> => {
        const query = trx || db;

        const [ticket] = await query(TB_TICKETS).where({ id }).increment('attempts', 1).returning('*');

        return ticket ? true : false;
    };

    expireTicket = async (id: number, trx?: Knex.Transaction): Promise<boolean> => {
        const query = trx || db;

        const [ticket] = await query(TB_TICKETS).where({ id }).update({
            status: TicketStatus.EXPIRED
        }).returning('*');

        return ticket ? true : false;
    };

    consumeTicket = async (id: number, trx?: Knex.Transaction): Promise<boolean> => {
        const query = trx || db;

        const [ticket] = await query(TB_TICKETS).where({ id }).update({
            status: TicketStatus.CONSUMED
        }).returning('*');

        return ticket ? true : false;
    };
}

export default new AuthModel();