'use client';
import { can } from '@/lib/nav';
import { useEffect, useState } from 'react';
import { call, message } from '@/lib/client';
import { useMe } from '@/lib/me';
import { when, full } from '@/lib/time';
import { useData, Loaded, PageHead } from '@/lib/use-data';
import { isPending, PendingList, SENT } from '@/components/pending';
import { useList } from '@/components/list';
import { Confirm, ConfirmButton, Modal } from '@/components/confirm';
import { Field } from '@/components/form';
import { SiteDialog, type Site } from '@/components/policies/site-dialog';
import { AppliedDepartments, AppliesTo, deptChoices, deptKey, sameDepts, useDepartments, WHOLE } from '@/components/policies/departments';
import { AddOrImport, ImportPane } from '@/components/import/csv-import';
import { blockTemplate } from '@/lib/policy-templates';
import { SiteLink } from '@/components/site-link';
import { RemovableStorageCard } from '@/components/policies/removable-storage';

// department null = the whole company (department-block-rules).
type Rule = { id: string; type: 'domain' | 'url'; pattern: string; reason: string | null; department: string | null; created_at: string; created_by_name?: string | null };
// One row on screen: one website's rules, the company rule alone or every department rule (never both).
type Group = { key: string; ids: string[]; type: Rule['type']; pattern: string; reason: string | null; departments: string[]; created_at: string; created_by_name: string | null };
type Note = { ok: boolean; text: string } | null;

const BLOCKS = { domain: 'Whole site and its subdomains, in every browser and app', url: 'Only this part of the site, in most browsers' };
const GAP = 'In Firefox on Mac and in Brave, Opera and Vivaldi on Windows only whole-website rules work.';
const SYNC = 'Online computers update within seconds.';
const scope = (g: Group) => (g.departments.length ? g.departments.join(', ') : WHOLE);
const forWhom = (ds: string[]) => (ds.length ? ` for ${ds.join(', ')}` : '');

function groups(rules: Rule[]): Group[] {
  const m = new Map<string, Group>();
  for (const r of rules) { // oldest first, so the row shows who blocked the site first
    const key = `${r.type}|${r.pattern.toLowerCase()}`;
    const g = m.get(key) ?? { key, ids: [], type: r.type, pattern: r.pattern, reason: null, departments: [], created_at: r.created_at, created_by_name: r.created_by_name ?? null };
    g.ids.push(r.id);
    g.reason ??= r.reason;
    if (r.department !== null) g.departments.push(r.department);
    m.set(key, g);
  }
  return [...m.values()].map((g) => ({ ...g, departments: g.departments.sort((a, b) => a.localeCompare(b)) }))
    .sort((a, b) => b.created_at.localeCompare(a.created_at)); // newest first, as before
}

