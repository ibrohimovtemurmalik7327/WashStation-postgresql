import { Knex } from "knex";
import machineModel from "../modules/machine/machine.model";
import { IBookingMachine } from "../modules/booking/booking.types";
import { IPaymentMachine } from "../modules/payment/payment.types";
import { IMachine } from "../modules/machine/machine.types";

// Booking mashinalar uchun
export const releaseMachines = (machines: IBookingMachine[], trx?: Knex.Transaction): Promise<IMachine[]> =>
    Promise.all(machines.map(m => machineModel.makeMachineIdle(m.machine_id, trx)));

export const occupyMachines = (machines: IMachine[], trx?: Knex.Transaction): Promise<IMachine[]> =>
    Promise.all(machines.map(m => machineModel.makeMachineInUse(m.id, trx)));

export const reserveMachines = (machines: IMachine[], trx?: Knex.Transaction): Promise<IMachine[]> =>
    Promise.all(machines.map(m => machineModel.reserveMachine(m.id, trx)));

// Payment mashinalar uchun
export const occupyPaymentMachines = (machines: IPaymentMachine[], trx?: Knex.Transaction): Promise<IMachine[]> =>
    Promise.all(machines.map(m => machineModel.makeMachineInUse(m.machine_id, trx)));

export const releasePaymentMachines = (machines: IPaymentMachine[], trx?: Knex.Transaction): Promise<IMachine[]> =>
    Promise.all(machines.map(m => machineModel.makeMachineIdle(m.machine_id, trx)));