'use client';
import { Pauses } from '@/components/pauses';
import type { TabProps } from './tabs';

export function PausesTab({ employeeId, tz, archived }: TabProps) {
  return <Pauses tz={tz} readOnly={archived} kind={{
    base: `/v1/employees/${employeeId}/pauses`, resource: 'pause', reasons: 'pauseReason',
    title: 'Pause monitoring', intro: 'Take this person out of monitoring for a set time, such as leave.',
    after: 'The seat stays billed.', who: 'their computers', overlap: 'another pause of this person',
    noteHint: 'Seen by admins and their manager.',
  }} />;
}
