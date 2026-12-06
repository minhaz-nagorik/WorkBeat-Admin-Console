## Why

Several departments in the department column of a productivity-rule or blocked-website import were treated as one department, and an unquoted list lost every name after the first, before the file even reached the API (owner, 6 Dec 2026).

## What Changes

- On both import pages, the Department column takes the rest of each line. An unquoted `Sales, Marketing` shows as "Sales, Marketing" and is sent whole.
- The help text and both templates show a department list.
- The done message counts rules, one per department.

## Impact

- Capability: `import-policy-lists` (one requirement added). Relies on backend `policy-import-department-lists`.
- Code: the shared CSV import, both import pages, the templates.
