'use client';
// Pause monitoring on every company computer at once (B38): a holiday, an event, an office closure.
// Anyone who can edit employees schedules it; a member's change waits for a Company Admin.
import { useRouter } from 'next/navigation';
import { Pauses, type PauseKind } from './pauses';

export const COMPANY_PAUSE: PauseKind = {
  base: '/v1/company/pauses', resource: 'company_pause', reasons: 'companyPauseReason',
  title: 'Pause monitoring for everyone', intro: 'Pause every company computer at once, such as for a public holiday or an office closure.',
  before: 'This covers every employee and computer in the company, including anyone added while it runs.',
  after: 'Seats stay billed.', who: 'every company computer', overlap: 'another company-wide pause',
  noteHint: 'Seen by everyone who can view employees.',
};

export function CompanyPauses({ tz }: { tz: string }) {
  const router = useRouter();
  return <Pauses kind={COMPANY_PAUSE} tz={tz} onChanged={() => router.refresh()} />; // refresh: the banner reads the shell's status
}
