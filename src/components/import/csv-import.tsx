'use client';
// CSV import (employee-directory, import-policy-lists): choose a file, every line is checked and shown green or red,
// fix or remove lines, then import all or nothing.
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { message } from '@/lib/client';
import { readCsv, writeCsv } from '@/lib/csv';
import { SENT } from '@/components/pending';
import { label } from '@/lib/labels';
import { useList } from '@/components/list';

const MAX_BYTES = 2 * 1024 * 1024, MAX_ROWS = 500;
const RECHECK_MS = 800; // after the last edit or removal, the lines are checked again by themselves (import-auto-check)
// warnings (department-block-rules: department_unknown) are shown but never stop the import.
type Check = { invalid: { line: number; reasons: string[] }[]; warnings?: { line: number; reasons: string[] }[] };

async function send(path: string, rows: string[][]) {
  try {
    const res = await fetch(`/api${path}`, { method: 'POST', headers: { 'content-type': 'text/csv' }, body: writeCsv(rows) });
    if (res.status === 401) location.assign(`/sign-in?expired=1&next=${encodeURIComponent(location.pathname)}`);
    return { status: res.status, json: await res.json().catch(() => null) };
  } catch { return { status: 0, json: { code: 'NETWORK' } }; }
}

export type ImportSpec = {
  path: string; // e.g. /v1/employees/import; its /check answers which lines are wrong
  cols: string[]; header: string; // header = the template's first column, lower case
  // The last column is a list (departments, policy-import-department-lists): cells past it belong to it, as an
  // unquoted "Sales, Marketing" splits into two cells. Joined with ", " so the line keeps every name.
  lastIsList?: boolean;
  noun: [string, string]; // one, many
  back: string; backLabel: string;
  template: () => void;
  done: (n: number) => string;
  conflict: string; // 409: someone added a line's entry while this import ran
};

