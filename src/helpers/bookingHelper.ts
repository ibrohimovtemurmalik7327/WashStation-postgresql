import { IBooking, BookingStatus } from "../modules/booking/booking.types";

export const checkBookingFinished = (booking: IBooking): string | null => {
    if (booking.status === BookingStatus.CANCELLED) return 'BOOKING_ALREADY_CANCELLED';
    if (booking.status === BookingStatus.COMPLETED) return 'BOOKING_ALREADY_COMPLETED';
    return null;
};