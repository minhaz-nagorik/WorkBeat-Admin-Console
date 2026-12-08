'use client';
import { useState } from 'react';
import { today } from '@/components/reports/kit';
import { KindFilter, StateFilter, UsbTable, useUsb, type UsbState } from '@/components/usb';
import type { TabProps } from './tabs';

/** One employee's USB connections, newest first (control-usb-devices). */
export function UsbTab({ employeeId, tz }: TabProps) {
  const [kinds, setKinds] = useState<'all' | 'storage'>('all');
  const [state, setState] = useState<UsbState>('all');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const feed = useUsb({ employee_id: employeeId, kinds, state: state === 'all' ? undefined : state, from, to }, tz);
  const t = today(tz);
  return (
    <div className="card stack">
      <div><h2>USB devices</h2>
        <p className="small muted">Every USB device and removable storage connected to this person’s computers, newest first. The device name opens everywhere that device was used.</p></div>
      <div className="toolbar">
        <KindFilter value={kinds} onChange={setKinds} />
        <StateFilter value={state} onChange={setState} />
        <label className="row" style={{ gap: 6 }}><span className="small muted">Connected from</span>
          <input type="date" value={from} max={to || t} onChange={(e) => setFrom(e.target.value)} /></label>
        <label className="row" style={{ gap: 6 }}><span className="small muted">to</span>
          <input type="date" aria-label="Connected up to" value={to} min={from || undefined} max={t} onChange={(e) => setTo(e.target.value)} /></label>
      </div>
      <UsbTable feed={feed} tz={tz} employee={false}
        empty={kinds === 'all' && state === 'all' && !from && !to ? 'No USB device has been connected to this person’s computers.' : 'No USB connections match.'} />
    </div>
  );
}
