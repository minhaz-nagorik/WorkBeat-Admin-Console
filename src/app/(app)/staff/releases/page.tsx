'use client';
import { useEffect, useState } from 'react';
import { isPending } from '@/components/pending';
import { call, message } from '@/lib/client';
import { label } from '@/lib/labels';
import { Loaded, PageHead, useData } from '@/lib/use-data';
import { dateOnly } from '@/lib/time';
import { useList } from '@/components/list';
import { ConfirmButton, Modal } from '@/components/confirm';
import { Field } from '@/components/form';
import { check, minimum, state, type Release } from './logic';

const PILL = { Current: 'p-ok', Supported: '', Withdrawn: 'p-bad' } as const;
const name = (r: Release) => `${label('product', r.product)} ${label('os', r.platform)} ${r.version}`;

export default function StaffReleases() {
  const s = useData<Release[]>('/v1/staff/agent-releases');
  const all = s.data ?? [];
  const L = useList(all, (r) => [label('product', r.product), label('os', r.platform), label('arch', r.arch), r.version, state(r, all)].join(' '));
  const [publishing, setPublishing] = useState(false);
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);

  async function withdraw(r: Release) {
    const res = await call<Release>('POST', `/v1/staff/agent-releases/${r.id}/withdraw`);
    if (isPending(res)) return s.reload();
    setNote(res.ok ? { ok: true, text: `${name(r)} was withdrawn.` } : { ok: false, text: message(res.status, res.err.code) });
    s.reload();
  }

  return (
    <>
      <PageHead title="Agent releases" sub="Publishing a version makes it required: every older computer of that platform updates itself to it."
        right={<button className="btn pri" onClick={() => setPublishing(true)}>Publish release</button>} />
      {note && <div className={`notice ${note.ok ? 'ok' : 'warn'}`} role="status">{note.text}</div>}
      <Loaded s={s}>{(rs) => (
        <>
          <div className="card stack">
            <h2>Required version</h2>
            <div className="grid g2">
              {(['macos', 'windows'] as const).map((p) => (
                <div key={p} className="stat"><span className="label">{label('os', p)}</span><span className="v mono">{minimum(rs, p) ?? 'None yet'}</span></div>
              ))}
            </div>
            <p className="small muted">The newest live agent release of each platform. Computers below it are flagged outdated and update themselves.</p>
          </div>
          <div className="card stack">
            <div className="toolbar">{L.search('Search releases')}</div>
            <div className="tablewrap">
              <table>
                <thead><tr><th>Product</th><th>Platform</th><th>Version</th><th>Minimum</th><th>Released (UTC)</th><th>State</th><th><span className="sr-only">Actions</span></th></tr></thead>
                <tbody>
                  {!L.rows.length ? <tr><td colSpan={7} className="muted">{rs.length ? 'No release matches.' : 'No releases yet.'}</td></tr>
                    : L.rows.map((r) => {
                      const st = state(r, rs);
                      return (
                        <tr key={r.id}>
                          <td>{label('product', r.product)}</td>
                          <td>{label('os', r.platform)} <span className="small muted">{label('arch', r.arch)}</span></td>
                          <td className="mono">{r.version}</td>
                          <td className="mono">{r.min_supported}</td>
                          <td>{dateOnly(r.released_at, 'UTC')}</td>
                          <td><span className={`pill ${PILL[st]}`}>{st}</span></td>
                          <td>{st !== 'Withdrawn' && (
                            <ConfirmButton label="Withdraw" onConfirm={() => withdraw(r)}
                              question={`Withdraw ${name(r)}? It will no longer be offered for download or update. Computers already on ${r.version} stay on it.`} />
                          )}</td>
                        </tr>
                      );
                    })}
                </tbody>
              </table>
            </div>
            {L.pager}
          </div>
        </>
      )}</Loaded>
      <PublishDialog open={publishing} onClose={() => setPublishing(false)}
        onDone={(text) => { setPublishing(false); setNote({ ok: true, text }); s.reload(); }} />
    </>
  );
}

function PublishDialog({ open, onClose, onDone }: { open: boolean; onClose: () => void; onDone: (text: string) => void }) {
  const blank = { platform: 'macos' as Release['platform'], version: '', release_notes: '' };
  const [f, setF] = useState(blank);
  const [err, setErr] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  useEffect(() => { if (open) { setF(blank); setErr({}); } }, [open]); // eslint-disable-line react-hooks/exhaustive-deps
  const os = label('os', f.platform);
  const v = f.version.trim();

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const fe = check(f);
    setErr(fe);
    if (Object.keys(fe).length) return;
    setBusy(true);
    // The API finds the build developers uploaded to R2 and hashes it (B40); nothing is uploaded here.
    const r = await call<Release[]>('POST', '/v1/staff/agent-releases', {
      platform: f.platform, version: v, ...(f.release_notes.trim() && { release_notes: f.release_notes.trim() }),
    });
    setBusy(false);
    if (isPending(r)) return onClose();
    if (r.ok) return onDone(`${os} ${v} is published. Older ${os} computers will update to it.`);
    if (r.status === 409) return setErr({ form: 'This version is already published for that platform.' });
    if (r.status === 422 && r.err.fields?.includes('version')) {
      return setErr({ version: `No ${os} ${v} build is uploaded yet. A developer uploads it with pnpm upload-agent.` });
    }
    setErr({ form: message(r.status, r.err.code) });
  }

  return (
    <Modal title="Publish release" open={open} onClose={onClose}>
      <form method="post" className="stack" onSubmit={submit} noValidate>
        <div className="grid g2">
          <div className="field"><label htmlFor="rl-platform">Platform</label>
            <select id="rl-platform" value={f.platform} aria-invalid={!!err.platform}
              onChange={(e) => setF({ ...f, platform: e.target.value as Release['platform'] })}>
              <option value="macos">macOS</option><option value="windows">Windows</option>
            </select>
            {err.platform && <span className="err" role="alert">{err.platform}</span>}
          </div>
          <Field id="rl-version" label="Version" placeholder="1.4.0" required value={f.version} error={err.version}
            hint="The build a developer uploaded." onChange={(e) => setF({ ...f, version: e.target.value })} />
        </div>
        <div className="field"><label htmlFor="rl-notes">Release notes (optional)</label>
          <textarea id="rl-notes" rows={3} value={f.release_notes} onChange={(e) => setF({ ...f, release_notes: e.target.value })} /></div>
        <p className="notice warn">Every {os} computer on an older version will update itself to {v || 'this version'}. This goes to all companies.</p>
        {err.form && <div className="err" role="alert">{err.form}</div>}
        <div className="mf">
          <button type="button" className="btn" onClick={onClose}>Cancel</button>
          <button className="btn pri" disabled={busy}>{busy ? 'Publishing…' : 'Publish'}</button>
        </div>
      </form>
    </Modal>
  );
}
