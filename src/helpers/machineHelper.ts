import { Knex } from "knex";
import machineModel from "../modules/machine/machine.model";
import { IBookingMachine } from "../modules/booking/booking.types";
import { IMachine } from "../modules/machine/machine.types";

export const releaseMachines = (machines: IBookingMachine[], trx?: Knex.Transaction): Promise<IMachine[]> =>
    Promise.all(machines.map(m => machineModel.makeMachineIdle(m.machine_id, trx)));

export const occupyMachines = (machines: IMachine[], trx?: Knex.Transaction): Promise<IMachine[]> =>
    Promise.all(machines.map(m => machineModel.makeMachineInUse(m.id, trx)));

