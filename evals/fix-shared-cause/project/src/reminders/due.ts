import { bookings, type Booking } from '../bookings/store.ts';
import { dayOf } from '../shared/dates.ts';

/** Who gets a reminder today: everybody with a booking tomorrow. */
export function dueReminders(now: Date): Booking[] {
  const tomorrow = dayOf(new Date(now.getTime() + 24 * 60 * 60 * 1000));
  return bookings.filter((booking) => !booking.cancelled && dayOf(booking.startsAt) === tomorrow);
}
