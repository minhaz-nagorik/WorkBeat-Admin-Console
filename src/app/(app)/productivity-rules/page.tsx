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

const CATS = options('category') as [Cat, string][];
const COLOR: Record<Cat, string> = { productive: 'var(--prod)', neutral: 'var(--neu)', unproductive: 'var(--unprod)' };
const RECALC = 'Reports were recalculated, past ones included.';
const WHOLE = 'Whole company';
const scope = (r: Rule) => r.department ?? WHOLE;
// Same department ignoring case and surrounding spaces, as the backend matches it.
const deptKey = (d: string | null) => (d ?? '').trim().toLowerCase();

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
  const [editing, setEditing] = useState<Rule | null>(null);
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);
  const all = rules.data ?? [];
  const inDept = all.filter((r) => dept === 'all' || deptKey(r.department) === dept);
  const ruleDepts = [...new Map(all.filter((r) => r.department).map((r) => [deptKey(r.department), r.department!] as const)).entries()].sort((a, b) => a[1].localeCompare(b[1]));
  const L = useList(inDept.filter((r) => cat === 'all' || r.category === cat), (r) => `${r.pattern} ${label('matchType', r.match_type)} ${label('category', r.category)} ${scope(r)}`);
  const n = (c: Cat | 'all') => inDept.filter((r) => c === 'all' || r.category === c).length;
  const fallback = (r: Rule) => (r.department ? `${r.department} now follows the company rule for ${r.pattern}, or neutral if there is none.` : 'It now counts as neutral.');

  async function change(r: Rule, category: Cat) {
    const res = await call<Rule>('PATCH', `/v1/productivity-rules/${r.id}`, { category });
    if (isPending(res)) return setNote({ ok: true, text: SENT });
    if (res.ok) { rules.set((d) => d && d.map((x) => (x.id === r.id ? res.data : x))); return setNote({ ok: true, text: `${r.pattern} now counts as ${label('category', category).toLowerCase()}${r.department ? ` for ${r.department}` : ''}. ${RECALC}` }); }
    if (res.status === 404) rules.set((d) => d && d.filter((x) => x.id !== r.id));
    setNote({ ok: false, text: res.status === 404 ? 'This rule was already deleted.' : message(res.status, res.err.code) });
  }

  async function remove(r: Rule) {
    const res = await call('DELETE', `/v1/productivity-rules/${r.id}`);
    if (isPending(res)) return setNote({ ok: true, text: SENT });
    if (res.ok || res.status === 404) {
      rules.set((d) => d && d.filter((x) => x.id !== r.id));
      return setNote({ ok: true, text: res.ok ? `Rule for ${r.pattern} deleted. ${fallback(r)} ${RECALC}` : 'This rule was already deleted.' });
    }
    setNote({ ok: false, text: message(res.status, res.err.code) });
  }

  return (
    <>
      <PageHead title="Productivity rules"
        sub={canEdit
          ? 'Mark apps and sites as productive or unproductive, for the whole company or one department. A department’s own rule wins over the company rule. Anything without a rule counts as neutral. Changing a rule updates every report, past ones included.'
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
                  : L.rows.map((r) => (
                    <tr key={r.id}>
                      <td className={r.match_type === 'domain' ? 'mono' : undefined}>{r.pattern}</td>
                      <td><span className="tag">{label('matchType', r.match_type)}</span></td>
                      <td className={r.department ? undefined : 'muted'}>{scope(r)}</td>
                      <td>{canEdit ? (
                        <select aria-label={`Category for ${r.pattern}, ${scope(r)}`} style={{ maxWidth: 180 }} value={r.category} onChange={(e) => change(r, e.target.value as Cat)}>
                          {CATS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}
                        </select>
                      ) : <span className="row" style={{ gap: 6 }}><span className="dot" style={{ background: COLOR[r.category] }} aria-hidden="true" />{label('category', r.category)}</span>}</td>
                      {canEdit && <td><div className="row" style={{ gap: 6 }}><button className="btn" aria-label={`Edit rule for ${r.pattern}, ${scope(r)}`} onClick={() => setEditing(r)}>Edit</button><ConfirmButton label="Delete" question={r.department
                        ? `Delete the ${r.department} rule for ${r.pattern}? ${r.department} will follow the company rule, or neutral if there is none, in every report, past ones included.`
                        : `Delete the company rule for ${r.pattern}? It will count as neutral in every report, past ones included, except where a department has its own rule.`} onConfirm={() => remove(r)} /></div></td>}
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
          {L.pager}
        </div>
      )}</Loaded>

      <RuleDialog open={adding} depts={depts} onClose={() => setAdding(false)}
        onSaved={(r) => { setAdding(false); rules.set((d) => d && [r, ...d]); setNote({ ok: true, text: `Rule added for ${r.pattern}${r.department ? ` in ${r.department}` : ''}. ${RECALC}` }); }}
        onSent={() => { setAdding(false); setNote({ ok: true, text: SENT }); }} />
      <RuleDialog open={!!editing} rule={editing} depts={depts} onClose={() => setEditing(null)}
        onSaved={(r) => { setEditing(null); rules.set((d) => d && d.map((x) => (x.id === r.id ? r : x))); setNote({ ok: true, text: `Rule for ${r.pattern}${r.department ? ` in ${r.department}` : ''} saved. ${RECALC}` }); }}
        onSent={() => { setEditing(null); setNote({ ok: true, text: SENT }); }}
        onGone={() => { if (editing) rules.set((d) => d && d.filter((x) => x.id !== editing.id)); setEditing(null); setNote({ ok: false, text: 'This rule was already deleted.' }); }} />
    </>
  );
}

