'use client';
import { privateTemplate } from '@/lib/policy-templates';
import { can } from '@/lib/nav';
import { useMe } from '@/lib/me';
import { PageHead } from '@/lib/use-data';
import { CsvImport } from '@/components/import/csv-import';

export default function ImportWorkBeatPrivateSites() {
  const me = useMe();
  if (!can(me, 'staff')) return <div className="card"><p>You don&apos;t have access to this page.</p></div>;
  return (
    <>
      <PageHead title="Import WorkBeat private sites" sub="One website per line, like citybank.com. WorkBeat never records visits to them at any company, and companies can't remove them." />
      <CsvImport s={{
        path: '/v1/staff/sensitive-domains/import', cols: ['Website'], header: 'website', noun: ['site', 'sites'],
        back: '/staff/private-sites', backLabel: 'Back to WorkBeat private sites', template: privateTemplate,
        done: (n) => `${n} WorkBeat private ${n === 1 ? 'site' : 'sites'} added. Every company's computers update within 30 minutes.`,
        conflict: 'Someone added one of these sites just now. Check again.',
      }} />
    </>
  );
}
