'use client';
import { can } from '@/lib/nav';
import { PendingList, SENT } from '@/components/pending';
import { useEffect, useState } from 'react';
import { Modal } from '@/components/confirm';
import { CompanyPauses } from '@/components/company-pause';
import Link from 'next/link';
import { useData, Loaded, PageHead } from '@/lib/use-data';
import { AppliedDepartments, deptChoices, deptKey } from '@/components/policies/departments';
import { useMe } from '@/lib/me';
import { label, options } from '@/lib/labels';
import { initials } from '@/lib/format';
import { useList } from '@/components/list';
import { DeleteEmployees, EmployeeDialog, type Employee, type Manager } from '@/components/employee/edit';

const PILL: Record<string, string> = { active: 'p-ok', idle: 'p-warn', offline: '', paused: 'p-info', no_device: 'plain' };

export default function Employees() {
  const me = useMe();
  const { role, tz } = me;
  const admin = role === 'company_admin';
  const edit = can(me, 'employees.edit'); // a member's changes wait for approval
  const s = useData<Employee[]>('/v1/employees', { poll: true });
  const team = useData<{ users: (Manager & { team_only: boolean | null })[] }>(admin ? '/v1/team' : null);
  const managers = (team.data?.users ?? []).filter((u) => u.team_only); // users of a team-only role
  const [dept, setDept] = useState('');
  const [status, setStatus] = useState('');
  const [note, setNote] = useState<string | null>(null);
  const [editing, setEditing] = useState<Employee | null | undefined>(undefined); // undefined = closed, null = add
  const [picked, setPicked] = useState<Set<string>>(new Set()); // bulk delete (bulk-delete-employees)
  const [deleting, setDeleting] = useState(false); // "Delete employees" shows the checkboxes
  const [pausing, setPausing] = useState(false); // the company-wide pause (B38); the banner links here with ?company_pause=1
  useEffect(() => { if (edit && new URLSearchParams(window.location.search).has('company_pause')) setPausing(true); }, [edit]);

  const all = s.data ?? [];
  const depts = deptChoices(all.flatMap((e) => e.departments));
  const byDept = all.filter((e) => !dept || e.departments.some((d) => deptKey(d) === deptKey(dept)));
  const rows = byDept.filter((e) => !status || e.presence === status);
  const L = useList(rows, (e) => [e.name, e.email, ...e.departments, ...e.devices.map((d) => d.hostname)].join(' '));
  const mgrName = (id: string | null) => managers.find((m) => m.id === id)?.name;
  const cols = 4 + (admin ? 1 : 0) + (edit ? 1 : 0) + (deleting ? 1 : 0);
  const chosen = all.filter((e) => picked.has(e.id)); // a poll or delete drops the gone ones
  const pick = (ids: string[], on: boolean) => setPicked((p) => { const n = new Set(p); ids.forEach((i) => on ? n.add(i) : n.delete(i)); return n; });
  const stopDeleting = () => { setDeleting(false); setPicked(new Set()); };

  return (
    <>
      <PageHead title="Employees"
        sub={edit ? 'Everyone monitored on a company computer.' : 'People assigned to you. This list is read only: you can view their reports but not edit them.'}
        right={edit && (
          <div className="row">
            <button className="btn" onClick={() => setPausing(true)}>Pause everyone</button>
            {!deleting && <button className="btn danger" onClick={() => { setDeleting(true); setNote(null); }}>Delete employees</button>}
            <button className="btn pri" onClick={() => setEditing(null)}>Add employees</button>
          </div>
        )} />
      {note && <div className="notice ok" role="status">{note}</div>}
      <PendingList resource={['employee', 'employee_import']} />
      {edit && <Modal title="Pause monitoring for everyone" open={pausing} onClose={() => setPausing(false)}><CompanyPauses tz={tz} /></Modal>}

      <Loaded s={s}>{() => (
        <div className="card stack">
          <div className="toolbar">
            {L.search('Search name, email, department or computer')}
            <select aria-label="Department" value={dept} onChange={(e) => setDept(e.target.value)}>
              <option value="">All departments</option>
              {depts.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
            <select aria-label="Status" value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="">All statuses ({byDept.length})</option>
              {options('presence').map(([k, l]) => <option key={k} value={k}>{l} ({byDept.filter((e) => e.presence === k).length})</option>)}
            </select>
          </div>
          {deleting && (
            <div className="row" role="group" aria-label="Delete employees">
              <span role="status">{chosen.length} selected</span>
              <button className="btn sm" disabled={!L.hits.length} onClick={() => pick(L.hits.map((e) => e.id), true)}>
                Select all ({L.hits.length}{L.hits.length === all.length ? '' : ' matching'})
              </button>
              <button className="btn sm" disabled={!chosen.length} onClick={() => setPicked(new Set())}>Unselect all</button>
              {chosen.length
                ? <DeleteEmployees emps={chosen} onSent={() => { stopDeleting(); setNote(SENT); }}
                    onDeleted={(n) => { stopDeleting(); setNote(`${n} employee${n === 1 ? '' : 's'} and everything recorded about them ${n === 1 ? 'was' : 'were'} deleted.`); s.reload(); }}
                    onStale={() => { setNote('Nothing was deleted: someone in your selection was already deleted or is no longer yours. Check the selection and try again.'); s.reload(); }} />
                : <button className="btn sm danger" disabled>Delete selected employees</button>}
              <button className="btn sm" onClick={stopDeleting}>Cancel</button>
            </div>
          )}
          <div className="tablewrap">
            <table>
              <thead><tr>
                {deleting && <th><span className="sr-only">Select</span></th>}
                <th>Name</th><th>Department</th>{admin && <th>Manager</th>}<th>Computers</th>
                <th>Status</th>{edit && <th><span className="sr-only">Actions</span></th>}
              </tr></thead>
              <tbody>
                {!L.rows.length ? <tr><td colSpan={cols} className="muted">{all.length ? 'Nobody matches.' : edit ? 'No employees yet. Use Add employees to add one or import a CSV file.' : 'No one is assigned to you yet.'}</td></tr>
                  : L.rows.map((e) => (
                    <tr key={e.id}>
                      {deleting && <td><input type="checkbox" checked={picked.has(e.id)} aria-label={`Select ${e.name}`} onChange={(ev) => pick([e.id], ev.target.checked)} /></td>}
                      <td><div className="who"><span className="av" aria-hidden="true">{initials(e.name)}</span>
                        <div><Link href={`/employees/${e.id}`}>{e.name}</Link><div className="small muted">{e.email}</div></div></div></td>
                      <td><AppliedDepartments departments={e.departments} person={e.name} /></td>
                      {admin && <td>{mgrName(e.manager_user_id) ?? <span className="muted">None</span>}</td>}
                      <td className="mono">{e.devices.map((d) => d.hostname).join(', ') || <span className="muted">None</span>}</td>
                      <td><span className={`pill ${PILL[e.presence] ?? ''}`}>{label('presence', e.presence)}</span></td>
                      {edit && <td>
                        <button className="btn sm" onClick={() => setEditing(e)} aria-label={`Edit ${e.name}`}>Edit</button>
                      </td>}
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
          {L.pager}
        </div>
      )}</Loaded>

      {edit && (
        <>
          <EmployeeDialog open={editing !== undefined} emp={editing} managers={managers} departments={depts}
            onClose={() => setEditing(undefined)}
            onSaved={(e, added) => { setEditing(undefined); setNote(added ? `${e.name} was added.` : `${e.name} was saved.`); s.reload(); }}
            onSent={() => { setEditing(undefined); setNote(SENT); }} />
        </>
      )}
    </>
  );
}