// Adds a rule, or edits `rule` (edit-productivity-rules): an edit sends only the changed fields.
function RuleDialog({ open, rule, depts, onClose, onSaved, onSent, onGone }: {
  open: boolean; rule?: Rule | null; depts: string[]; onClose: () => void; onSaved: (r: Rule) => void; onSent: () => void; onGone?: () => void;
}) {
  const [match, setMatch] = useState<Rule['match_type']>('app');
  const [category, setCategory] = useState<Cat>('productive');
  const [pattern, setPattern] = useState('');
  const [department, setDepartment] = useState(''); // '' = whole company
  const [err, setErr] = useState<{ pattern?: string; form?: string }>({});
  const [busy, setBusy] = useState(false);
  const [csv, setCsv] = useState(false);
  useEffect(() => {
    if (open) { setCsv(false); setMatch(rule?.match_type ?? 'app'); setCategory(rule?.category ?? 'productive'); setPattern(rule?.pattern ?? ''); setDepartment(rule?.department ?? ''); setErr({}); }
  }, [open, rule]);
  // The rule's own department stays selectable even when no employee has it now.
  const deptChoices = rule?.department && !depts.some((d) => deptKey(d) === deptKey(rule.department)) ? [rule.department, ...depts] : depts;

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setErr({});
    const body = { match_type: match, pattern: pattern.trim(), category, department: department || null };
    const changed = rule ? Object.fromEntries(Object.entries(body).filter(([k, v]) => v !== rule[k as keyof typeof body])) : body;
    if (rule && !Object.keys(changed).length) { setBusy(false); return onClose(); }
    const r = rule ? await call<Rule>('PATCH', `/v1/productivity-rules/${rule.id}`, changed) : await call<Rule>('POST', '/v1/productivity-rules', body);
    setBusy(false);
    if (isPending(r)) return onSent();
    if (r.ok) return onSaved(r.data);
    if (rule && r.status === 404) return onGone?.();
    if (r.status === 409) return setErr({ pattern: `A rule for this app or website already exists for ${department || 'the whole company'}.` });
    if (r.status === 422 || r.status === 400) return setErr({ pattern: match === 'domain' ? 'Type just the website, like notion.so.' : 'Type the app’s name, like Microsoft Word.' });
    setErr({ form: message(r.status, r.err.code) });
  }

  return (
    <Modal title={rule ? 'Edit productivity rule' : 'Add productivity rules'} open={open} onClose={onClose}>
      {!rule && <AddOrImport csv={csv} onPick={setCsv} one="One rule" />}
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
        <div className="field">
          <label htmlFor="pr-d">Applies to</label>
          <select id="pr-d" value={department} onChange={(e) => setDepartment(e.target.value)} aria-describedby="pr-d-h">
            <option value="">{WHOLE}</option>
            {deptChoices.map((d) => <option key={d} value={d}>{d}</option>)}
          </select>
          <span id="pr-d-h" className="small muted">{depts.length ? 'A department’s own rule wins over the company rule for its employees.' : 'Departments appear here once employees have one.'}</span>
        </div>
        <Field id="pr-p" type="text" label={match === 'app' ? 'App name' : 'Website address'} required maxLength={255} autoFocus
          placeholder={match === 'app' ? 'Microsoft Word' : 'notion.so'} value={pattern} error={err.pattern} onChange={(e) => setPattern(e.target.value)} />
        {err.form && <div className="err" role="alert">{err.form}</div>}
        <div className="mf">
          <button type="button" className="btn" onClick={onClose}>Cancel</button>
          <button className="btn pri" disabled={busy}>{busy ? 'Saving…' : rule ? 'Save' : 'Add rule'}</button>
        </div>
      </form>
      )}
    </Modal>
  );
}
