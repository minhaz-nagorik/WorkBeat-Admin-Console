'use client';
// USB connections from `GET /v1/usb-connections` (control-usb-devices): one feed and one table for the employee tab,
// /devices/usb and one USB device's history.
import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { call, message, usePoll } from '@/lib/client';
import { Pager } from '@/components/list';
import { label } from '@/lib/labels';
import { can } from '@/lib/nav';
import { useMe } from '@/lib/me';
import { full, when } from '@/lib/time';
import { connectedNote, removedNote, usbKeyPath, usbLength, usbQuery, type UsbFeed, type UsbFilter } from '@/lib/usb';

/** Newest first, one numbered page at a time (10/25/50 rows). Every 30 s (A5) the shown page reloads. */
export function useUsb(filter: UsbFilter, tz: string) {
  const query = usbQuery(filter, tz);
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(10);
  const qs = usbQuery(filter, tz, { page, size });
  const qsRef = useRef(qs);
  qsRef.current = qs;
  const [feed, setFeed] = useState<UsbFeed | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [now, setNow] = useState(() => Date.now());

  const load = useCallback(async () => {
    const q = qsRef.current;
    const r = await call<UsbFeed>('GET', `/v1/usb-connections?${q}`);
    if (q !== qsRef.current) return; // filters or page changed while this was in flight
    setNow(Date.now());
    if (!r.ok) return setError(message(r.status, r.err.code)); // 403: "You don't have access" (rule 2)
    setError(null);
    // A page past the end (rows removed since): step back to the last page.
    if (!r.data.items.length && r.data.total > 0) return setPage(Math.max(1, Math.ceil(r.data.total / size)));
    setFeed(r.data);
  }, [size]);

  useEffect(() => { setPage(1); }, [query]);
  useEffect(() => { setFeed(null); setError(null); load(); }, [qs, load]);
  usePoll(load);

  const pager = feed && feed.total > 0
    ? <Pager total={feed.total} page={page} size={size} onPage={setPage} onSize={(s) => { setSize(s); setPage(1); }} />
    : null;
  return { rows: feed?.items ?? [], loading: !feed, error, retry: load, now, pager };
}

/** A time that may be an estimate: an estimate says so and why, and is never shown as an exact time. */
function Time({ iso, note, tz }: { iso: string; note: string | null; tz: string }) {
  if (!note) return <span title={full(iso, tz)}>{when(iso, tz)}</span>;
  return (
    <span title={`Estimated: ${full(iso, tz)}`}>Estimated: {when(iso, tz)}
      <span className="small muted" style={{ display: 'block', whiteSpace: 'normal' }}>{note}</span>
    </span>
  );
}

export function UsbTable({ feed, tz, device = true, employee = true, empty }: {
  feed: ReturnType<typeof useUsb>; tz: string; /** Show the USB device column. */ device?: boolean;
  /** Show the employee column. */ employee?: boolean; empty: string;
}) {
  const me = useMe();
  const cols = 5 + (device ? 2 : 0) + (employee ? 1 : 0);
  if (feed.error) return <div className="row between"><span>{feed.error}</span><button className="btn" onClick={feed.retry}>Try again</button></div>;
  return (
    <>
      <div className="tablewrap">
        <table>
          <thead><tr>
            {device && <><th>USB device</th><th>Type</th></>}
            {employee && <th>Employee</th>}
            <th>Computer</th><th>Connected</th><th>Removed</th><th>Length</th><th>Storage blocked</th>
          </tr></thead>
          <tbody>
            {feed.loading ? <tr><td colSpan={cols} className="muted">Loading…</td></tr>
              : !feed.rows.length ? <tr><td colSpan={cols} className="muted">{empty}</td></tr>
              : feed.rows.map((c) => (
                <tr key={c.id}>
                  {device && <>
                    <td><Link href={usbKeyPath(c.usb_key)}>{c.name || 'Unnamed device'}</Link>
                      <div className="small muted">{[c.manufacturer, c.serial ? `Serial ${c.serial}` : 'No serial number'].filter(Boolean).join(' · ')}</div></td>
                    <td>{label('usbKind', c.kind)}{c.bus !== 'usb' && <div className="small muted">{label('usbBus', c.bus)}</div>}</td>
                  </>}
                  {employee && <td>{can(me, 'employees.view') ? <Link href={`/employees/${c.employee_id}`}>{c.employee_name}</Link> : c.employee_name}</td>}
                  <td>{can(me, 'devices.view') ? <Link href={`/devices/${c.device_id}`} className="mono">{c.hostname}</Link> : <span className="mono">{c.hostname}</span>}
                    <div className="small muted">{label('os', c.os)}</div></td>
                  <td className="small" style={{ whiteSpace: 'nowrap' }}><Time iso={c.connected_at} note={connectedNote(c)} tz={tz} /></td>
                  <td className="small" style={{ whiteSpace: 'nowrap' }}>{c.removed_at === null ? <span className="pill p-ok">Connected now</span>
                    : <Time iso={c.removed_at} note={removedNote(c)} tz={tz} />}</td>
                  <td className="small num" style={{ whiteSpace: 'nowrap' }}>{usbLength(c, feed.now)}{c.removed_at === null && <span className="muted"> so far</span>}</td>
                  <td>{c.blocked ? <span className="pill p-info">Blocked</span> : <span className="small muted">Not blocked</span>}</td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
      {feed.pager}
    </>
  );
}

/** All types, or storage and phones: the kinds blocking is about. */
export type UsbState = 'all' | 'open' | 'closed';
export function StateFilter({ value, onChange }: { value: UsbState; onChange: (v: UsbState) => void }) {
  return (
    <select aria-label="Status" value={value} onChange={(e) => onChange(e.target.value as UsbState)}>
      <option value="all">Any status</option>
      <option value="open">Connected now</option>
      <option value="closed">Removed</option>
    </select>
  );
}

export function KindFilter({ value, onChange }: { value: 'all' | 'storage'; onChange: (v: 'all' | 'storage') => void }) {
  return (
    <select aria-label="Type of device" value={value} onChange={(e) => onChange(e.target.value === 'storage' ? 'storage' : 'all')}>
      <option value="all">All types</option>
      <option value="storage">Storage and phones</option>
    </select>
  );
}
