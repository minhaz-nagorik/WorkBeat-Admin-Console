// Every date and time in the company's zone, never the browser's (A9, rule 7).

/** YYYY-MM-DD of `d` in `tz`. */
export function dayKey(d: Date, tz: string): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);
}

/** "9:42 AM" in `tz` (12-hour clock). */
export const hhmm = (d: Date, tz: string) =>
  new Intl.DateTimeFormat('en-US', { timeZone: tz, hour: 'numeric', minute: '2-digit', hour12: true }).format(d).replace(/\u202f/g, ' ');

/** Hour of day 0–24 as "9 AM"; 0 and 24 are "12 AM". */
export const hour12 = (h: number) => `${h % 12 || 12} ${h % 24 < 12 ? 'AM' : 'PM'}`;

/** "HH:MM" wall time (from a time input) as "1:30 PM". */
export const wall12 = (s: string) => {
  const [h, m] = s.split(':').map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h % 24 < 12 ? 'AM' : 'PM'}`;
};

/** "9:42 AM today", "Yesterday 4:03 PM", or "3 November 2026, 10:15 AM". */
export function when(iso: string, tz: string, now = new Date()): string {
  const d = new Date(iso);
  const k = dayKey(d, tz);
  if (k === dayKey(now, tz)) return `${hhmm(d, tz)} today`;
  if (k === dayKey(new Date(now.getTime() - 864e5), tz)) return `Yesterday ${hhmm(d, tz)}`;
  return `${dateOnly(iso, tz)}, ${hhmm(d, tz)}`;
}

/** "15 December 2026". */
export function dateOnly(iso: string, tz: string): string {
  return new Intl.DateTimeFormat('en-GB', { timeZone: tz, day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(iso));
}

/** Full date, time and zone for a tooltip. */
export function full(iso: string, tz: string): string {
  return `${new Intl.DateTimeFormat('en-GB', { timeZone: tz, dateStyle: 'full' }).format(new Date(iso))}, ${hhmm(new Date(iso), tz)} (${tz})`;
}

/** Start of the company's current day as an ISO instant. */
export function startOfToday(tz: string, now = new Date()): string {
  // Offset of tz at `now`, from the difference between the zone's wall clock and UTC.
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', {
    timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit',
  }).formatToParts(now).map((x) => [x.type, x.value]));
  const wall = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute, +p.second);
  const offset = wall - Math.floor(now.getTime() / 1000) * 1000;
  return new Date(Date.UTC(+p.year, +p.month - 1, +p.day) - offset).toISOString();
}

/** Start of company day `k` (YYYY-MM-DD) as an ISO instant. */
export function startOfDay(k: string, tz: string): string {
  let d = new Date(`${k}T12:00:00Z`);
  if (dayKey(d, tz) !== k) d = new Date(d.getTime() - 12 * 36e5); // zones 12 hours or more ahead of UTC
  return startOfToday(tz, d);
}
