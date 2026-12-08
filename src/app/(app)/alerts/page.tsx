'use client';
import { can } from '@/lib/nav';
import { isPending, PendingList, SENT } from '@/components/pending';
import { use, useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { call, message, usePoll } from '@/lib/client';
import { alertLabel, alertReason, options } from '@/lib/labels';
import { alertSev } from '@/components/reports/kit';
import { useMe } from '@/lib/me';
import { when, full } from '@/lib/time';
import { clockGap } from '@/lib/format';
import { PageHead } from '@/lib/use-data';
import { describeSynthetic } from '@/lib/synthetic';

type Alert = {
  id: string; event_type: string; device_id: string; hostname: string; employee: { id: string; name: string } | null;
  detail: Record<string, unknown>; repeat_count: number; occurred_at: string;
  resolved_at: string | null; resolved_by: string | null; resolved_by_name: string | null;
};
type Feed = { items: Alert[]; next_cursor: string | null; counts: Record<string, number> };
type State = 'open' | 'resolved' | 'all';

const TYPES = options('alert');
const HELP: Record<string, string> = {
  process_restart: 'Someone or something shut WorkBeat down. It restarted itself.',
  hosts_modified: 'Another program tried to undo website blocking. WorkBeat put it back.',
  config_changed: 'WorkBeat’s settings on the computer were changed or deleted.',
  clock_tampered: 'The computer’s clock was changed or is wrong, which can hide when work happened.',
  permission_revoked: 'A Mac permission WorkBeat needs (screen recording, accessibility or input monitoring) was turned off.',
  duplicate_device_id: 'Two installs reported the same computer. One may be a copied or restored computer.',
  synthetic_input: 'A program, not a person, moved the mouse or typed, such as a mouse jiggler or a script. That time is not counted as activity. Remote support can raise it too.',
  phone_file_access: 'A phone was connected while USB storage blocking is on. File sharing could not be blocked, so files may have been copied. An iPhone that was only charging raises it too.',
};
// config_changed by detail.reason (A23; uninstall wording A22); an unknown or missing reason keeps HELP.config_changed.
const REASON_HELP: Record<string, string> = {
  uninstall_attempt: 'Someone tried to remove WorkBeat without the right uninstall token. Nothing was removed.',
  uninstalled: 'Someone removed WorkBeat from this computer with your company’s uninstall token. Its seat is free.',
  service_stopped: 'An administrator stopped the WorkBeat service on this computer.',
  service_deleted: 'The WorkBeat service was removed from this computer while it was running.',
  service_key_changed: 'The WorkBeat service was changed to start a different program.',
  service_disabled: 'WorkBeat was set not to start on this computer. WorkBeat switched it back on.',
  app_removed: 'A WorkBeat program file was deleted from the computer.',
  config_file: 'WorkBeat’s settings file was changed or deleted.',
  store_reset: 'WorkBeat’s local data on the computer was deleted or reset.',
  browser_policy_changed: 'A browser’s website-blocking settings were changed. WorkBeat put them back.',
  firewall_filters_removed: 'WorkBeat’s network filters for website blocking were removed. WorkBeat put them back.',
  sip_disabled: 'System Integrity Protection is off on this Mac.',
};

// phone_file_access (B48): the phone's name, then whether its file sharing was stopped.
function phoneText(d: Alert['detail']) {
  const name = typeof d.name === 'string' && d.name ? `${d.name}. ` : '';
  if (d.blocked !== true) return `${name}${HELP.phone_file_access}`;
  // An iPhone: only photo import is held; Finder file sharing goes through Apple's own service.
  return typeof d.manufacturer === 'string' && d.manufacturer.startsWith('Apple')
    ? `${name}Photo import was blocked. Finder file sharing cannot be blocked on a Mac, so files may have been copied.`
    : `${name}File sharing was blocked.`;
}

function describe(a: Alert, tz: string) {
  const last = a.detail.last_heartbeat_at;
  const base = a.event_type === 'offline' && typeof last === 'string' ? `Not connected since ${when(last, tz)}.`
    : a.event_type === 'synthetic_input' ? describeSynthetic(a.detail, tz)
    : a.event_type === 'phone_file_access' ? phoneText(a.detail)
    : a.event_type === 'clock_tampered' && clockGap(a.detail.offset_seconds) ? `${clockGap(a.detail.offset_seconds)}. ${HELP.clock_tampered}`
    : REASON_HELP[alertReason(a) ?? ''] ?? HELP[a.event_type] ?? 'Something unusual happened on this computer.';
  return a.repeat_count > 1 ? `${base} Happened ${a.repeat_count} times.` : base;
}

/** Query for the feed. A label match becomes `type`, since the API's `q` only knows raw type names. */
function feedQuery(f: { type: string; state: State; q: string; employee?: string; device?: string }) {
  const p = new URLSearchParams();
  const q = f.q.trim();
  const byLabel = q ? TYPES.filter(([, l]) => l.toLowerCase().includes(q.toLowerCase())).map(([k]) => k) : [];
  const types = byLabel.length && f.type === 'all' ? byLabel : byLabel.includes(f.type) ? [f.type] : [];
  if (types.length) p.set('type', types.join(','));
  else {
    if (f.type !== 'all') p.set('type', f.type);
    const reason = q ? options('configReason').find(([, l]) => l.toLowerCase().includes(q.toLowerCase()))?.[0] : undefined;
    if (q) p.set('q', (reason ?? q).slice(0, 100)); // a reason label searches detail for the reason
  }
  if (f.state !== 'all') p.set('state', f.state);
  if (f.device) p.set('device_id', f.device);
  if (f.employee) p.set('employee_id', f.employee);
  return p.toString();
}

export default function Alerts({ searchParams }: { searchParams: Promise<{ employee_id?: string; device_id?: string; state?: string }> }) {
  const me = useMe();
  const sp = use(searchParams);
  const [employee, setEmployee] = useState(sp.employee_id);
  const [type, setType] = useState('all');
  const [state, setState] = useState<State>(sp.state === 'resolved' || sp.state === 'all' ? sp.state : 'open');
  const [device, setDevice] = useState(sp.device_id);
  const [qInput, setQInput] = useState('');
  const [q, setQ] = useState('');
  const [pages, setPages] = useState<Alert[][] | null>(null);
  const [cursor, setCursor] = useState<string | null>(null);
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [person, setPerson] = useState<string | null>(null);

  const canResolve = can(me, 'alerts.edit');

  useEffect(() => { const t = setTimeout(() => setQ(qInput), 300); return () => clearTimeout(t); }, [qInput]);
  const query = feedQuery({ type, state, q, employee, device });
  const queryRef = useRef(query);
  queryRef.current = query;

  // First page; a poll replaces only page one so pages loaded below stay (A5).
  const loadFirst = useCallback(async (reset: boolean) => {
    const qs = queryRef.current;
    const r = await call<Feed>('GET', `/v1/alerts${qs ? `?${qs}` : ''}`);
    if (qs !== queryRef.current) return; // filters changed while this was in flight
    if (!r.ok) return setError(message(r.status, r.err.code));
    setError(null);
    setCounts(r.data.counts);
    if (r.data.items[0]?.employee && employee) setPerson(r.data.items[0].employee.name);
    setPages((p) => (reset || !p ? [r.data.items] : [r.data.items, ...p.slice(1)]));
    if (reset) setCursor(r.data.next_cursor);
  }, [employee]);

  useEffect(() => { setPages(null); loadFirst(true); }, [query, loadFirst]);
  usePoll(() => { if (pages) loadFirst(false); });

  async function more() {
    if (!cursor) return;
    setBusy(true);
    const qs = queryRef.current;
    const r = await call<Feed>('GET', `/v1/alerts?${qs ? `${qs}&` : ''}cursor=${encodeURIComponent(cursor)}`);
    setBusy(false);
    if (qs !== queryRef.current) return;
    if (!r.ok) return setNote(message(r.status, r.err.code));
    setPages((p) => [...(p ?? []), r.data.items]);
    setCursor(r.data.next_cursor);
  }

  async function resolve(a: Alert) {
    const r = await call<Alert>('POST', `/v1/alerts/${a.id}/resolve`);
    if (isPending(r)) return setNote(SENT);
    if (!r.ok) return setNote(r.status === 404 ? 'This alert no longer exists.' : message(r.status, r.err.code));
    setNote(null);
    setPages((p) => p && p.map((pg) => pg.map((x) => (x.id === a.id ? r.data : x))));
  }

  const seen = new Set<string>();
  const rows = (pages ?? []).flat().filter((a) => !seen.has(a.id) && seen.add(a.id));
  const total = Object.values(counts).reduce((s, n) => s + n, 0);

  return (
    <>
      <PageHead title="Alerts"
        sub="Signs that WorkBeat was interfered with, or a computer stopped connecting." />
      {note && <div className={`notice ${note === SENT ? 'info' : 'warn'}`} role="status">{note}</div>}
      <PendingList resource="alert" />

      <div className="card stack">
        <div className="toolbar">
          <input type="search" className="search" placeholder="Search alerts, computers or people" aria-label="Search alerts, computers or people"
            maxLength={100} value={qInput} onChange={(e) => setQInput(e.target.value)} />
          <select aria-label="Alert type" value={type} onChange={(e) => setType(e.target.value)}>
            <option value="all">All alerts ({total})</option>
            {TYPES.map(([k, l]) => <option key={k} value={k}>{l} ({counts[k] ?? 0})</option>)}
          </select>
          <div className="seg" role="group" aria-label="Alert state">
            {(['open', 'resolved', 'all'] as const).map((s) => (
              <button key={s} className={state === s ? 'on' : ''} aria-pressed={state === s} onClick={() => setState(s)}>
                {{ open: 'Open', resolved: 'Resolved', all: 'All' }[s]}
              </button>
            ))}
          </div>
          {device && <span className="chip" style={{ fontFamily: 'inherit' }}>Computer: {pages?.[0]?.[0]?.hostname ?? 'this computer'}
              <button aria-label="Show alerts for every computer" onClick={() => { setDevice(undefined); history.replaceState(null, '', '/alerts'); }}>×</button></span>}
          {employee && (
            <span className="chip" style={{ fontFamily: 'inherit' }}>Person: {person ?? 'this person'}
              <button aria-label="Show alerts for everyone" onClick={() => { setEmployee(undefined); setPerson(null); history.replaceState(null, '', '/alerts'); }}>×</button>
            </span>
          )}
        </div>

        {error ? (
          <div className="row between"><span>{error}</span><button className="btn" onClick={() => loadFirst(true)}>Try again</button></div>
        ) : (
          <div className="tablewrap">
            <table>
              <thead><tr><th>When</th><th>Alert</th><th>Person</th><th>Computer</th><th>What happened</th><th><span className="sr-only">Status</span></th></tr></thead>
              <tbody>
                {!pages ? <tr><td colSpan={6} className="muted">Loading…</td></tr>
                  : !rows.length ? <tr><td colSpan={6} className="muted">{state === 'open' && !q && type === 'all' ? 'No open alerts. All good.' : 'No alerts match.'}</td></tr>
                  : rows.map((a) => (
                    <tr key={a.id}>
                      <td className="small muted" style={{ whiteSpace: 'nowrap' }} title={full(a.occurred_at, me.tz)}>{when(a.occurred_at, me.tz)}</td>
                      <td><span className={`pill ${alertSev(a)}`}>{alertLabel(a)}</span></td>
                      <td>{!a.employee ? <span className="muted">—</span>
                        : <Link href={`/employees/${a.employee.id}`}>{a.employee.name}</Link>}</td>
                      <td className="small mono">{a.hostname}</td>
                      <td className="small">{describe(a, me.tz)}</td>
                      <td className="small">{a.resolved_at ? (
                        <span className="muted" title={full(a.resolved_at, me.tz)}>
                          Resolved {when(a.resolved_at, me.tz)}{a.resolved_by ? ` by ${a.resolved_by_name ?? 'a removed user'}` : ' (computer reconnected)'}
                        </span>
                      ) : canResolve ? <button className="btn sm" onClick={() => resolve(a)}>Resolve</button> : <span className="pill p-warn">Open</span>}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        )}
        {cursor && pages && !error && <button className="btn" style={{ alignSelf: 'center' }} disabled={busy} onClick={more}>{busy ? 'Loading…' : 'Show more'}</button>}

        <details className="small muted">
          <summary>What each alert means</summary>
          <ul style={{ margin: '6px 0 0', paddingLeft: 18 }}>
            {TYPES.filter(([k]) => HELP[k]).map(([k, l]) => <li key={k}><b>{l}</b>: {HELP[k]}</li>)}
          </ul>
        </details>
      </div>
    </>
  );
}
