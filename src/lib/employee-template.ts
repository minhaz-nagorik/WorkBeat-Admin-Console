const TEMPLATE = 'name,email,department,manager email\r\nSara Ali,sara@example.com,Sales,manager@example.com\r\n';

/** Downloads the employee import template (employee-directory). */
export function downloadTemplate() {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([TEMPLATE], { type: 'text/csv' }));
  a.download = 'employees-template.csv'; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href));
}
