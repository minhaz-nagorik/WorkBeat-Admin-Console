// Run: pnpm test.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  connectedNote, employeeLoosens, fromChoice, removedNote, storageLoosened, toChoice, usbId, usbKeyFromPath, usbKeyHasSerial,
  usbKeyPath, usbLength, usbQuery, usbSeconds,
} from './usb.ts';
import { startOfDay } from './time.ts';
import { allowed, can } from './nav.ts';
import { label } from './labels.ts';
import type { Perm } from './types.ts';

const closed = { connected_at: '2026-12-08T08:00:00.000Z', connected_exact: true, removed_at: '2026-12-08T08:42:10.000Z', removed_exact: true, duration_seconds: 2530 };
const now = Date.parse('2026-12-08T09:00:00.000Z');

test('length: the API duration when removed, counted from connected_at while connected', () => {
  assert.equal(usbSeconds(closed, now), 2530);
  assert.equal(usbLength(closed, now), '42m');
  const open = { ...closed, removed_at: null, removed_exact: null, duration_seconds: null };
  assert.equal(usbSeconds(open, now), 3600);
  assert.equal(usbLength(open, now), '1h 00m');
  assert.equal(usbLength({ ...open, connected_at: '2026-12-08T08:59:30.000Z' }, now), 'Less than 1m');
  assert.equal(usbSeconds({ ...open, connected_at: '2026-12-08T09:05:00.000Z' }, now), 0); // a clock ahead never goes negative
});

test('an estimated end says so in plain words and the length reads as about', () => {
  assert.equal(connectedNote(closed), null);
  assert.equal(removedNote(closed), null);
  const late = { ...closed, connected_exact: false };
  assert.equal(connectedNote(late), 'Already connected when WorkBeat started');
  assert.equal(usbLength(late, now), 'About 42m');
  const lost = { ...closed, removed_exact: false };
  assert.match(removedNote(lost)!, /^Not seen being removed/);
  assert.equal(usbLength(lost, now), 'About 42m');
  assert.equal(removedNote({ ...closed, removed_at: null, removed_exact: null }), null); // still connected: nothing to estimate
});

test('usb_key survives the address, whatever the serial holds', () => {
  for (const key of ['0781:5581:4C530001230101117392', '05ac:12a8:', '0781:5581:a/b%2F c', 'other::Thunderbolt Disk']) {
    const path = usbKeyPath(key);
    assert.equal(path.split('/').length, 4, path);
    assert.equal(usbKeyFromPath(path), key);
  }
  assert.equal(usbKeyFromPath('/devices/usb'), null);
  assert.equal(usbKeyFromPath('/devices/usb/%E0%A4%A'), null); // broken escape
  assert.ok(usbKeyHasSerial('0781:5581:4C53'));
  assert.ok(!usbKeyHasSerial('05ac:12a8:'));
  assert.ok(!usbKeyHasSerial('other::Thunderbolt Disk'));
  assert.equal(usbId(1921), '0781');
  assert.equal(usbId(null), null);
});

test('filter query: storage and phones repeat kind; dates are company days', () => {
  assert.equal(usbQuery({ employee_id: 'e1', kinds: 'all' }, 'UTC'), 'employee_id=e1');
  assert.equal(usbQuery({ state: 'open', kinds: 'storage', q: '  sandisk ' }, 'UTC', { page: 3, size: 25 }), 'state=open&kind=storage&kind=phone&q=sandisk&limit=25&offset=50');
  const p = new URLSearchParams(usbQuery({ from: '2026-12-01', to: '2026-12-08' }, 'Asia/Dhaka'));
  assert.equal(p.get('from'), '2026-11-30T18:00:00.000Z');
  assert.equal(p.get('to'), '2026-12-08T17:59:59.999Z');
  assert.equal(startOfDay('2026-12-08', 'Pacific/Kiritimati'), '2026-12-07T10:00:00.000Z'); // UTC+14
  assert.equal(startOfDay('2026-12-08', 'America/Los_Angeles'), '2026-12-08T08:00:00.000Z');
});

test('blocking: what a save would stop blocking is confirmed first', () => {
  const old = { company: true, departments: [{ department: 'Design', block: false }, { department: 'Sales', block: true }] };
  assert.deepEqual(storageLoosened(old, old), { company: false, departments: [] });
  assert.deepEqual(storageLoosened(old, { ...old, company: false }), { company: true, departments: [] });
  assert.deepEqual(storageLoosened(old, { company: true, departments: [{ department: ' sales ', block: false }] }), { company: false, departments: ['Sales'] });
  assert.deepEqual(storageLoosened({ company: false, departments: [] }, { company: true, departments: [] }), { company: false, departments: [] });
  // employee: follow / block / allow
  assert.deepEqual([toChoice(null), toChoice(true), toChoice(false)], ['follow', 'block', 'allow']);
  assert.deepEqual([fromChoice('follow'), fromChoice('block'), fromChoice('allow')], [null, true, false]);
  assert.ok(employeeLoosens(null, true, false));
  assert.ok(employeeLoosens(true, true, null));
  assert.ok(!employeeLoosens(null, false, false)); // already allowed
  assert.ok(!employeeLoosens(false, false, true));
  assert.equal(label('usbKind', 'audio_video'), 'Audio or video');
  assert.equal(label('usbKind', 'new_kind'), 'Other');
});

test('roles: USB pages follow Devices; blocking edits need policy.edit', () => {
  const admin = { role: 'company_admin' as const }, staff = { role: 'super_admin' as const };
  const mgr = { role: 'member' as const, permissions: ['reports', 'employees.view', 'policy.view'] as Perm[] };
  const it = { role: 'member' as const, permissions: ['employees.view', 'devices.view', 'policy.view', 'policy.edit'] as Perm[] };
  for (const p of ['/devices/usb', usbKeyPath('0781:5581:X')]) {
    assert.ok(allowed(admin, p) && allowed(it, p), p);
    assert.ok(!allowed(mgr, p) && !allowed(staff, p), p);
  }
  assert.ok(can(it, 'devices.view') && !can(mgr, 'devices.view')); // the employee USB tab
  assert.ok(can(it, 'policy.edit') && !can(mgr, 'policy.edit') && can(mgr, 'policy.view') && !can(staff, 'policy.view'));
});
