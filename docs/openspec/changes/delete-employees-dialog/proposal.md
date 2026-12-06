## Why

The delete confirmation was a single line inside the toolbar. It was easy to miss and too cramped for the computers it releases and the data it erases. Deleting employees can't be undone, so the owner asked for a pop-up (6 Dec 2026).

## What Changes

- Delete selected employees opens a modal dialog titled "Delete <name>?" or "Delete N employees?".
- The dialog lists the chosen names when there are several, the computers released and what is erased, then Cancel (focused) and Delete.
- An error stays in the dialog. Approval, success and stale outcomes close it.

## Impact

- Capability: `employee-directory` (one requirement added; no API change).
- Code: `DeleteEmployees` in `src/components/employee/edit.tsx`.
