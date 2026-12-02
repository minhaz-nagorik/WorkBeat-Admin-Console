'use client';
import { useEffect, useState } from 'react';
import { isPending, PendingList } from '@/components/pending';
import { call, message } from '@/lib/client';
import { label } from '@/lib/labels';
import { Loaded, PageHead, useData } from '@/lib/use-data';
import { dateOnly } from '@/lib/time';
import { useList } from '@/components/list';
import { Modal } from '@/components/confirm';
import { Field } from '@/components/form';
import { check, current, state, type Release } from './logic';

const PILL = { Current: 'p-ok', Replaced: '' } as const;

export default function StaffReleases() {
  const s = useData<Release[]>('/v1/staff/agent-releases');
  const all = s.data ?? [];
  const [os, setOs] = useState(''); // '' = both platforms
  const [st, setSt] = useState(''); // '' = every state
  const shown = all.filter((r) => (!os || r.platform === os) && (!st || state(r, all) === st)); // state is against every release
  const L = useList(shown, (r) => [label('product', r.product), label('os', r.platform), r.version, state(r, all)].join(' '));
  const [publishing, setPublishing] = useState(false);
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);

  return (
    <>
      <PageHead title="Agent releases" sub="One agent for Mac and one for Windows. Publishing a version makes it required: every older computer of that platform updates itself to it."
        right={<button className="btn pri" onClick={() => setPublishing(true)}>Publish release</button>} />
      {note && <div className={`notice ${note.ok ? 'ok' : 'warn'}`} role="status">{note.text}</div>}
      <PendingList staff resource="agent_release" onChange={s.reload} />
      <Loaded s={s}>{(rs) => (
        <>
          <div className="card stack">
            <div className="toolbar">
              {L.search('Search releases')}
              <select aria-label="Platform" value={os} onChange={(e) => setOs(e.target.value)}>
                <option value="">All platforms</option>
                {(['macos', 'windows'] as const).map((p) => <option key={p} value={p}>{label('os', p)}</option>)}
              </select>
              <select aria-label="State" value={st} onChange={(e) => setSt(e.target.value)}>
                <option value="">All states</option>
                <option value="Current">Current</option>
                <option value="Replaced">Replaced</option>
              </select>
            </div>
            <div className="tablewrap">
              <table>
                <thead><tr><th>Product</th><th>Platform</th><th>Version</th><th>Released (UTC)</th><th>State</th></tr></thead>
                <tbody>
                  {!L.rows.length ? <tr><td colSpan={5} className="muted">{rs.length ? 'No release matches.' : 'No releases yet.'}</td></tr>
                    : L.rows.map((r) => {
                      const now = state(r, rs);
                      return (
                        <tr key={r.id}>
                          <td>{label('product', r.product)}</td>
                          <td>{label('os', r.platform)}</td>
                          <td className="mono">{r.version}</td>
                          <td>{dateOnly(r.released_at, 'UTC')}</td>
                          <td><span className={`pill ${PILL[now]}`}>{now}</span></td>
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
      <PublishDialog open={publishing} releases={all} onClose={() => setPublishing(false)}
        onDone={(text) => { setPublishing(false); setNote({ ok: true, text }); s.reload(); }} />
    </>
  );
}

function PublishDialog({ open, releases, onClose, onDone }: {
  open: boolean; releases: Release[]; onClose: () => void; onDone: (text: string) => void;
}) {
  const blank = { platform: 'macos' as Release['platform'], version: '', release_notes: '' };
  const [f, setF] = useState(blank);
  const [err, setErr] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  useEffect(() => { if (open) { setF(blank); setErr({}); } }, [open]); // eslint-disable-line react-hooks/exhaustive-deps
  const os = label('os', f.platform);
  const v = f.version.trim();
  const now = current(releases, f.platform);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const fe = check(f, now);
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
    if (r.status === 409) return setErr({ version: `Use a version above the current ${os} release. Another release may have been published meanwhile: reload to see it.` });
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
            hint={now ? `Current ${os} release: ${now}. Use a higher version.` : 'The build a developer uploaded.'} onChange={(e) => setF({ ...f, version: e.target.value })} />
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
