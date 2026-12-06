import { downloadCsv } from './csv';

// Import templates (import-policy-lists). The first column's header is how the API spots the header row.
export const productivityTemplate = () => downloadCsv('productivity-rules-template.csv',
  'type,app or website,count as,department\r\napp,Microsoft Word,productive,\r\nwebsite,notion.so,productive,\r\nwebsite,youtube.com,unproductive,Sales\r\nwebsite,facebook.com,unproductive,"Sales, Marketing"\r\n');
export const blockTemplate = () => downloadCsv('blocked-websites-template.csv', 'website,reason,department\r\nfacebook.com,Not allowed on company computers,\r\nyoutube.com,Not allowed during work,Sales\r\ntiktok.com,Not allowed during work,"Sales, Marketing"\r\n');
export const privateTemplate = () => downloadCsv('private-sites-template.csv', 'website\r\ncitybank.com\r\n');
