'use client';
import { downloadTemplate } from '@/lib/employee-template';
import { can } from '@/lib/nav';
import { useMe } from '@/lib/me';
import { PageHead } from '@/lib/use-data';
import { CsvImport } from '@/components/import/csv-import';

export default function ImportEmployees() {
  const me = useMe();
  if (!can(me, 'employees.edit')) return <div className="card"><p>You don&apos;t have access to this page.</p></div>;
  return (
    <>
      <PageHead title="Import employees" sub="Download the template, fill in one person per line, then choose the file. Name and email are required." />
      <CsvImport s={{
        path: '/v1/employees/import', cols: ['Name', 'Email', 'Department', 'Manager email'], header: 'name', noun: ['employee', 'employees'],
        back: '/employees', backLabel: 'Back to Employees', template: downloadTemplate,
        done: (n) => `${n} ${n === 1 ? 'employee' : 'employees'} added. Their computers can now be set up with WorkBeat Setup.`,
        conflict: 'Someone added one of these emails just now. Check again.',
      }} />
    </>
  );
}