export default function BlockList() {
  const me = useMe();
  const canEdit = can(me, 'policy.edit');
  const rules = useData<Rule[]>('/v1/block-rules');
  // Departments employees have: for the picker, and to mark a rule whose department nobody is in.
  const depts = useDepartments(canEdit);
  const known = new Set((depts ?? []).map(deptKey));
  const [dept, setDept] = useState<string>('all'); // 'all', '' = whole company, or a department key
  const [note, setNote] = useState<Note>(null);
  const [editing, setEditing] = useState<Group | 'new' | null>(null);
  const all = rules.data ?? [];
  const grouped = groups(all);
  // A department's filter also lists the company-wide blocks: everything its employees can't open.
  const inDept = grouped.filter((g) => dept === 'all' || !g.departments.length || (dept !== '' && g.departments.some((d) => deptKey(d) === dept)));
  const ruleDepts = [...new Map(all.filter((r) => r.department).map((r) => [deptKey(r.department), r.department!] as const)).entries()].sort((a, b) => a[1].localeCompare(b[1]));
  const L = useList(inDept, (g) => [g.pattern, g.reason, g.created_by_name, BLOCKS[g.type], scope(g)].join(' '));
  const swap = (ids: string[], add: Rule[]) => rules.set((d) => d && [...add, ...d.filter((x) => !ids.includes(x.id))]);
  const gone = () => { setNote({ ok: false, text: 'This rule was changed or deleted just now. The list is updated.' }); rules.reload(); };

  async function remove(g: Group) {
    const res = await call('POST', '/v1/block-rules/delete', { ids: g.ids });
    if (isPending(res)) return setNote({ ok: true, text: SENT });
    if (res.ok) { swap(g.ids, []); return setNote({ ok: true, text: `${g.pattern} is no longer blocked${forWhom(g.departments)}. ${SYNC}` }); }
    if (res.status === 404) return gone();
    setNote({ ok: false, text: message(res.status, res.err.code) });
  }

  function saved(rs: Rule[], old: Group | null) {
    setEditing(null);
    swap(old?.ids ?? [], rs);
    const ds = rs.flatMap((r) => (r.department ? [r.department] : []));
    setNote({ ok: true, text: `${rs[0].pattern} ${old ? 'rule saved' : 'blocked'}${forWhom(ds)}. ${SYNC}` });
  }

  return (
    <>
      <PageHead title="Block list" sub="Websites employees can't open on company computers, for the whole company or chosen departments. New rules reach every online computer within seconds."
        right={canEdit && <button className="btn pri" onClick={() => setEditing('new')}>Add rule</button>} />
      {note && <div className={`notice ${note.ok ? 'ok' : 'warn'}`} role="status">{note.text}</div>}
      <PendingList resource={['block_rule', 'sensitive_domain', 'removable_storage']} />

      <Loaded s={rules}>{(data) => (
        <div className="card stack">
          <div className="toolbar">
            {L.search('Search rules, reasons or people')}
            <select aria-label="Applies to" style={{ maxWidth: 200 }} value={dept} onChange={(e) => setDept(e.target.value)}>
              <option value="all">All departments</option>
              <option value="">{WHOLE}</option>
              {ruleDepts.map(([k, d]) => <option key={k} value={k}>{d}</option>)}
            </select>
          </div>
          <div className="tablewrap">
            <table>
              <thead><tr><th>Rule</th><th>Applies to</th><th>Blocks</th><th>Reason</th><th>Added by</th><th>Added</th>{canEdit && <th><span className="sr-only">Actions</span></th>}</tr></thead>
              <tbody>
                {!L.rows.length ? <tr><td colSpan={7} className="muted">{data.length ? 'No rules match.' : 'Nothing is blocked yet.'}</td></tr>
                  : L.rows.map((g) => (
                    <tr key={g.key}>
                      <td className="mono"><SiteLink site={g.pattern} /></td>
                      <td><AppliedDepartments departments={g.departments} empty={depts ? (d) => !known.has(deptKey(d)) : undefined}
                        emptyNote="no employees, so this blocks nobody" /></td>
                      <td className="small">{BLOCKS[g.type]}{g.type === 'url' && <div className="muted">{GAP}</div>}</td>
                      <td>{g.reason || <span className="muted">—</span>}</td>
                      <td>{g.created_by_name ?? '—'}</td>
                      <td className="small muted" title={full(g.created_at, me.tz)}>{when(g.created_at, me.tz)}</td>
                      {canEdit && <td><div className="row">
                        <button className="btn sm" aria-label={`Edit rule for ${g.pattern}, ${scope(g)}`} onClick={() => setEditing(g)}>Edit</button>
                        <ConfirmButton label="Delete" question={g.departments.length
                          ? `Delete the rule for ${g.pattern} in ${g.departments.join(', ')}? ${g.departments.length === 1 ? 'This department' : 'These departments'} can open it again once computers update.`
                          : `Delete the rule for ${g.pattern}? Employees can open it again once computers update.`} onConfirm={() => remove(g)} />
                      </div></td>}
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
          {L.pager}
        </div>
      )}</Loaded>

      <PrivateSites canEdit={canEdit} />

      <RemovableStorageCard canEdit={canEdit} depts={depts} />

      <RuleDialog rule={editing} depts={depts ?? []} onClose={() => setEditing(null)} onSaved={saved}
        onSent={() => { setEditing(null); setNote({ ok: true, text: SENT }); }} onGone={() => { setEditing(null); gone(); }} />
    </>
  );
}

function RuleDialog({ rule, depts, onClose, onSaved, onSent, onGone }: {
  rule: Group | 'new' | null; depts: string[]; onClose: () => void; onSaved: (r: Rule[], old: Group | null) => void; onSent: () => void; onGone: () => void;
}) {
  const group = rule && rule !== 'new' ? rule : null;
  const [type, setType] = useState<'domain' | 'url'>('domain'); // url only when editing an older rule
  const [pattern, setPattern] = useState('');
  const [reason, setReason] = useState('');
  const [some, setSome] = useState(false); // chosen departments instead of the whole company
  const [picked, setPicked] = useState<string[]>([]);
  const [err, setErr] = useState<{ pattern?: string; form?: string }>({});
  const [busy, setBusy] = useState(false);
  const [csv, setCsv] = useState(false);
  useEffect(() => {
    if (!rule) return;
    setErr({}); setCsv(false);
    setType(group?.type ?? 'domain'); setPattern(group?.pattern ?? ''); setReason(group?.reason ?? '');
    setSome(!!group?.departments.length); setPicked(group?.departments ?? []);
  }, [rule]); // eslint-disable-line react-hooks/exhaustive-deps
  const choices = deptChoices(depts, group?.departments);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (some && !picked.length) return setErr({ form: 'Choose at least one department, or Whole company.' });
    // Whole websites only for new rules (A20); an older url rule stays a url rule.
    const body = { type, pattern: pattern.trim(), reason: reason.trim() || null, ...(some ? { departments: picked } : {}) };
    if (group && body.pattern === group.pattern && body.reason === (group.reason || null) && sameDepts(some ? picked : [], group.departments)) return onClose();
    setBusy(true); setErr({});
    // Adding: one rule per chosen department. Editing: the site's rules are replaced in one request.
    const r = group ? await call<Rule[]>('POST', '/v1/block-rules/replace', { ids: group.ids, ...body })
      : await call<Rule | Rule[]>('POST', '/v1/block-rules', body);
    setBusy(false);
    if (isPending(r)) return onSent();
    if (r.ok) return onSaved(Array.isArray(r.data) ? r.data : [r.data], group);
    if (group && r.status === 404) return onGone();
    if (r.status === 409) return setErr({ pattern: 'This website is already blocked, for the whole company or for some departments. Edit its row instead.' });
    if (r.status === 422 || r.status === 400) return setErr({ pattern: type === 'domain' ? 'Type just the website, like facebook.com.' : 'Type the site and path, like youtube.com/shorts.' });
    setErr({ form: message(r.status, r.err.code) });
  }

  return (
    <Modal title={group ? 'Edit rule' : 'Block websites'} open={!!rule} onClose={onClose}>
      {!group && <AddOrImport csv={csv} onPick={setCsv} one="One website" />}
      {csv ? (
        <ImportPane text="Block many websites at once from a CSV file with the columns website, reason and department."
          template={blockTemplate} href="/block-list/import" onClose={onClose} />
      ) : (
      <form method="post" className="stack" onSubmit={submit}>
        <Field id="bl-pat" type="text" label="Website address" required maxLength={2048} autoFocus spellCheck={false} placeholder={type === 'url' ? 'youtube.com/shorts' : 'facebook.com'}
          hint={type === 'domain' ? 'Blocks the whole website and its subdomains, like m.facebook.com, in every browser and app.' : undefined}
          value={pattern} error={err.pattern} onChange={(e) => setPattern(e.target.value)} />
        <AppliesTo name="bl-scope" some={some} onSome={setSome} picked={picked} onPicked={setPicked} choices={choices}
          hint="Employees in the chosen departments can't open it. Everyone else still can. Someone in several departments is blocked only if all of them are chosen." />
        <Field id="bl-why" type="text" label="Reason (employees see this)" maxLength={120} placeholder="Not allowed on company computers"
          value={reason} onChange={(e) => setReason(e.target.value)} />
        <p className="small muted">{SYNC}</p>
        {err.form && <div className="err" role="alert">{err.form}</div>}
        <div className="mf">
          <button type="button" className="btn" onClick={onClose}>Cancel</button>
          <button className="btn pri" disabled={busy}>{busy ? 'Saving…' : group ? 'Save' : 'Block it'}</button>
        </div>
      </form>
      )}
    </Modal>
  );
}

function PrivateSites({ canEdit }: { canEdit: boolean }) {
  const sites = useData<Site[]>('/v1/sensitive-domains');
  const [adding, setAdding] = useState(false);
  const [removing, setRemoving] = useState<string | null>(null);
  const [note, setNote] = useState<Note>(null);
  const L = useList(sites.data ?? [], (s) => `${s.pattern} ${s.is_default ? 'default' : ''} ${s.source === 'workbeat' ? 'set by workbeat' : ''}`, [25, 50, 100]);

  async function remove(s: Site) {
    const r = await call('DELETE', `/v1/sensitive-domains/${s.id}`);
    setRemoving(null);
    if (isPending(r)) return setNote({ ok: true, text: SENT });
    if (r.ok || r.status === 404) {
      sites.set((d) => d && d.filter((x) => x.id !== s.id));
      return setNote({ ok: true, text: r.ok ? `${s.pattern} was removed. ${SYNC}` : 'This site was already removed.' });
    }
    setNote({ ok: false, text: message(r.status, r.err.code) });
  }

  return (
    <div className="card stack">
      <div className="cardhead">
        <div>
          <h2>Private sites (never recorded)</h2>
          <p className="small muted">WorkBeat never records visits to these sites, and screenshots pause while they are open. Defaults cover banking, health and personal email. Sites marked Set by WorkBeat apply to every company and can&apos;t be changed here.{!canEdit && ' Read-only. Your Company Admin sets these sites.'}</p>
        </div>
        <div className="row">{L.search('Search private sites')}{canEdit && <button className="btn" onClick={() => setAdding(true)}>Add site</button>}</div>
      </div>
      {note && <div className={`notice ${note.ok ? 'ok' : 'warn'}`} role="status">{note.text}</div>}
      <Loaded s={sites}>{(data) => (
        <>
          <div className="row">
            {L.rows.map((s) => removing === s.id ? (
              <Confirm key={s.id} action="Remove" onCancel={() => setRemoving(null)} onConfirm={() => remove(s)}
                question={s.is_default
                  ? `Remove ${s.pattern}? WorkBeat will start recording visits to it, and this default will not be added back.`
                  : `Remove ${s.pattern}? WorkBeat will start recording visits to it.`} />
            ) : (
              <span key={s.id} className="chip">
                <SiteLink site={s.pattern} />{s.source === 'workbeat' ? <span className="tag" style={{ fontFamily: 'inherit' }}>Set by WorkBeat</span>
                  : s.is_default && <span className="tag" style={{ fontFamily: 'inherit' }}>Default</span>}
                {canEdit && s.source !== 'workbeat' && <button aria-label={`Remove ${s.pattern}`} onClick={() => setRemoving(s.id)}>×</button>}
              </span>
            ))}
            {!L.rows.length && <span className="muted small">{data.length ? 'No sites match.' : 'No private sites.'}</span>}
          </div>
          {L.pager}
        </>
      )}</Loaded>
      <SiteDialog open={adding} importHref="/block-list/private-sites/import" onClose={() => setAdding(false)}
        onSaved={(s) => { setAdding(false); sites.set((d) => d && [s, ...d]); setNote({ ok: true, text: `${s.pattern} added. ${SYNC}` }); }}
        onSent={() => { setAdding(false); setNote({ ok: true, text: SENT }); }} />
    </div>
  );
}
