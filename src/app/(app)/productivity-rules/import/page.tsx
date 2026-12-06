'use client';
import { productivityTemplate } from '@/lib/policy-templates';
import { can } from '@/lib/nav';
import { useMe } from '@/lib/me';
import { PageHead } from '@/lib/use-data';
import { CsvImport } from '@/components/import/csv-import';

export default function ImportProductivityRules() {
  const me = useMe();
  if (!can(me, 'policy.edit')) return <div className="card"><p>You don&apos;t have access to this page.</p></div>;
  return (
    <>
      <PageHead title="Import productivity rules" sub="One rule per line. Type is app or website. Count as is productive, neutral or unproductive. Leave department empty for the whole company, or name one or more departments separated by commas, like Sales, Marketing." />
      <CsvImport s={{
        path: '/v1/productivity-rules/import', cols: ['Type', 'App or website', 'Count as', 'Department'], header: 'type', noun: ['rule', 'rules'], lastIsList: true,
        back: '/productivity-rules', backLabel: 'Back to Productivity rules', template: productivityTemplate,
        done: (n) => `${n} ${n === 1 ? 'rule' : 'rules'} added, one for each department. Every report, past ones included, now uses them.`,
        conflict: 'Someone added one of these rules just now. Check again.',
      }} />
    </>
  );
}
