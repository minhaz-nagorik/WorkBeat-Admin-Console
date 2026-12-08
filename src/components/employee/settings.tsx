'use client';
import { can } from '@/lib/nav';
import { useMe } from '@/lib/me';
import { isPending, PendingList, SENT } from '@/components/pending';
import { useEffect, useState } from 'react';
import { call, message } from '@/lib/client';
import { useData, Loaded } from '@/lib/use-data';
import { label, options } from '@/lib/labels';
import { Confirm } from '@/components/confirm';
import { employeeLoosens, fromChoice, toChoice, type StorageChoice } from '@/lib/usb';
import type { TabProps } from './tabs';

type Settings = { activity: boolean; app_usage: boolean; window_titles: boolean; website_visits: boolean; screenshot_interval_seconds: number;
  screenshot_tier?: string; // the company's plan, on GET only (B29)
  // control-usb-devices: null follows the department or company; effective is what the computers get.
  block_removable_storage?: boolean | null; block_removable_storage_effective?: boolean };
type Switch = 'activity' | 'app_usage' | 'window_titles' | 'website_visits';
const SWITCHES: [Switch, string, string][] = [
  ['activity', 'Activity', 'Whether the keyboard or mouse was used. What is typed is never recorded.'],
  ['app_usage', 'App usage', 'Which apps are used, and for how long.'],
  ['window_titles', 'Window titles', 'The title of the window in use, such as a document name.'],
  ['website_visits', 'Website visits', 'Which websites are visited, and for how long. Private sites are never recorded.'],
];
// Choices no faster than the company's screenshot tier (B11).
const BY_TIER: Record<string, number[]> = { off: [0], light: [0, 3600], standard: [0, 1800, 3600], intensive: [0, 600, 1800, 3600] };

