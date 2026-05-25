import { Knex } from "knex";
import db from "../../db/connection";
import config from "../../config/config";
import { 
    ICreateMachineDto, 
    IMachine, 
    IUpdateMachineDto, 
    MachineAvailability, 
    MachineStatus 
} from "./machine.types";
import { BookingStatus } from "../booking/booking.types";

const TB_MACHINES         = config.tables.TB_MACHINES;
const TB_BOOKINGS         = config.tables.TB_BOOKINGS;
const TB_BOOKING_MACHINES = config.tables.TB_BOOKING_MACHINES;

class MachineModel {
    createMachine = async (data: ICreateMachineDto, trx?: Knex.Transaction): Promise<IMachine> => {
        const query = trx || db;

        const [machine] = await query(TB_MACHINES)
        .insert(data)
        .returning('*');

        return machine;
    };

    getMachineById = async (id: number, trx?: Knex.Transaction): Promise<IMachine | null> => {
        const query = trx || db;

        const machine = await query(TB_MACHINES)
        .where({ id })
        .first();

        return machine ?? null;
    };

    getActiveMachinesByBranch = async (branch_id: number, trx?: Knex.Transaction): Promise<IMachine[]> => {
        const query = trx || db;

        return query(TB_MACHINES)
        .where({ 
            branch_id,
            status: MachineStatus.ACTIVE 
        }).orderBy('capacity_kg', 'desc')
        .orderBy('id', 'asc');
    };

    getMachinesByBranch = async (branch_id: number, trx?: Knex.Transaction): Promise<IMachine[]> => {
        const query = trx || db;

        return query(TB_MACHINES)
        .where({ branch_id })
        .orderBy('id', 'desc');
    };

    getMachineByBranchAndName = async (branch_id: number, name: string, trx?: Knex.Transaction): Promise<IMachine | null> => {
        const query = trx || db;

        const machine = await query(TB_MACHINES).where({
            branch_id,
            name
        }).first();

        return machine ?? null;
    };

    updateMachine = async (id: number, data: IUpdateMachineDto, trx?: Knex.Transaction): Promise<IMachine> => {
        const query = trx || db;

        const [machine] = await query(TB_MACHINES).where({ id }).update({
            ...data,
            updated_at: db.fn.now()
        }).returning('*');

        return machine;
    };

    deactivateMachine = async (id: number, trx?: Knex.Transaction): Promise<IMachine> => {
        const query = trx || db;

        const [machine] = await query(TB_MACHINES)
        .where({ id })
        .update({
            status: MachineStatus.INACTIVE,
            updated_at: db.fn.now()
        }).returning('*');

        return machine;
    };

    reserveMachine = async (id: number, trx?: Knex.Transaction): Promise<IMachine> => {
        const query = trx || db;

        const [machine] = await query(TB_MACHINES).where({ id }).update({
            availability: MachineAvailability.RESERVED,
            updated_at:   db.fn.now()
        }).returning('*');

        return machine;
    };

    makeMachineInUse = async (id: number, trx?: Knex.Transaction): Promise<IMachine> => {
        const query = trx || db;

        const [machine] = await query(TB_MACHINES).where({ id }).update({
            availability: MachineAvailability.IN_USE,
            updated_at:   db.fn.now()
        }).returning('*');

        return machine;
    };

    makeMachineIdle = async (id: number, trx?: Knex.Transaction): Promise<IMachine> => {
        const query = trx || db;

        const [machine] = await query(TB_MACHINES).where({ id }).update({
            availability: MachineAvailability.IDLE,
            updated_at:   db.fn.now()
        }).returning('*');

        return machine;
    };

    getAvailableMachinesByDateTime = async (
        branch_id: number,
        date: string,
        start_time: string,
        end_time: string,
        trx?: Knex.Transaction
    ): Promise<IMachine[]> => {
        const query = trx || db;

        const bookedMachineIds = await query(TB_BOOKING_MACHINES)
            .join(TB_BOOKINGS, `${TB_BOOKINGS}.id`, `${TB_BOOKING_MACHINES}.booking_id`)
            .where(`${TB_BOOKINGS}.branch_id`, branch_id)
            .where(`${TB_BOOKINGS}.date`, date)
            .whereIn(`${TB_BOOKINGS}.status`, [BookingStatus.PENDING, BookingStatus.ACTIVE])
            .where(`${TB_BOOKINGS}.start_time`, '<', end_time)
            .where(`${TB_BOOKINGS}.end_time`, '>', start_time)
            .pluck(`${TB_BOOKING_MACHINES}.machine_id`);

        return query(TB_MACHINES)
            .where({ 
                branch_id, 
                status: MachineStatus.ACTIVE 
            })
            .whereNotIn('id', bookedMachineIds)
            .orderBy('capacity_kg', 'desc');
    };
}

export default new MachineModel();