export function CsvImport({ s }: { s: ImportSpec }) {
  const [rows, setRows] = useState<string[][] | null>(null);
  const [bad, setBad] = useState<Map<number, string[]> | null>(null); // by line; null = not checked since the last edit
  const [warn, setWarn] = useState<Map<number, string[]>>(new Map());
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<string | null>(null);
  const L = useList((rows ?? []).map((r, i) => ({ r, i })), () => '', [25, 50, 100]); // i = line - 1, kept across pages
  const n = (k: number) => `${k} ${k === 1 ? s.noun[0] : s.noun[1]}`;
  const tooBig = `This file is too large. Import at most ${MAX_ROWS} ${s.noun[1]} at a time.`;

  const sent = useRef<string[][] | null>(null); // the lines last sent to /check
  const seq = useRef(0); // only the newest check's answer counts

  async function check(next: string[][]) {
    if (next.length > MAX_ROWS) { setRows(null); return setErr(`This file has ${n(next.length)}. Import at most ${MAX_ROWS} at a time; split it into smaller files.`); }
    sent.current = next; const mine = ++seq.current;
    setRows(next); setBad(null); setErr(null);
    if (!next.length) return setErr('The file has no lines to import.');
    setBusy(true);
    const r = await send(`${s.path}/check`, next);
    if (mine !== seq.current) return; // edited meanwhile: a newer check follows
    setBusy(false);
    if (r.status === 200) {
      const d = r.json.data as Check;
      setWarn(new Map((d.warnings ?? []).map((x) => [x.line, x.reasons])));
      return setBad(new Map(d.invalid.map((x) => [x.line, x.reasons])));
    }
    setErr(r.status === 413 ? tooBig : message(r.status, r.json?.code ?? ''));
  }

  async function pick(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0]; e.target.value = '';
    if (!f) return;
    if (f.size > MAX_BYTES) { setRows(null); return setErr(tooBig); }
    const last = s.cols.length - 1;
    check(readCsv(await f.text(), s.header).map((r) => s.cols.map((_, i) => (s.lastIsList && i === last
      ? r.slice(i).map((x) => x.trim()).filter(Boolean).join(', ') : r[i] ?? ''))));
  }

  // An edit or removal changes `rows`: check again once the typing stops.
  useEffect(() => {
    if (!rows?.length || rows === sent.current) return;
    const t = setTimeout(() => check(rows), RECHECK_MS);
    return () => clearTimeout(t);
  }, [rows]); // eslint-disable-line react-hooks/exhaustive-deps -- check is recreated each render; rows alone decides

  const edit = (i: number, c: number, v: string) => { setRows(rows!.map((r, j) => (j === i ? r.map((x, k) => (k === c ? v : x)) : r))); setBad(null); };
  const remove = (i: number) => { setRows(rows!.filter((_, j) => j !== i)); setBad(null); };

  async function run() {
    setBusy(true); setErr(null);
    const r = await send(s.path, rows!);
    setBusy(false);
    if (r.status === 202) return setDone(SENT); // a member's import waits for approval
    if (r.status === 201) return setDone(s.done(r.json.data.created));
    if (r.status === 422 && Array.isArray(r.json?.invalid)) return setBad(new Map((r.json as Check).invalid.map((x) => [x.line, x.reasons])));
    if (r.status === 409) return setErr(s.conflict);
    setErr(r.status === 413 ? tooBig : message(r.status, r.json?.code ?? ''));
  }

  const nBad = bad?.size ?? 0;
  if (done) return (
    <div className="card stack">
      <div className="notice ok" role="status">{done}</div>
      <div className="row"><Link className="btn pri" href={s.back}>{s.backLabel}</Link></div>
    </div>
  );
  return (
    <div className="card stack">
      <div className="row">
        <button type="button" className="btn sm" onClick={s.template}>Download template</button>
        <label className="btn sm" htmlFor="imp-file">{rows ? 'Choose another file…' : 'Choose file…'}</label>
        <input type="file" id="imp-file" accept=".csv,text/csv" onChange={pick} style={{ position: 'absolute', opacity: 0, width: 1, height: 1 }} />
        {rows && rows.length > 0 && (
          <span className="small muted" style={{ marginLeft: 'auto' }} aria-hidden="true">
            {busy || (!bad && !err) ? 'Checking…' : bad ? <span style={{ color: 'var(--ok)' }}>Checked ✓</span> : 'Not checked'}
          </span>
        )}
      </div>
      {rows && rows.length > 0 && (
        <>
          <p className="small" role="status">
            {busy ? 'Checking…' : !bad ? 'Checking your changes…'
              : nBad ? `${nBad} of ${rows.length} ${rows.length === 1 ? 'line has' : 'lines have'} a problem. Fix or remove the red lines, or cancel and fix the file.`
              : `All ${n(rows.length)} ready to import.`}
          </p>
          <div className="tablewrap"><table>
            <thead><tr><th>Line</th>{s.cols.map((c) => <th key={c}>{c}</th>)}<th>Problem</th><th /></tr></thead>
            <tbody>{L.rows.map(({ r, i }) => {
              const why = bad?.get(i + 1), heads = bad ? warn.get(i + 1) : undefined;
              const bg = !bad ? undefined : why ? 'var(--bad-soft)' : heads ? 'var(--warn-soft)' : 'var(--ok-soft)';
              return (
                <tr key={i} style={{ background: bg }}>
                  <td className="num">{i + 1}</td>
                  {r.map((v, c) => <td key={c}><input aria-label={`${s.cols[c]}, line ${i + 1}`} value={v} onChange={(e) => edit(i, c, e.target.value)} /></td>)}
                  <td className="small">{!bad ? '' : why ? why.map((x) => label('importReason', x)).join('. ')
                    : heads ? `OK, but note: ${heads.map((x) => label('importReason', x)).join('. ')}` : 'OK'}</td>
                  <td><button type="button" className="btn sm" onClick={() => remove(i)} aria-label={`Remove line ${i + 1}`}>Remove</button></td>
                </tr>
              );
            })}</tbody>
          </table></div>
          {L.pager}
        </>
      )}
      {err && <div className="err" role="alert">{err}</div>}
      <div className="mf">
        <Link className="btn" href={s.back}>Cancel import</Link>
        <button type="button" className="btn pri" onClick={run} disabled={!rows?.length || !bad || nBad > 0 || busy}>
          {busy ? 'Working…' : `Import ${n(rows?.length ?? 0)}`}
        </button>
      </div>
    </div>
  );
}

/** "Add one, or import a CSV file" switch for an add dialog; `csv` shows the import explanation instead of the form. */
export function AddOrImport({ csv, onPick, one }: { csv: boolean; onPick: (csv: boolean) => void; one: string }) {
  return (
    <div className="seg" role="group" aria-label="How to add" style={{ marginBottom: 12 }}>
      <button type="button" className={csv ? '' : 'on'} aria-pressed={!csv} onClick={() => onPick(false)}>{one}</button>
      <button type="button" className={csv ? 'on' : ''} aria-pressed={csv} onClick={() => onPick(true)}>Import a CSV file</button>
    </div>
  );
}

export function ImportPane({ text, template, href, onClose }: { text: string; template: () => void; href: string; onClose: () => void }) {
  return (
    <div className="stack">
      <p className="small">{text} Every line is checked before anything is added.</p>
      <div><button type="button" className="btn sm" onClick={template}>Download template</button></div>
      <div className="mf">
        <button type="button" className="btn" onClick={onClose}>Cancel</button>
        <Link className="btn pri" href={href}>Choose a CSV file</Link>
      </div>
    </div>
  );
}
