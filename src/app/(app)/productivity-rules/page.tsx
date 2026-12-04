'use client';
import { can } from '@/lib/nav';
import { useEffect, useState } from 'react';
import { call, message } from '@/lib/client';
import { label, options } from '@/lib/labels';
import { useMe } from '@/lib/me';
import { useData, Loaded, PageHead } from '@/lib/use-data';
import { isPending, PendingList, SENT } from '@/components/pending';
import { useList } from '@/components/list';
import { ConfirmButton, Modal } from '@/components/confirm';
import { Field } from '@/components/form';
import { AddOrImport, ImportPane } from '@/components/import/csv-import';
import { productivityTemplate } from '@/lib/policy-templates';

type Cat = 'productive' | 'neutral' | 'unproductive';
// department null = the whole company; a department rule wins for that department's employees.
type Rule = { id: string; match_type: 'app' | 'domain'; pattern: string; category: Cat; department: string | null };
// One row on screen (group-productivity-rules): the rules for one app or site with one category, either the
// company rule alone or every department rule. departments empty = the whole company.
type Group = { key: string; ids: string[]; match_type: Rule['match_type']; pattern: string; category: Cat; departments: string[] };

const CATS = options('category') as [Cat, string][];
const COLOR: Record<Cat, string> = { productive: 'var(--prod)', neutral: 'var(--neu)', unproductive: 'var(--unprod)' };
const RECALC = 'Reports were recalculated, past ones included.';
const WHOLE = 'Whole company';
// Same department ignoring case and surrounding spaces, as the backend matches it.
const deptKey = (d: string | null) => (d ?? '').trim().toLowerCase();
const scope = (g: Group) => (g.departments.length ? g.departments.join(', ') : WHOLE);
const where = (g: Group) => (g.departments.length ? ` for ${g.departments.join(', ')}` : '');

function groups(rules: Rule[]): Group[] {
  const m = new Map<string, Group>();
  for (const r of rules) {
    const key = `${r.match_type}|${r.pattern.toLowerCase()}|${r.category}|${r.department === null ? 'company' : 'departments'}`;
    const g = m.get(key) ?? { key, ids: [], match_type: r.match_type, pattern: r.pattern, category: r.category, departments: [] };
    g.ids.push(r.id);
    if (r.department !== null) g.departments.push(r.department);
    m.set(key, g);
  }
  return [...m.values()].map((g) => ({ ...g, departments: g.departments.sort((a, b) => a.localeCompare(b)) }))
    .sort((a, b) => a.pattern.localeCompare(b.pattern) || a.departments.length - b.departments.length);
}

// The body that recreates a group with a new category, or its departments as they are.
const ruleFor = (g: Group, category: Cat) => ({ match_type: g.match_type, pattern: g.pattern, category, ...(g.departments.length ? { departments: g.departments } : { department: null }) });

