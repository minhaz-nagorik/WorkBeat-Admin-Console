## Why

A rule for several departments listed every department name in the Applies to column, so long rows wrapped and the table was hard to scan (owner, 6 Dec 2026).

## What Changes

- Applies to shows "Whole company" for a company rule. A department rule shows only the count ("3 departments"). Opening it lists the department names.
- The block list keeps its "no employees, so this blocks nobody" note on each name in that list. The closed row says how many departments have no employees.

- The rule dialogs' Applies to becomes two cards. Chosen departments opens a picker with search (over six departments), a chosen count, Select all and Clear, and removable tags.

## Impact

- Capabilities: `productivity-rules`, `block-list` (display only; no API change).
- Code: `AppliedDepartments` in `src/components/policies/departments.tsx`, the two rule pages, `globals.css`.
