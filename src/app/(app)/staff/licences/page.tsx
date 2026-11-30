'use client';
import { useState } from 'react';
import { isPending } from '@/components/pending';
import { call, message } from '@/lib/client';
import { Loaded, PageHead, useData } from '@/lib/use-data';
import { label } from '@/lib/labels';
import { useList } from '@/components/list';
import { Modal } from '@/components/confirm';
import { StatusPill, seats, useDebounced, type Companies, type Company } from '@/components/staff/common';
import { PlanDialog } from '@/components/staff/plan';

const mask = (last4: string) => `WB-••••-••••-••••-${last4}`;

export default function StaffLicences() {
  const [q, setQ] = useState('');
  const dq = useDebounced(q.trim());
  const s = useData<Companies>(`/v1/staff/companies${dq ? `?q=${encodeURIComponent(dq)}` : ''}`);
  const L = useList(s.data?.items ?? [], () => '');
  const [seatsFor, setSeatsFor] = useState<Company | null>(null);
  const [reissue, setReissue] = useState<{ c: Company; what: What } | null>(null);
  const [note, setNote] = useState<string | null>(null);

  return (
    <>
      <PageHead title="Licences and tokens" sub="One licence key and one uninstall token per company. Seats belong to the company, not the key: a reissued key keeps every seat in use." />
      {note && <div className="notice ok" role="status">{note}</div>}
      <div className="card stack">
        <div className="toolbar">
          <input type="search" className="search" placeholder="Search company or last 4 of key" aria-label="Search company or last 4 of key" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <Loaded s={s}>{(d) => (
          <>
            <div className="tablewrap">
              <table>
                <thead><tr><th>Licence</th><th>Company</th><th>Seats</th><th>Status</th><th><span className="sr-only">Actions</span></th></tr></thead>
                <tbody>
                  {!L.rows.length ? <tr><td colSpan={5} className="muted">{d.items.length || !dq ? 'No licences yet.' : 'No licence matches.'}</td></tr>
                    : L.rows.map((c) => (
                      <tr key={c.id}>
                        <td className="mono" aria-label={`Key ending ${c.key_last4}`}>{mask(c.key_last4)}</td>
                        <td>{c.name}</td>
                        <td className="num">{seats(c)}</td>
                        <td><StatusPill c={c} /></td>
                        <td><div className="row">
                          <button className="btn sm" onClick={() => setSeatsFor(c)}>Plan and seats</button>
                          <button className="btn sm danger" onClick={() => setReissue({ c, what: 'key' })}>Reissue key</button>
                          <button className="btn sm danger" onClick={() => setReissue({ c, what: 'uninstall' })}>Reissue uninstall token</button>
                        </div></td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
            {L.pager}
          </>
        )}</Loaded>
      </div>
      <PlanDialog c={seatsFor} onClose={() => setSeatsFor(null)} onSaved={(c) => { setSeatsFor(null); setNote(`${c.name} is on ${label('plan', c.plan)} with ${seats(c)} seats and ${label('tier', c.screenshot_tier)} screenshots.`); s.reload(); }} />
      <ReissueDialog c={reissue?.c ?? null} what={reissue?.what ?? 'key'} onClose={() => { setReissue(null); s.reload(); }} />
    </>
  );
}

type What = 'key' | 'uninstall';
// Licence key, or the uninstall token (B39). Both: staff only, shown once, emailed to the company's admins.
const WHAT = {
  key: { name: 'licence key', path: 'license/reissue', field: 'key' },
  uninstall: { name: 'uninstall token', path: 'uninstall-token/reissue', field: 'uninstall_token' },
} as const;

/** Confirm, then show the new secret once. It lives only in this component's state (A6). */
function ReissueDialog({ c, what, onClose }: { c: Company | null; what: What; onClose: () => void }) {
  const w = WHAT[what];
  const [secret, setSecret] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const close = () => { setSecret(null); setErr(null); setCopied(false); onClose(); };

  async function go() {
    if (!c) return;
    setBusy(true); setErr(null);
    const r = await call<Record<string, string>>('POST', `/v1/staff/companies/${c.id}/${w.path}`);
    setBusy(false);
    if (isPending(r)) return close(); // approval emails the new secret to the company admins
    if (r.ok) setSecret(r.data[w.field]); else setErr(message(r.status, r.err.code));
  }

  return (
    <Modal title={c ? `Reissue the ${w.name} for ${c.name}` : `Reissue ${w.name}`} open={!!c} onClose={close}>
      {c && (secret ? (
        <div className="stack">
          <p>The new {w.name} was emailed to {c.name}&apos;s Company Admins. It is shown only this once.</p>
          <div className="keybox row between"><span className="mono">{secret}</span>
            <button className="btn sm" onClick={async () => { await navigator.clipboard.writeText(secret); setCopied(true); }}>{copied ? 'Copied' : 'Copy'}</button>
          </div>
          <div className="mf"><button className="btn pri" onClick={close}>Done</button></div>
        </div>
      ) : (
        <div className="stack">
          {what === 'key' ? (<>
            <p>The current key (ending {c.key_last4}) stops working for new installs at once, and installs started with it but not finished are cancelled.</p>
            <p>Enrolled computers keep working, and the {seats(c)} seats in use stay in use on the new key.</p>
          </>) : (<>
            <p>Each company computer accepts only the new token once it next checks in with WorkBeat, usually within minutes. A computer that is off, offline or paused still accepts the old token until then.</p>
            <p>Monitoring, the licence key and seats don&apos;t change. The company&apos;s admins can also see the new token on their Deployment page.</p>
          </>)}
          {err && <div className="err" role="alert">{err}</div>}
          <div className="mf">
            <button className="btn" autoFocus onClick={close}>Cancel</button>
            <button className="btn danger" disabled={busy} onClick={go}>{busy ? 'Reissuing…' : `Reissue ${w.name}`}</button>
          </div>
        </div>
      ))}
    </Modal>
  );
}