export default function ProductivityRules() {
  const me = useMe();
  const canEdit = can(me, 'policy.edit'); // a member's changes wait for approval
  const rules = useData<Rule[]>('/v1/productivity-rules');
  const [cat, setCat] = useState<Cat | 'all'>('all');
  const [dept, setDept] = useState<string>('all'); // 'all', '' = whole company, or a department key
  const emps = useData<{ department: string | null }[]>(canEdit ? '/v1/employees' : null);
  // One entry per department key, first spelling wins.
  const depts = [...new Map((emps.data ?? []).filter((e) => e.department?.trim()).map((e) => [deptKey(e.department), e.department!.trim()] as const)).values()]
    .sort((a, b) => a.localeCompare(b));
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<Group | null>(null);
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);
  const all = rules.data ?? [];
  const grouped = groups(all);
  const inDept = grouped.filter((g) => dept === 'all' || (dept === '' ? !g.departments.length : g.departments.some((d) => deptKey(d) === dept)));
  const ruleDepts = [...new Map(all.filter((r) => r.department).map((r) => [deptKey(r.department), r.department!] as const)).entries()].sort((a, b) => a[1].localeCompare(b[1]));
  const L = useList(inDept.filter((g) => cat === 'all' || g.category === cat), (g) => `${g.pattern} ${label('matchType', g.match_type)} ${label('category', g.category)} ${scope(g)}`);
  const n = (c: Cat | 'all') => inDept.filter((g) => c === 'all' || g.category === c).length;
  const swap = (ids: string[], add: Rule[]) => rules.set((d) => d && [...add, ...d.filter((x) => !ids.includes(x.id))]);
  // 404: someone changed or deleted one of the group's rules meanwhile.
  const gone = () => { setNote({ ok: false, text: 'This rule was changed or deleted just now. The list is updated.' }); rules.reload(); };

  async function change(g: Group, category: Cat) {
    const res = await call<Rule[]>('POST', '/v1/productivity-rules/replace', { ids: g.ids, ...ruleFor(g, category) });
    if (isPending(res)) return setNote({ ok: true, text: SENT });
    if (res.ok) { swap(g.ids, res.data); return setNote({ ok: true, text: `${g.pattern} now counts as ${label('category', category).toLowerCase()}${where(g)}. ${RECALC}` }); }
    if (res.status === 404) return gone();
    setNote({ ok: false, text: res.status === 409 ? `${g.pattern} already has a ${label('category', category).toLowerCase()} rule for one of these departments. Edit that rule instead.` : message(res.status, res.err.code) });
  }

  async function remove(g: Group) {
    const res = await call('POST', '/v1/productivity-rules/delete', { ids: g.ids });
    if (isPending(res)) return setNote({ ok: true, text: SENT });
    if (res.ok) {
      swap(g.ids, []);
      return setNote({ ok: true, text: `Rule for ${g.pattern} deleted. ${g.departments.length ? `${g.departments.join(', ')} now follow the company rule for ${g.pattern}, or neutral if there is none.` : 'It now counts as neutral.'} ${RECALC}` });
    }
    if (res.status === 404) return gone();
    setNote({ ok: false, text: message(res.status, res.err.code) });
  }

  return (
    <>
      <PageHead title="Productivity rules"
        sub={canEdit
          ? 'Mark apps and sites as productive or unproductive, for the whole company or chosen departments. A department’s own rule wins over the company rule. Anything without a rule counts as neutral. Changing a rule updates every report, past ones included.'
          : 'Read-only. Your Company Admin sets these rules. Anything without a rule counts as neutral.'}
        right={canEdit && <button className="btn pri" onClick={() => setAdding(true)}>Add rule</button>} />
      {note && <div className={`notice ${note.ok ? 'ok' : 'warn'}`} role="status">{note.text}</div>}
      <PendingList resource="productivity_rule" />

      <Loaded s={rules}>{(data) => (
        <div className="card stack">
          <div className="toolbar">
            {L.search('Search apps or websites')}
            <select aria-label="Applies to" style={{ maxWidth: 200 }} value={dept} onChange={(e) => setDept(e.target.value)}>
              <option value="all">All departments</option>
              <option value="">{WHOLE}</option>
              {ruleDepts.map(([k, d]) => <option key={k} value={k}>{d}</option>)}
            </select>
            <div className="seg" role="group" aria-label="Category">
              {([['all', 'All'], ...CATS] as [Cat | 'all', string][]).map(([k, l]) => (
                <button key={k} className={cat === k ? 'on' : ''} aria-pressed={cat === k} onClick={() => setCat(k)}>{l} <span className="muted">{n(k)}</span></button>
              ))}
            </div>
          </div>
          <div className="tablewrap">
            <table>
              <thead><tr><th>App or website</th><th>Type</th><th>Applies to</th><th>Category</th>{canEdit && <th><span className="sr-only">Actions</span></th>}</tr></thead>
              <tbody>
                {!L.rows.length ? <tr><td colSpan={5} className="muted">{data.length ? 'No rules match.' : 'No rules yet. Everything counts as neutral.'}</td></tr>
                  : L.rows.map((g) => (
                    <tr key={g.key}>
                      <td className={g.match_type === 'domain' ? 'mono' : undefined}>{g.pattern}</td>
                      <td><span className="tag">{label('matchType', g.match_type)}</span></td>
                      <td className={g.departments.length ? undefined : 'muted'}>{scope(g)}</td>
                      <td>{canEdit ? (
                        <select aria-label={`Category for ${g.pattern}, ${scope(g)}`} style={{ maxWidth: 180 }} value={g.category} onChange={(e) => change(g, e.target.value as Cat)}>
                          {CATS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}
                        </select>
                      ) : <span className="row" style={{ gap: 6 }}><span className="dot" style={{ background: COLOR[g.category] }} aria-hidden="true" />{label('category', g.category)}</span>}</td>
                      {canEdit && <td><div className="row" style={{ gap: 6 }}><button className="btn" aria-label={`Edit rule for ${g.pattern}, ${scope(g)}`} onClick={() => setEditing(g)}>Edit</button><ConfirmButton label="Delete" question={g.departments.length
                        ? `Delete the rule for ${g.pattern} in ${g.departments.join(', ')}? ${g.departments.length === 1 ? 'This department' : 'These departments'} will follow the company rule, or neutral if there is none, in every report, past ones included.`
                        : `Delete the company rule for ${g.pattern}? It will count as neutral in every report, past ones included, except where a department has its own rule.`} onConfirm={() => remove(g)} /></div></td>}
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
          {L.pager}
        </div>
      )}</Loaded>

      <RuleDialog open={adding} depts={depts} onClose={() => setAdding(false)}
        onSaved={(rs) => { setAdding(false); swap([], rs); setNote({ ok: true, text: `Rule added for ${rs[0].pattern}${rs[0].department ? ` in ${rs.map((r) => r.department).join(', ')}` : ''}. ${RECALC}` }); }}
        onSent={() => { setAdding(false); setNote({ ok: true, text: SENT }); }} />
      <RuleDialog open={!!editing} group={editing} depts={depts} onClose={() => setEditing(null)}
        onSaved={(rs) => { swap(editing!.ids, rs); setEditing(null); setNote({ ok: true, text: `Rule for ${rs[0].pattern}${rs[0].department ? ` in ${rs.map((r) => r.department).join(', ')}` : ''} saved. ${RECALC}` }); }}
        onSent={() => { setEditing(null); setNote({ ok: true, text: SENT }); }}
        onGone={() => { gone(); setEditing(null); }} />
    </>
  );
}

function RuleDialog({ open, group, depts, onClose, onSaved, onSent, onGone }: {
  open: boolean; group?: Group | null; depts: string[]; onClose: () => void; onSaved: (r: Rule[]) => void; onSent: () => void; onGone?: () => void;
}) {
  const [match, setMatch] = useState<Rule['match_type']>('app');
  const [category, setCategory] = useState<Cat>('productive');
  const [pattern, setPattern] = useState('');
  const [some, setSome] = useState(false); // chosen departments instead of the whole company
  const [picked, setPicked] = useState<string[]>([]);
  const [err, setErr] = useState<{ pattern?: string; form?: string }>({});
  const [busy, setBusy] = useState(false);
  const [csv, setCsv] = useState(false);
  useEffect(() => {
    if (!open) return;
    setCsv(false); setMatch(group?.match_type ?? 'app'); setCategory(group?.category ?? 'productive'); setPattern(group?.pattern ?? '');
    setSome(!!group?.departments.length); setPicked(group?.departments ?? []); setErr({});
  }, [open, group]);
  // The group's own departments stay selectable even when no employee has them now.
  const choices = [...new Map([...depts, ...(group?.departments ?? [])].map((d) => [deptKey(d), d] as const)).values()].sort((a, b) => a.localeCompare(b));
  const isPicked = (d: string) => picked.some((x) => deptKey(x) === deptKey(d));
  const toggle = (d: string, on: boolean) => setPicked(on ? [...picked, d] : picked.filter((x) => deptKey(x) !== deptKey(d)));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (some && !picked.length) return setErr({ form: 'Choose at least one department, or Whole company.' });
    const body = { match_type: match, pattern: pattern.trim(), category, ...(some ? { departments: picked } : { department: null }) };
    const same = group && body.match_type === group.match_type && body.pattern === group.pattern && body.category === group.category
      && picked.length === group.departments.length && group.departments.every(isPicked) && some === !!group.departments.length;
    if (same) return onClose();
    setBusy(true); setErr({});
    // Adding: one rule per chosen department. Editing: the group's rules are replaced in one request (group-productivity-rules).
    const r = group ? await call<Rule[]>('POST', '/v1/productivity-rules/replace', { ids: group.ids, ...body })
      : await call<Rule | Rule[]>('POST', '/v1/productivity-rules', body);
    setBusy(false);
    if (isPending(r)) return onSent();
    if (r.ok) return onSaved(Array.isArray(r.data) ? r.data : [r.data]);
    if (group && r.status === 404) return onGone?.();
    if (r.status === 409) return setErr({ pattern: `${some ? 'One of the chosen departments' : 'The whole company'} already has another rule for this app or website. Edit or delete that rule first.` });
    if (r.status === 422 || r.status === 400) return setErr({ pattern: match === 'domain' ? 'Type just the website, like notion.so.' : 'Type the app’s name, like Microsoft Word.' });
    setErr({ form: message(r.status, r.err.code) });
  }

  return (
    <Modal title={group ? 'Edit productivity rule' : 'Add productivity rules'} open={open} onClose={onClose}>
      {!group && <AddOrImport csv={csv} onPick={setCsv} one="One rule" />}
      {csv ? (
        <ImportPane text="Add many rules at once from a CSV file with the columns type (app or website), app or website, count as, and department."
          template={productivityTemplate} href="/productivity-rules/import" onClose={onClose} />
      ) : (
      <form method="post" className="stack" onSubmit={submit}>
        <p className="small">Reports count time in this app or site as productive, neutral or unproductive. The change applies to every report, past ones included.</p>
        <div className="grid g2">
          <div className="field">
            <label htmlFor="pr-m">Is it an app or a website?</label>
            <select id="pr-m" value={match} onChange={(e) => setMatch(e.target.value as Rule['match_type'])}>
              {options('matchType').map(([k, l]) => <option key={k} value={k}>{l}</option>)}
            </select>
          </div>
          <div className="field">
            <label htmlFor="pr-c">Count it as</label>
            <select id="pr-c" value={category} onChange={(e) => setCategory(e.target.value as Cat)}>
              {CATS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}
            </select>
          </div>
        </div>
        <fieldset className="field" style={{ border: 0, padding: 0, margin: 0 }} aria-describedby="pr-d-h">
          <legend>Applies to</legend>
          <div className="stack" style={{ gap: 6 }}>
            <label className="radio-row"><input type="radio" name="pr-scope" checked={!some} onChange={() => setSome(false)} /> {WHOLE}</label>
            <label className="radio-row"><input type="radio" name="pr-scope" checked={some} disabled={!choices.length} onChange={() => setSome(true)} /> Chosen departments</label>
            {some && (
              <div className="row" role="group" aria-label="Departments" style={{ paddingLeft: 12, gap: 12 }}>
                {choices.map((d) => (
                  <label key={d} className="row" style={{ gap: 6 }}>
                    <input type="checkbox" checked={isPicked(d)} onChange={(e) => toggle(d, e.target.checked)} /> {d}
                  </label>
                ))}
              </div>
            )}
          </div>
          <span id="pr-d-h" className="small muted">{choices.length ? 'A department’s own rule wins over the company rule for its employees.' : 'Departments appear here once employees have one.'}</span>
        </fieldset>
        <Field id="pr-p" type="text" label={match === 'app' ? 'App name' : 'Website address'} required maxLength={255} autoFocus
          placeholder={match === 'app' ? 'Microsoft Word' : 'notion.so'} value={pattern} error={err.pattern} onChange={(e) => setPattern(e.target.value)} />
        {err.form && <div className="err" role="alert">{err.form}</div>}
        <div className="mf">
          <button type="button" className="btn" onClick={onClose}>Cancel</button>
          <button className="btn pri" disabled={busy}>{busy ? 'Saving…' : group ? 'Save' : 'Add rule'}</button>
        </div>
      </form>
      )}
    </Modal>
  );
}
