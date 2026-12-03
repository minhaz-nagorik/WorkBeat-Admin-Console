'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { call, usePoll } from '@/lib/client';
import { dateOnly, startOfToday, when } from '@/lib/time';
import { label } from '@/lib/labels';
import type { Change, Me, StatusInfo } from '@/lib/types';
import { can, type navFor } from '@/lib/nav';
import { Logo, Icon } from './icons';
import { CHANGED } from './pending';
import { Confirm } from './confirm';
import { MeProvider } from '@/lib/me';

export function Shell({ me, nav, status, children }: {
  me: Me; nav: ReturnType<typeof navFor>; status: StatusInfo | null; children: React.ReactNode;
}) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [alerts, setAlerts] = useState(0);
  const [approvals, setApprovals] = useState(0); // pending changes a Company Admin may decide (not their own)
  const [sent, setSent] = useState<Change | null>(null); // staff: the last write that went for approval
  const [dark, setDark] = useState<boolean | null>(null); // known only in the browser
  useEffect(() => setDark(isDark()), []);
  const tz = me.company?.timezone ?? 'UTC';
  const seesAlerts = me.role !== 'super_admin' && !me.must_change_password;

  usePoll(() => {
    if (!seesAlerts) return;
    call<{ counts: Record<string, number> }>('GET', `/v1/alerts?state=open&from=${encodeURIComponent(startOfToday(tz))}`)
      .then((r) => { if (r.ok) setAlerts(Object.values(r.data.counts).reduce((a, b) => a + b, 0)); });
    if (me.role === 'company_admin') call<Change[]>('GET', '/v1/changes?status=pending').then((r) => { if (r.ok) setApprovals(r.data.filter((c) => c.requested_by.id !== me.id).length); });
  });
  usePoll(() => {
    if (me.role === 'super_admin' && !me.must_change_password)
      call<Change[]>('GET', '/v1/staff/changes?status=pending').then((r) => { if (r.ok) setApprovals(r.data.filter((c) => c.requested_by.id !== me.id).length); });
  });
  // Staff maker-checker: any staff write may answer 202; the page closes its dialog and this says where it went.
  useEffect(() => {
    if (me.role !== 'super_admin') return;
    const on = (e: Event) => { const c = (e as CustomEvent<Change | undefined>).detail; if (c) setSent(c); };
    window.addEventListener(CHANGED, on);
    return () => window.removeEventListener(CHANGED, on);
  }, [me.role]);
  useEffect(() => setSent(null), [path]);

  const [leaving, setLeaving] = useState(false);
  async function signOut() {
    await call('POST', '/v1/auth/logout');
    location.replace('/sign-in');
  }

  return (
    <div className={`shell ${open ? 'open' : ''}`}>
      <aside className="rail" id="rail" aria-label="Main navigation">
        <div className="brand">
          <Logo />
          <div><b>WorkBeat</b><span>{me.company ? me.company.name : 'Internal console'}</span></div>
        </div>
        {nav.map((g) => (
          <nav className="navgroup" key={g.group} aria-label={g.group}>
            <div className="label">{g.group}</div>
            {g.items.map((i) => {
              const on = path === i.href || path.startsWith(i.href + '/');
              return (
                <Link key={i.href} href={i.href} className={`nav ${on ? 'on' : ''}`} aria-current={on ? 'page' : undefined} onClick={() => setOpen(false)}>
                  <Icon name={i.icon} />{i.label}
                  {(i.href === '/approvals' || i.href === '/staff/approvals') && approvals > 0 && <span className="cnt" title="Changes waiting for your approval" aria-label={`${approvals} changes waiting for approval`}>{approvals}</span>}
                  {i.href === '/alerts' && alerts > 0 && <span className="cnt" title="Open alerts today" aria-label={`${alerts} open alerts today`}>{alerts}</span>}
                </Link>
              );
            })}
          </nav>
        ))}
        <div className="usermenu small">
          <div className="muted">Signed in as <b style={{ color: 'var(--fg)' }}>{me.name}</b><br />{me.email}</div>
          <div className="row" style={{ gap: 12 }}>
            <Link href="/account" onClick={() => setOpen(false)}>Change password</Link>
            {!leaving && <button className="linkbtn" onClick={() => setLeaving(true)}>Sign out</button>}
          </div>
          {leaving && <Confirm question="Sign out of WorkBeat?" action="Sign out" onConfirm={signOut} onCancel={() => setLeaving(false)} />}
        </div>
      </aside>
      <div className="scrim" onClick={() => setOpen(false)} />
      <div className="main">
        <header className="topbar">
          <button className="iconbtn menubtn" aria-label="Open menu" aria-expanded={open} aria-controls="rail" onClick={() => setOpen(true)}>☰ Menu</button>
          <div className="spacer" />
          {dark !== null && (
            <button className="iconbtn" onClick={() => setDark(toggleTheme())}>{dark ? '☀ Light' : '☾ Dark'}</button>
          )}
        </header>
        <main className="content">
          {status && <Banner s={status} tz={tz} />}
          {status?.company_pause && <PauseBanner p={status.company_pause} tz={tz} me={me} />}
          {sent && (
            <div className="notice ok row between" role="status">
              <span>Sent for approval: {sent.summary}. Nothing changes until another staff member approves it. <Link href="/staff/approvals">See Approvals</Link></span>
              <button className="btn sm" onClick={() => setSent(null)}>Dismiss</button>
            </div>
          )}
          <MeProvider value={me}>{children}</MeProvider>
        </main>
      </div>
    </div>
  );
}

