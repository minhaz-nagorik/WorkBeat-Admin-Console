'use client';
import { isPending } from '@/components/pending';
import { useEffect, useRef, useState } from 'react';
import { call, message } from '@/lib/client';
import { downloadTemplate } from '@/lib/employee-template';
import { Field } from '@/components/form';
import { Modal } from '@/components/confirm';
import { AddOrImport, ImportPane } from '@/components/import/csv-import';
import { DepartmentsField } from '@/components/policies/departments';

export type Presence = 'active' | 'idle' | 'offline' | 'paused' | 'no_device';
export type Employee = {
  id: string; name: string; email: string; departments: string[]; manager_user_id: string | null;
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
  const [f, setF] = useState({ name: '', email: '', departments: [] as string[], manager_user_id: '' });
  const [err, setErr] = useState<{ name?: string; email?: string; manager?: string; form?: string }>({});
  const [busy, setBusy] = useState(false);
  const [csv, setCsv] = useState(false); // adding: one employee, or a CSV file on the import page
  useEffect(() => {
    if (!open) return;
    setCsv(false);
    setF({ name: emp?.name ?? '', email: emp?.email ?? '', departments: emp?.departments ?? [], manager_user_id: emp?.manager_user_id ?? '' });
    setErr({});
  }, [open, emp]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!f.name.trim()) return setErr({ name: 'Enter a name.' });
    if (!f.email.trim()) return setErr({ email: 'Enter their work email.' });
    setBusy(true); setErr({});
    const body = { name: f.name.trim(), email: f.email.trim(), departments: f.departments, manager_user_id: f.manager_user_id || null };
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
      {!emp && <AddOrImport csv={csv} onPick={setCsv} one="One employee" />}
      {csv ? (
        <ImportPane text="Add many employees at once from a CSV file with the columns name, email, department and manager email. List several departments separated by commas."
          template={downloadTemplate} href="/employees/import" onClose={onClose} />
      ) : (
      <form method="post" className="stack" onSubmit={submit} noValidate>
        <Field id="emp-name" label="Full name" required maxLength={200} autoFocus value={f.name} error={err.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
        <Field id="emp-email" label="Work email" type="email" required maxLength={254} value={f.email} error={err.email}
          hint="IT picks this person in WorkBeat Setup, or passes this email to a scripted install." onChange={(e) => setF({ ...f, email: e.target.value })} />
        <div className="grid g2">
          <DepartmentsField id="emp-dept" options={departments} value={f.departments} onChange={(v) => setF({ ...f, departments: v })} />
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
  // A pop-up, not a line: deleting people is the most destructive action here (A7, rule 8). Cancel takes focus.
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const cancel = useRef<HTMLButtonElement>(null);
  useEffect(() => { if (open) cancel.current?.focus(); }, [open]);
  const close = () => { setOpen(false); setErr(null); };
  async function remove() {
    setBusy(true); setErr(null);
    const r = await call<{ deleted: number }>('POST', '/v1/employees/delete', { ids: emps.map((e) => e.id) });
    setBusy(false);
    if (isPending(r)) { close(); return onSent(); }
    if (r.ok) { close(); return onDeleted(r.data.deleted); }
    if (r.status === 404) { close(); return onStale(); }
    setErr(message(r.status, r.err.code));
  }
  const n = emps.length;
  const who = n === 1 ? emps[0].name : `${n} employees`;
  return (
    <>
      <button className="btn sm danger" onClick={() => setOpen(true)}>{`Delete selected employees (${n})`}</button>
      <Modal title={`Delete ${who}?`} open={open} onClose={close}>
        <div className="stack">
          {n > 1 && (
            <ul className="small" style={{ margin: 0, paddingLeft: 18, maxHeight: 160, overflowY: 'auto' }}>
              {emps.map((e) => <li key={e.id}>{e.name}</li>)}
            </ul>
          )}
          <p style={{ margin: 0 }}>{releases(emps.flatMap((e) => e.devices))}Everything recorded about {n === 1 ? 'them' : 'all of them'} is
            deleted: activity, screenshots, alerts and their hours in every report, past ones included.</p>
          <p style={{ margin: 0 }}><b>This can&apos;t be undone.</b></p>
          {err && <div className="notice warn" role="alert">{err}</div>}
          <div className="mf">
            <button ref={cancel} className="btn" onClick={close} disabled={busy}>Cancel</button>
            <button className="btn danger" onClick={remove} disabled={busy}>{busy ? 'Deleting…' : `Delete ${who}`}</button>
          </div>
        </div>
      </Modal>
    </>
  );
}
