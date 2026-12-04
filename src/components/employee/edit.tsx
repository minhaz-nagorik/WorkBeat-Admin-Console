'use client';
import { isPending } from '@/components/pending';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { call, message } from '@/lib/client';
import { downloadTemplate } from '@/lib/employee-template';
import { Combo, Field } from '@/components/form';
import { ConfirmButton, Modal } from '@/components/confirm';

export type Presence = 'active' | 'idle' | 'offline' | 'paused' | 'no_device';
export type Employee = {
  id: string; name: string; email: string; department: string | null; manager_user_id: string | null;
  presence: Presence;
  /** Unreleased devices only. */
  devices: { id: string; hostname: string; status: string }[];
};
export type Manager = { id: string; name: string };

/** Add (no `emp`) or edit an employee (D47, A12). Company admin only; the API refuses anyone else. */
export function EmployeeDialog({ open, emp, managers, departments, onClose, onSaved, onSent }: {
  open: boolean; emp?: Employee | null; managers: Manager[]; departments: string[];
  onClose: () => void; onSaved: (e: Employee, added: boolean) => void; onSent: () => void;
}) {
  const [f, setF] = useState({ name: '', email: '', department: '', manager_user_id: '' });
  const [err, setErr] = useState<{ name?: string; email?: string; manager?: string; form?: string }>({});
  const [busy, setBusy] = useState(false);
  const [csv, setCsv] = useState(false); // adding: one employee, or a CSV file on the import page
  useEffect(() => {
    if (!open) return;
    setCsv(false);
    setF({ name: emp?.name ?? '', email: emp?.email ?? '', department: emp?.department ?? '', manager_user_id: emp?.manager_user_id ?? '' });
    setErr({});
  }, [open, emp]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!f.name.trim()) return setErr({ name: 'Enter a name.' });
    if (!f.email.trim()) return setErr({ email: 'Enter their work email.' });
    setBusy(true); setErr({});
    const body = { name: f.name.trim(), email: f.email.trim(), department: f.department.trim() || null, manager_user_id: f.manager_user_id || null };
    const r = emp ? await call<Employee>('PATCH', `/v1/employees/${emp.id}`, body) : await call<Employee>('POST', '/v1/employees', body);
    setBusy(false);
    if (isPending(r)) return onSent();
    if (r.ok) return onSaved(r.data, !emp);
    if (r.status === 409) return setErr({ email: 'Another employee already uses this email' });
    const fields = r.err.fields ?? [];
    if (fields.includes('manager_user_id')) return setErr({ manager: 'Pick a manager from the list.' });
    if (fields.includes('email')) return setErr({ email: 'Enter a valid work email.' });
    if (fields.includes('name')) return setErr({ name: 'Enter a name of up to 200 characters.' });
    setErr({ form: message(r.status, r.err.code) });
  }

  return (
    <Modal title={emp ? `Edit ${emp.name}` : 'Add employees'} open={open} onClose={onClose}>
      {!emp && (
        <div className="seg" role="group" aria-label="How to add" style={{ marginBottom: 12 }}>
          <button type="button" className={csv ? '' : 'on'} aria-pressed={!csv} onClick={() => setCsv(false)}>One employee</button>
          <button type="button" className={csv ? 'on' : ''} aria-pressed={csv} onClick={() => setCsv(true)}>Import a CSV file</button>
        </div>
      )}
      {csv ? (
        <div className="stack">
          <p className="small">Add many employees at once from a CSV file with the columns name, email, department and manager email. Every line is checked before anything is added.</p>
          <div><button type="button" className="btn sm" onClick={downloadTemplate}>Download template</button></div>
          <div className="mf">
            <button type="button" className="btn" onClick={onClose}>Cancel</button>
            <Link className="btn pri" href="/employees/import">Choose a CSV file</Link>
          </div>
        </div>
      ) : (
      <form method="post" className="stack" onSubmit={submit} noValidate>
        <Field id="emp-name" label="Full name" required maxLength={200} autoFocus value={f.name} error={err.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
        <Field id="emp-email" label="Work email" type="email" required maxLength={254} value={f.email} error={err.email}
          hint="IT picks this person in WorkBeat Setup, or passes this email to a scripted install." onChange={(e) => setF({ ...f, email: e.target.value })} />
        <div className="grid g2">
          <Combo id="emp-dept" label="Department (optional)" maxLength={200} free options={departments} value={f.department} onChange={(v) => setF({ ...f, department: v })} />
          <div className="field">
            <label htmlFor="emp-mgr">Manager</label>
            <select id="emp-mgr" value={f.manager_user_id} aria-invalid={!!err.manager} aria-describedby={err.manager ? 'emp-mgr-err' : undefined}
              onChange={(e) => setF({ ...f, manager_user_id: e.target.value })}>
              <option value="">No manager</option>
              {managers.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
            </select>
            {err.manager && <span className="err" id="emp-mgr-err" role="alert">{err.manager}</span>}
          </div>
        </div>
        {err.form && <div className="err" role="alert">{err.form}</div>}
        <div className="mf">
          <button type="button" className="btn" onClick={onClose}>Cancel</button>
          <button className="btn pri" disabled={busy}>{busy ? 'Saving…' : emp ? 'Save' : 'Add employee'}</button>
        </div>
      </form>
      )}
    </Modal>
  );
}

/** The device warning of a delete (delete-employees); empty when there is nothing to release. */
function releases(devices: Employee['devices']) {
  if (!devices.length) return '';
  const names = devices.slice(0, 10).map((d) => d.hostname).join(', ') + (devices.length > 10 ? ` and ${devices.length - 10} more` : '');
  const one = devices.length === 1;
  return `This also releases ${one ? 'a computer' : `${devices.length} computers`} (${names}): monitoring stops and WorkBeat clears its data from ${one ? 'it' : 'them'}, as a normal release does. `;
}

/** Bulk delete (bulk-delete-employees): one request, all or nothing, one approval for a member. */
export function DeleteEmployees({ emps, onDeleted, onSent, onStale }: {
  emps: Employee[]; onDeleted: (n: number) => void; onSent: () => void; onStale: () => void;
}) {
  const [err, setErr] = useState<string | null>(null);
  async function remove() {
    const r = await call<{ deleted: number }>('POST', '/v1/employees/delete', { ids: emps.map((e) => e.id) });
    if (isPending(r)) return onSent();
    if (r.ok) return onDeleted(r.data.deleted);
    if (r.status === 404) return onStale();
    setErr(message(r.status, r.err.code));
  }
  if (err) return (
    <div className="notice warn" role="alert" style={{ flexDirection: 'column', gap: 6 }}>
      <span>{err}</span>
      <button className="btn sm" onClick={() => setErr(null)}>OK</button>
    </div>
  );
  const n = emps.length;
  const who = n === 1 ? emps[0].name : `${n} employees`;
  return (
    <ConfirmButton label={`Delete selected employees (${n})`} action={`Delete ${who}`} onConfirm={remove}
      question={`Delete ${who}? ${releases(emps.flatMap((e) => e.devices))}Everything recorded about ${n === 1 ? 'them' : 'all of them'} is deleted: activity, screenshots, alerts and their hours in every report, past ones included. This can't be undone.`} />
  );
}