function Banner({ s, tz }: { s: StatusInfo; tz: string }) {
  if (s.status === 'suspended') return (
    <div className="notice warn" role="status">
      <span><b>Company computers have stopped collecting activity.</b>{' '}
        {s.suspended_reason === 'payment_failed'
          ? 'Payment failed. Contact WorkBeat to update the card.'
          : 'Contact WorkBeat.'}</span>
    </div>
  );
  if (s.status === 'expired') return (
    <div className="notice warn" role="status">
      <span><b>Your subscription has ended.</b>{s.blocking_ends_at && <> Website blocking on company computers ends on {dateOnly(s.blocking_ends_at, tz)}.</>}</span>
    </div>
  );
  if (s.status === 'trial' && s.trial_ends_at) {
    const days = Math.max(0, Math.ceil((new Date(s.trial_ends_at).getTime() - Date.now()) / 864e5));
    return <div className="notice info" role="status"><span><b>Trial:</b> {days === 1 ? '1 day' : `${days} days`} left.</span></div>;
  }
  return null;
}

// A company-wide pause, in force or coming (B38). It names where to change it for those who can.
function PauseBanner({ p, tz, me }: { p: NonNullable<StatusInfo['company_pause']>; tz: string; me: Me }) {
  const href = me.role === 'company_admin' ? '/company-settings#company-pause' : can(me, 'employees.edit') ? '/employees?company_pause=1' : null;
  return (
    <div className={`notice ${p.status === 'active' ? 'warn' : 'info'}`} role="status">
      <span>
        <b>{p.status === 'active' ? 'Monitoring is paused for everyone' : 'Monitoring will pause for everyone'}</b>{' '}
        ({label('companyPauseReason', p.reason)}){p.status === 'active' ? <> until {when(p.ends_at, tz)}.</> : <>: {when(p.starts_at, tz)} to {when(p.ends_at, tz)}.</>}
        {href && <> <Link href={href}>Change or end it</Link></>}
      </span>
    </div>
  );
}

// Light or dark; with no choice saved the OS setting applies (CSS prefers-color-scheme).
function isDark() {
  const t = document.documentElement.dataset.theme;
  return t ? t === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
}

/** Switch theme and return whether it is now dark. */
function toggleTheme() {
  const next = isDark() ? 'light' : 'dark';
  document.documentElement.dataset.theme = next;
  try { localStorage.setItem('wb-theme', next); } catch { /* storage blocked: choice lasts this page only */ }
  return next === 'dark';
}
