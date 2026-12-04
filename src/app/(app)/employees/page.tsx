'use client';
import { can } from '@/lib/nav';
import { PendingList, SENT } from '@/components/pending';
import { useEffect, useState } from 'react';
import { Modal } from '@/components/confirm';
import { CompanyPauses } from '@/components/company-pause';
import Link from 'next/link';
import { useData, Loaded, PageHead } from '@/lib/use-data';
import { useMe } from '@/lib/me';
import { label, options } from '@/lib/labels';
import { initials } from '@/lib/format';
import { useList } from '@/components/list';
import { DeleteEmployee, EmployeeDialog, type Employee, type Manager } from '@/components/employee/edit';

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
  const [pausing, setPausing] = useState(false); // the company-wide pause (B38); the banner links here with ?company_pause=1
  useEffect(() => { if (edit && new URLSearchParams(window.location.search).has('company_pause')) setPausing(true); }, [edit]);

  const all = s.data ?? [];
  const depts = [...new Set(all.map((e) => e.department).filter((d): d is string => !!d))].sort();
  const byDept = all.filter((e) => !dept || e.department === dept);
  const rows = byDept.filter((e) => !status || e.presence === status);
  const L = useList(rows, (e) => [e.name, e.email, e.department, ...e.devices.map((d) => d.hostname)].join(' '));
  const mgrName = (id: string | null) => managers.find((m) => m.id === id)?.name;
  const cols = 4 + (admin ? 1 : 0) + (edit ? 1 : 0);

  return (
    <>
      <PageHead title="Employees"
        sub={edit ? 'Everyone monitored on a company computer.' : 'People assigned to you. This list is read only: you can view their reports but not edit them.'}
        right={edit && (
          <div className="row">
            <button className="btn" onClick={() => setPausing(true)}>Pause everyone</button>
            <Link className="btn" href="/employees/import">Import CSV</Link>
            <button className="btn pri" onClick={() => setEditing(null)}>Add employee</button>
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
          <div className="tablewrap">
            <table>
              <thead><tr>
                <th>Name</th><th>Department</th>{admin && <th>Manager</th>}<th>Computers</th>
                <th>Status</th>{edit && <th><span className="sr-only">Actions</span></th>}
              </tr></thead>
              <tbody>
                {!L.rows.length ? <tr><td colSpan={cols} className="muted">{all.length ? 'Nobody matches.' : edit ? 'No employees yet. Add one or import a CSV.' : 'No one is assigned to you yet.'}</td></tr>
                  : L.rows.map((e) => (
                    <tr key={e.id}>
                      <td><div className="who"><span className="av" aria-hidden="true">{initials(e.name)}</span>
                        <div><Link href={`/employees/${e.id}`}>{e.name}</Link><div className="small muted">{e.email}</div></div></div></td>
                      <td>{e.department ?? <span className="muted">None</span>}</td>
                      {admin && <td>{mgrName(e.manager_user_id) ?? <span className="muted">None</span>}</td>}
                      <td className="mono">{e.devices.map((d) => d.hostname).join(', ') || <span className="muted">None</span>}</td>
                      <td><span className={`pill ${PILL[e.presence] ?? ''}`}>{label('presence', e.presence)}</span></td>
                      {edit && <td>
                        <div className="row">
                          <button className="btn sm" onClick={() => setEditing(e)} aria-label={`Edit ${e.name}`}>Edit</button>
                          <DeleteEmployee emp={e} onDeleted={() => { setNote(`${e.name} and everything recorded about them was deleted.`); s.reload(); }} onSent={() => setNote(SENT)} />
                        </div>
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
