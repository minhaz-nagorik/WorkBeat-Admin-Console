## Why

Companies arrive with long lists of apps to rate, sites to block and sites to keep private. The product owner asked
for the CSV import employees already have on these lists too (5 Dec 2026).

## What Changes

- The add dialogs of Productivity rules, the block list and private sites offer **One …** or **Import a CSV file**,
  as Add employees does. The CSV choice explains the file, offers the template and links to an import page.
- New pages `/productivity-rules/import`, `/block-list/import`, `/block-list/private-sites/import` and, for staff,
  `/staff/private-sites/import`, using the
  backend `import-policy-lists` routes.
- The employee import page becomes a shared `CsvImport` component, used by all four pages.

## Capabilities

### New Capabilities

- `import-policy-lists`: CSV import of productivity rules, blocked websites and private sites.
