// Enums
export enum BookingStatus {
    PENDING   = 'pending',
    ACTIVE    = 'active',
    COMPLETED = 'completed',
    CANCELLED = 'cancelled',
}

// Entity
export interface IBooking {
    id:         number;
    user_id:    number;
    branch_id:  number;
    date:       string;
    start_time: string;
    end_time:   string;
    total_kg:   number;
    status:     BookingStatus;
    created_at: Date;
    updated_at: Date;
}

export interface IBookingMachine {
    id:          number;
    booking_id:  number;
    machine_id:  number;
    capacity_kg: number;
}

export interface IBookingDetail extends IBooking {
    machines: IBookingMachine[];
}

// DTO
export interface ICreateBookingDto {
    branch_id:  number;
    date:       string;
    start_time: string;
    total_kg:   number;
}

// Input
export interface ICreateBookingInput {
    user_id:    number;
    branch_id:  number;
    date:       string;
    start_time: string;
    end_time:   string;
    total_kg:   number;
}

export interface ICreateBookingMachineInput {
    booking_id:  number;
    machine_id:  number;
    capacity_kg: number;
}