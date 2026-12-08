'use client';
// Removable storage blocking for the whole company, and which departments can use dev devices (control-usb-devices).
// A person's own dev devices setting is on their "What is collected" tab.
import { useEffect, useState } from 'react';
import { call, message } from '@/lib/client';
import { useData, Loaded } from '@/lib/use-data';
import { isPending, SENT } from '@/components/pending';
import { Confirm } from '@/components/confirm';
import { deptChoices, deptKey } from './departments';
import { storageLoosened, type StoragePolicy } from '@/lib/usb';

const SYNC = 'Online computers update within seconds.';

/** `depts`: departments employees have, or null when not loaded (it then offers only the stored ones). */
export function RemovableStorageCard({ canEdit, depts }: { canEdit: boolean; depts: string[] | null }) {
  const s = useData<StoragePolicy>('/v1/policy/removable-storage');
  const [f, setF] = useState<StoragePolicy | null>(null);
  const [add, setAdd] = useState('');
  const [ask, setAsk] = useState(false);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);
  useEffect(() => { setF(s.data); }, [s.data]);

  // Storage is company-wide; a department only opens dev devices, so old storage overrides are cleared.
  const out = f && { ...f, departments: f.departments.filter((d) => d.allow_dev_devices).map((d) => ({ ...d, block: null })) };
  const loose = out && s.data ? storageLoosened(s.data, out) : { company: false, departments: [] };
  const free = f ? deptChoices(depts ?? []).filter((d) => !f.departments.some((x) => deptKey(x.department) === deptKey(d))) : [];
  const known = new Set((depts ?? []).map(deptKey));
  const setDept = (i: number, v: Partial<StoragePolicy['departments'][number]>) =>
    f && setF({ ...f, departments: f.departments.map((x, j) => (j === i ? { ...x, ...v } : x)) });

  function save(e: React.FormEvent) {
    e.preventDefault();
    if (loose.company || loose.departments.length) setAsk(true); else put();
  }

  async function put() {
    if (!f) return;
    setAsk(false); setBusy(true); setNote(null);
    const r = await call<StoragePolicy>('PUT', '/v1/policy/removable-storage', out);
    setBusy(false);
    if (isPending(r)) { setF(s.data); return setNote({ ok: true, text: SENT }); }
    if (r.ok) { s.set(() => r.data); return setNote({ ok: true, text: `Saved. ${SYNC}` }); }
    setNote({ ok: false, text: r.status === 422 ? 'A department name is not valid. Check the list and try again.' : message(r.status, r.err.code) });
  }

  const question = [
    loose.company && 'Stop blocking removable storage for the whole company? USB drives will work on company computers once they update.',
    loose.departments.length > 0 && `Allow removable storage in ${loose.departments.join(', ')}? USB drives will work there once computers update`,
  ].filter(Boolean).join(' ');

  return (
    <form className="card stack" onSubmit={save} aria-labelledby="rs-title">
      <div>
        <h2 id="rs-title">Removable storage</h2>
        <p className="small muted">Block USB drives and other removable storage on company computers. USB devices are reported either way.{!canEdit && ' Read-only. Your Company Admin sets this.'}</p>
      </div>
      {note && <div className={`notice ${note.ok ? 'ok' : 'warn'}`} role="status">{note.text}</div>}
      <Loaded s={s}>{() => !f ? null : (
        <>
          <div className="setlist">
            <div className="setrow">
              <div><b id="rs-company">Block for the whole company</b><div className="small muted">Applies to everyone.</div></div>
              <div className="setctl">
                <span className="small" aria-hidden="true">{f.company ? 'On' : 'Off'}</span>
                <button type="button" role="switch" aria-checked={f.company} aria-labelledby="rs-company" disabled={!canEdit}
                  className={`mock-toggle ${f.company ? 'on' : ''}`} onClick={() => setF({ ...f, company: !f.company })} />
              </div>
            </div>
          </div>
          {f.departments.length > 0 ? (
            <div className="tablewrap"><table>
              <thead><tr><th>Department</th><th>Can use dev devices</th>{canEdit && <th><span className="sr-only">Remove</span></th>}</tr></thead>
              <tbody>{f.departments.map((d, i) => (
                <tr key={deptKey(d.department)}>
                  <td><b id={`rs-d${i}`}>{d.department}</b>
                    {depts && !known.has(deptKey(d.department)) && <div className="small muted">No employees, so this applies to nobody</div>}</td>
                  <td><div className="row" style={{ gap: 8 }}>
                    <button type="button" role="switch" aria-checked={!!d.allow_dev_devices} aria-label={`${d.department} can use dev devices`} disabled={!canEdit}
                      className={`mock-toggle ${d.allow_dev_devices ? 'on' : ''}`} onClick={() => setDept(i, { allow_dev_devices: d.allow_dev_devices ? null : true })} />
                    <span className="small" aria-hidden="true">{d.allow_dev_devices ? 'Yes' : 'No'}</span></div></td>
                  {canEdit && <td><button type="button" className="btn sm" aria-label={`Remove the ${d.department} setting`}
                    onClick={() => setF({ ...f, departments: f.departments.filter((_, j) => j !== i) })}>Remove</button></td>}
                </tr>
              ))}</tbody>
            </table></div>
          ) : <p className="small muted">No department can use dev devices.</p>}
          <p className="small muted">Can use dev devices: people can run apps on iPhones and iPads with Xcode, so their Macs do not block iPhone file sharing in Finder. USB drives stay blocked. A person’s own dev devices setting (What is collected tab) beats the department.</p>
          {canEdit && (
            <div className="row">
              <select aria-label="Department that can use dev devices" value={add} onChange={(e) => setAdd(e.target.value)} disabled={!free.length}>
                <option value="">{free.length ? 'Choose a department' : depts?.length ? 'Every department is listed' : 'Departments appear once employees have one'}</option>
                {free.map((d) => <option key={d} value={d}>{d}</option>)}
              </select>
              <button type="button" className="btn" disabled={!add}
                onClick={() => { setF({ ...f, departments: [...f.departments, { department: add, block: null, allow_dev_devices: true }] }); setAdd(''); }}>Add department</button>
            </div>
          )}
          {canEdit && (ask
            ? <Confirm action="Save" question={question} onCancel={() => setAsk(false)} onConfirm={put} />
            : <div className="row"><button className="btn pri" disabled={busy}>{busy ? 'Saving…' : 'Save'}</button></div>)}
        </>
      )}</Loaded>
    </form>
  );
}
