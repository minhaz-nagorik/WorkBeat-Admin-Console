'use client';
import { privateTemplate } from '@/lib/policy-templates';
import { can } from '@/lib/nav';
import { useMe } from '@/lib/me';
import { PageHead } from '@/lib/use-data';
import { CsvImport } from '@/components/import/csv-import';

export default function ImportPrivateSites() {
  const me = useMe();
  if (!can(me, 'policy.edit')) return <div className="card"><p>You don&apos;t have access to this page.</p></div>;
  return (
    <>
      <PageHead title="Import private sites" sub="One website per line, like citybank.com. WorkBeat never records visits to them, and screenshots pause while they are open." />
      <CsvImport s={{
        path: '/v1/sensitive-domains/import', cols: ['Website'], header: 'website', noun: ['site', 'sites'],
        back: '/block-list', backLabel: 'Back to Block list', template: privateTemplate,
        done: (n) => `${n} private ${n === 1 ? 'site' : 'sites'} added. Online computers update within seconds.`,
        conflict: 'Someone added one of these sites just now. Check again.',
      }} />
    </>
  );
}
