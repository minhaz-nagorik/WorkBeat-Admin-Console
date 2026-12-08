'use client';
import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useMe } from '@/lib/me';
import { PageHead } from '@/lib/use-data';
import { KindFilter, UsbTable, useUsb } from '@/components/usb';

export default function UsbPage() {
  return <Suspense><Usb /></Suspense>;
}

function Usb() {
  const me = useMe();
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();
  const history = sp.get('view') === 'history';
  const kinds = sp.get('type') === 'storage' ? 'storage' : 'all';
  const [qInput, setQInput] = useState('');
  const [q, setQ] = useState('');
  useEffect(() => { const t = setTimeout(() => setQ(qInput), 300); return () => clearTimeout(t); }, [qInput]);
  // History is every connection, those still connected too.
  const feed = useUsb({ state: history ? undefined : 'open', kinds, q }, me.tz);

  function set(k: 'view' | 'type', v: string) {
    const p = new URLSearchParams(sp);
    if (v) p.set(k, v); else p.delete(k);
    router.replace(`${pathname}${p.size ? `?${p}` : ''}`);
  }

  return (
    <>
      <p className="small"><Link href="/devices">← Devices</Link></p>
      <PageHead title="USB devices" sub="USB devices and removable storage connected to company computers: what is connected now, and every connection before. WorkBeat reports them; blocking removable storage is set on the Block list page." />
      <div className="card stack">
        <div className="toolbar">
          <input type="search" className="search" placeholder="Search device, serial, computer or employee" aria-label="Search device, serial, computer or employee"
            maxLength={100} value={qInput} onChange={(e) => setQInput(e.target.value)} />
          <div className="seg" role="group" aria-label="Which connections">
            <button className={history ? '' : 'on'} aria-pressed={!history} onClick={() => set('view', '')}>Connected now</button>
            <button className={history ? 'on' : ''} aria-pressed={history} onClick={() => set('view', 'history')}>History</button>
          </div>
          <KindFilter value={kinds} onChange={(v) => set('type', v === 'storage' ? v : '')} />
        </div>
        <UsbTable feed={feed} tz={me.tz}
          empty={q || kinds !== 'all' ? 'No USB connections match.' : history ? 'No USB device has been connected yet.' : 'No USB device is connected right now.'} />
      </div>
    </>
  );
}
