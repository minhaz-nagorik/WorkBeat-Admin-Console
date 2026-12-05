'use client';
import { blockTemplate } from '@/lib/policy-templates';
import { can } from '@/lib/nav';
import { useMe } from '@/lib/me';
import { PageHead } from '@/lib/use-data';
import { CsvImport } from '@/components/import/csv-import';

export default function ImportBlockedSites() {
  const me = useMe();
  if (!can(me, 'policy.edit')) return <div className="card"><p>You don&apos;t have access to this page.</p></div>;
  return (
    <>
      <PageHead title="Import blocked websites" sub="One website per line, like facebook.com. Each blocks the whole site and its subdomains. The reason is optional; employees see it. Leave the department empty to block the website for the whole company, or name one department per line." />
      <CsvImport s={{
        path: '/v1/block-rules/import', cols: ['Website', 'Reason', 'Department'], header: 'website', noun: ['website', 'websites'],
        back: '/block-list', backLabel: 'Back to Block list', template: blockTemplate,
        done: (n) => `${n} ${n === 1 ? 'website' : 'websites'} blocked. Online computers update within seconds.`,
        conflict: 'Someone blocked one of these websites just now. Check again.',
      }} />
    </>
  );
}
