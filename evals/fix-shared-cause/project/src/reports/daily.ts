import { bookings } from '../bookings/store.ts';
import { dayOf } from '../shared/dates.ts';

/** Bookings of one day of the clinic. */
export function dailyCount(day: string): number {
  return bookings.filter((booking) => !booking.cancelled && dayOf(booking.startsAt) === day).length;
}
