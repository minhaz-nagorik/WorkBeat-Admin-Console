'use client';
import { useState } from 'react';
import Link from 'next/link';
import { call, message } from '@/lib/client';
import { Loaded, PageHead, useData } from '@/lib/use-data';
import { markStep, RolloutCard, SetupChecklist } from '@/components/deploy';
import { Install, StepHead } from '@/components/downloads';

type License = { key_masked: string; plan: string; seat_limit: number | null; seats_used: number; key_reset_at: string | null };


export default function Deployment() {
  const lic = useData<License>('/v1/license');
  return (
    <>
      <PageHead title="Deployment" sub="Put WorkBeat on your company computers in three steps." />
      <SetupChecklist />
      <div className="card stack" id="key">
        <StepHead n={1} title="Get your licence key" sub="WorkBeat Setup asks for it so it knows the computer belongs to your company. It is the only key you need." />
        <Loaded s={lic}>{(l) => (
          <div className="grid g2">
            <Secret title="Licence key" masked={l.key_masked} path="/v1/license/reveal" pick={(d) => (d as { key: string }).key}
              onUse={() => markStep('copy_license_key').catch(() => {})}
              intro="Your company’s key. It works on any computer while a seat is free."
              outro="It is the only install credential. Keep it private: if it leaks, only WorkBeat support can replace it. Computers already installed keep working." />
            <div className="keybox stack">
              <div className="row between"><h3>Seats</h3><span className="pill">{l.seats_used} of {l.seat_limit ?? 'unlimited'} used</span></div>
              <p className="small">Each installed computer uses one seat. When all seats are used, the key installs nothing more until one is free.</p>
              {l.seat_limit !== null && l.seats_used >= l.seat_limit && (
                <div className="notice warn" role="status">All seats are used. No more computers can be installed until a seat is freed.</div>
              )}
              <p className="small muted">Releasing a computer on the <Link href="/devices">Devices</Link> page frees its seat at once and leaves WorkBeat on it, switched off. The WorkBeat Uninstaller removes WorkBeat and frees the seat too. If WorkBeat was deleted another way, release the computer.</p>
            </div>
          </div>
        )}</Loaded>
      </div>
      <Install />
      <Uninstall />
      <RolloutCard head={<StepHead n={3} title="Check your computers" sub="Click a row to see those computers." />} />
    </>
  );
}

/** Masked secret with Show, Hide and Copy. The value lives in this component's memory only (A6). */
function Secret({ title, masked, path, pick, intro, outro, onUse }: {
  title: string; masked: string; path: string; pick: (d: unknown) => string; intro: string; outro: string; onUse?: () => void;
}) {
  const [value, setValue] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  async function fetchIt() {
    const r = await call<unknown>('POST', path);
    if (!r.ok) { setNote(message(r.status, r.err.code)); return null; }
    onUse?.();
    return pick(r.data);
  }
  async function show() { const v = await fetchIt(); if (v) { setValue(v); setNote(null); } }
  async function copy() {
    const v = value ?? await fetchIt();
    if (!v) return;
    try { await navigator.clipboard.writeText(v); setNote('Copied.'); } catch { setNote("Couldn't copy. Show it and copy it by hand."); }
  }
  return (
    <div className="keybox stack">
      <h3>{title}</h3>
      <p className="small">{intro}</p>
      <div className="secret" aria-label={value ? title : `${title}, hidden`}>{value ?? masked}</div>
      <div className="row">
        <button className="btn sm" onClick={() => (value ? setValue(null) : show())}>{value ? 'Hide' : 'Show'}</button>
        <button className="btn sm" onClick={copy}>Copy</button>
        {note && <span className="small muted" role="status">{note}</span>}
      </div>
      <p className="small muted">{outro}</p>
    </div>
  );
}

function Uninstall() {
  return (
    <div className="card stack">
      <div><h2>Uninstall</h2><p className="small muted">Removing WorkBeat needs administrator rights on the computer and your company’s uninstall token. It frees the computer’s seat.</p></div>
      <Secret title="Uninstall token" masked="wbu_••••••••••••" path="/v1/license/uninstall-token/reveal" pick={(d) => (d as { uninstall_token: string }).uninstall_token}
        intro="The uninstaller asks for it. It is the same for every computer in your company."
        outro="Keep it private. Anyone with it and administrator rights can remove WorkBeat." />
      <div className="stack"><h3>Windows</h3><p className="small">From a command prompt opened as administrator:</p>
        <div className="code">msiexec /x {'{ProductCode}'} UNINSTALL_TOKEN=&lt;token&gt; /qn /norestart</div>
        <p className="small muted">Mac: the uninstall command is not published yet.</p></div>
    </div>
  );
}
