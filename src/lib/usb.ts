// USB connections (control-usb-devices): the pure parts of the lists, kept out of the components so they are tested.
import { hm } from './format.ts';
import { startOfDay } from './time.ts';

export type UsbConnection = {
  id: string; device_id: string; hostname: string; os: string; employee_id: string; employee_name: string;
  bus: string; kind: string; vendor_id: number | null; product_id: number | null;
  name: string; manufacturer: string | null; serial: string | null; usb_key: string;
  connected_at: string; connected_exact: boolean; removed_at: string | null; removed_exact: boolean | null;
  duration_seconds: number | null; blocked: boolean;
};
export type UsbFeed = { items: UsbConnection[]; total: number };
export type UsbFilter = {
  employee_id?: string; device_id?: string; usb_key?: string; state?: 'open' | 'closed'; q?: string;
  /** 'storage' = storage and phones, the kinds blocking is about. */ kinds?: 'all' | 'storage';
  /** Company days, YYYY-MM-DD, both inclusive. */ from?: string; to?: string;
};

/** Query string for `GET /v1/usb-connections`. `from` and `to` are company days, sent as the instants they start and end. */
export function usbQuery(f: UsbFilter, tz: string, page?: { page: number; size: number }): string {
  const p = new URLSearchParams();
  for (const k of ['employee_id', 'device_id', 'usb_key', 'state'] as const) if (f[k]) p.set(k, f[k]);
  if (f.kinds === 'storage') for (const k of ['storage', 'phone']) p.append('kind', k);
  if (f.from) p.set('from', startOfDay(f.from, tz));
  if (f.to) { // the last millisecond of the day, so it reads the same whether the API includes or excludes `to`
    const next = new Date(Date.parse(`${f.to}T00:00:00Z`) + 864e5).toISOString().slice(0, 10);
    p.set('to', new Date(Date.parse(startOfDay(next, tz)) - 1).toISOString());
  }
  const q = f.q?.trim();
  if (q) p.set('q', q.slice(0, 100));
  if (page) { p.set('limit', String(page.size)); p.set('offset', String((page.page - 1) * page.size)); }
  return p.toString();
}

/** Console address of one USB device's history; the key holds ":" and whatever the serial holds. */
export const usbKeyPath = (key: string) => `/devices/usb/${encodeURIComponent(key)}`;

/** The key back from that address (the pathname as the browser holds it, still encoded), else null. */
export function usbKeyFromPath(pathname: string): string | null {
  const m = /^\/devices\/usb\/([^/]+)\/?$/.exec(pathname);
  if (!m) return null;
  try { return decodeURIComponent(m[1]); } catch { return null; }
}

/** False when the key names a model, not one unit: no serial, or storage that is not on USB. */
export function usbKeyHasSerial(key: string): boolean {
  const [vendor, , ...serial] = key.split(':');
  return vendor !== 'other' && serial.join(':') !== '';
}

/** 1921 → "0781", as USB ids are written. */
export const usbId = (n: number | null) => (n == null ? null : n.toString(16).padStart(4, '0'));

/** Seconds connected: counted from `connected_at` while still connected. */
export function usbSeconds(c: Pick<UsbConnection, 'connected_at' | 'removed_at' | 'duration_seconds'>, now: number): number {
  const from = Date.parse(c.connected_at);
  if (c.removed_at === null) return Math.max(0, Math.floor((now - from) / 1000));
  return c.duration_seconds ?? Math.max(0, Math.floor((Date.parse(c.removed_at) - from) / 1000));
}

type Times = Pick<UsbConnection, 'connected_exact' | 'removed_at' | 'removed_exact'>;
/** Why the connect time is an estimate, in plain words; null when it is exact. */
export const connectedNote = (c: Times) => (c.connected_exact ? null : 'Already connected when WorkBeat started');
/** Why the remove time is an estimate; null when it is exact or the device is still connected. */
export const removedNote = (c: Times) =>
  (c.removed_at !== null && c.removed_exact === false ? 'Not seen being removed. Ended when WorkBeat next started' : null);

/** "42m", "About 1h 05m" when either end is an estimate, "Less than 1m". */
export function usbLength(c: Times & Pick<UsbConnection, 'connected_at' | 'duration_seconds'>, now: number): string {
  const s = usbSeconds(c, now);
  if (s < 60) return 'Less than 1m';
  return connectedNote(c) || removedNote(c) ? `About ${hm(s)}` : hm(s);
}

/** A department sets storage (`block`), "can use dev devices" (B49), or both; null follows the company / no. */
export type StoragePolicy = { company: boolean; departments: { department: string; block: boolean | null; allow_dev_devices?: boolean | null }[] };
const dkey = (d: string) => d.trim().toLowerCase();

/**
 * What a save would stop blocking (the risky direction, confirmed first): the company setting turned off, and the
 * named departments that were blocked and would be allowed. Departments match ignoring case and surrounding spaces.
 */
export function storageLoosened(old: StoragePolicy, next: StoragePolicy): { company: boolean; departments: string[] } {
  const eff = (p: StoragePolicy, d: string) => p.departments.find((x) => dkey(x.department) === dkey(d))?.block ?? p.company;
  const names = new Map([...next.departments, ...old.departments].map((x) => [dkey(x.department), x.department.trim()] as const));
  return { company: old.company && !next.company, departments: [...names.values()].filter((d) => eff(old, d) && !eff(next, d)) };
}

/** `allow_dev_devices` (B49) as three choices on screen, and back. */
export type DevChoice = 'follow' | 'yes' | 'no';
export const toDev = (v: boolean | null | undefined): DevChoice => (v == null ? 'follow' : v ? 'yes' : 'no');
export const fromDev = (c: DevChoice): boolean | null => (c === 'follow' ? null : c === 'yes');

/**
 * True when saving `next` may stop blocking this person's removable storage, so the console says so first:
 * Allow while storage is blocked now, or Follow after Block (the company or department may allow it).
 */
export const employeeLoosens = (old: boolean | null, effective: boolean, next: boolean | null) =>
  (next === false && effective) || (old === true && next === null);