export function MonitoringSettingsTab({ employeeId }: TabProps) {
  const edit = can(useMe(), 'employees.edit'); // a member's changes wait for approval
  const s = useData<Settings>(`/v1/employees/${employeeId}/monitoring-settings`);
  const [f, setF] = useState<Settings | null>(null);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);
  const [ivErr, setIvErr] = useState<string | null>(null);
  const [ask, setAsk] = useState(false);
  useEffect(() => { setF(s.data); }, [s.data]);

  const tier = s.data?.screenshot_tier;
  // The plan comes with the settings (billing is staff-only). Without it, offer every interval; the API's 422 refuses one the plan doesn't allow.
  const choices = tier ? BY_TIER[tier] ?? [0] : BY_TIER.intensive;

  // Older API without the storage field: leave it out of the form and the body.
  const storage = s.data != null && 'block_removable_storage' in s.data;
  const loosens = !!f && !!s.data && storage
    && employeeLoosens(s.data.block_removable_storage ?? null, !!s.data.block_removable_storage_effective, f.block_removable_storage ?? null);

  function save(e: React.FormEvent) {
    e.preventDefault();
    if (loosens) setAsk(true); else put();
  }

  async function put() {
    if (!f || !s.data) return;
    const old = s.data;
    setAsk(false); setBusy(true); setNote(null); setIvErr(null);
    const body = { activity: f.activity, app_usage: f.app_usage, window_titles: f.window_titles, website_visits: f.website_visits,
      screenshot_interval_seconds: f.screenshot_interval_seconds, ...(storage ? { block_removable_storage: f.block_removable_storage ?? null } : {}) };
    const r = await call<Settings>('PUT', `/v1/employees/${employeeId}/monitoring-settings`, body);
    setBusy(false);
    if (isPending(r)) { setF(s.data); return setNote({ ok: true, text: SENT }); }
    if (r.ok) {
      s.set(() => ({ ...r.data, screenshot_tier: old.screenshot_tier })); // PUT doesn't return the plan
      const on = SWITCHES.filter(([k]) => r.data[k] && !old[k]);
      const off = SWITCHES.filter(([k]) => !r.data[k] && old[k]).map(([, l]) => l.toLowerCase());
      const iv = r.data.screenshot_interval_seconds, was = old.screenshot_interval_seconds;
      const wider = on.length > 0 || (iv > 0 && (was === 0 || iv < was));
      return setNote({ ok: true, text: [
        'Saved. The change reaches their computers within 30 minutes.',
        off.length ? `Collection of ${off.join(', ')} stops.` : '',
        iv === 0 && was > 0 ? 'Screenshots stop.' : '',
        wider ? 'They will be asked to acknowledge the monitoring notice again.' : '',
        storage && r.data.block_removable_storage_effective !== old.block_removable_storage_effective
          ? (r.data.block_removable_storage_effective ? 'Removable storage is now blocked on their computers.' : 'Removable storage is now allowed on their computers.') : '',
      ].filter(Boolean).join(' ') });
    }
    if (r.status === 422) { setF(old); setIvErr("That interval isn't allowed on your plan"); return s.reload(); }
    setNote({ ok: false, text: message(r.status, r.err.code) });
  }

  return (
    <Loaded s={s}>{() => !f ? null : (
      <form className="card stack" onSubmit={save}>
        <div><h2>What is collected</h2>
          <p className="small muted">{edit ? 'Choose what WorkBeat collects from this person’s computers.' : 'What WorkBeat collects from this person’s computers. Only a Company Admin can change it.'}</p></div>
        {note && <div className={`notice ${note.ok ? 'ok' : 'warn'}`} role="status">{note.text}</div>}
        <PendingList resource="monitoring_settings" />
        <div className="setlist">
          {SWITCHES.map(([k, l, d]) => (
            <div key={k} className="setrow">
              <div><b id={`ms-${k}`}>{l}</b><div className="small muted">{d}</div></div>
              <div className="setctl">
                <span className="small" aria-hidden="true">{f[k] ? 'On' : 'Off'}</span>
                <button type="button" role="switch" aria-checked={f[k]} aria-labelledby={`ms-${k}`} disabled={!edit}
                  className={`mock-toggle ${f[k] ? 'on' : ''}`} onClick={() => setF({ ...f, [k]: !f[k] })} />
              </div>
            </div>
          ))}
          <div className="setrow">
            <div><label htmlFor="ms-iv"><b>Screenshots</b></label>
              <div className="small muted">How often a screenshot is taken. Never faster than your plan allows.</div>
              {ivErr && <span className="err" id="ms-iv-err" role="alert">{ivErr}</span>}
              {edit && tier === 'off' && <span className="hint">Your plan doesn&apos;t include screenshots. Contact WorkBeat to change your plan.</span>}</div>
            <div className="setctl">
              {!edit ? <span id="ms-iv">{label('interval', String(f.screenshot_interval_seconds))}</span> : (
                <select id="ms-iv" style={{ width: 200 }} value={f.screenshot_interval_seconds} disabled={!choices.length} aria-invalid={!!ivErr} aria-describedby={ivErr ? 'ms-iv-err' : undefined}
                  onChange={(e) => { setF({ ...f, screenshot_interval_seconds: +e.target.value }); setIvErr(null); }}>
                  {/* keep the stored value visible even if the tier no longer allows it */}
                  {[...new Set([...choices, f.screenshot_interval_seconds])].sort((a, b) => a - b)
                    .map((v) => <option key={v} value={v} disabled={!choices.includes(v)}>{label('interval', String(v))}</option>)}
                </select>
              )}
            </div>
          </div>
          {storage && (
            <div className="setrow">
              <div><label htmlFor="ms-usb"><b>Removable storage</b></label>
                <div className="small muted">Whether USB drives and other removable storage can be used on this person’s computers. USB devices are reported either way.</div>
                <div className="small" id="ms-usb-now">{s.data!.block_removable_storage_effective ? 'Blocked on their computers now' : 'Allowed on their computers now'}
                  {s.data!.block_removable_storage == null && ', as the company or department setting says'}.</div></div>
              <div className="setctl">
                {!edit ? <span id="ms-usb">{label('storageChoice', toChoice(f.block_removable_storage))}</span> : (
                  <select id="ms-usb" style={{ width: 200 }} aria-describedby="ms-usb-now" value={toChoice(f.block_removable_storage)}
                    onChange={(e) => setF({ ...f, block_removable_storage: fromChoice(e.target.value as StorageChoice) })}>
                    {options('storageChoice').map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                  </select>
                )}
              </div>
            </div>
          )}
        </div>
        {edit && (ask ? (
          <Confirm action="Save" onCancel={() => setAsk(false)} onConfirm={put}
            question={f.block_removable_storage === false
              ? 'Allow removable storage for this person? USB drives will work on their computers once they update.'
              : 'Follow the company or department setting? If that setting allows removable storage, USB drives will work on their computers once they update.'} />
        ) : <div className="row"><button className="btn pri" disabled={busy}>{busy ? 'Saving…' : 'Save'}</button></div>)}
      </form>
    )}</Loaded>
  );
}
