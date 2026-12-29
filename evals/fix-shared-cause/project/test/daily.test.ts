import { expect, it } from 'vitest';
import { bookings } from '../src/bookings/store.ts';
import { dailyCount } from '../src/reports/daily.ts';

it('counts the bookings of a day', () => {
  bookings.length = 0;
  bookings.push({ id: '1', startsAt: new Date('2026-03-14T09:00:00Z'), phone: '1', cancelled: false });
  expect(dailyCount('2026-03-14')).toBe(1);
});
