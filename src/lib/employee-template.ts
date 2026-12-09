import { downloadCsv } from './csv';

/** Downloads the employee import template (employee-directory). */
export const downloadTemplate = () => downloadCsv('employees-template.csv', 'name,email,department,manager email\r\nSara Ali,sara@example.com,"Sales, Design",manager@example.com\r\n');
