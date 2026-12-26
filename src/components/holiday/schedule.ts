// Both dates are in Calpe's winter time (CET). Reopening is exclusive.
export const firstDay = '2026-12-20';
export const lastDay = '2027-01-31';
export const reopeningDay = '2027-02-01';

const start = Date.parse(`${firstDay}T00:00:00+01:00`);
export const reopening = Date.parse(`${reopeningDay}T00:00:00+01:00`);

export function isOnHoliday(now = Date.now()) {
  return now >= start && now < reopening;
}
