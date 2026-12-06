## Why

Re-checking an import after fixing a line needed a button press: first Check again at the bottom, then a Sync button. The owner chose to have no button and re-check automatically (6 Dec 2026).

## What Changes

- On every CSV import page (employees, productivity rules, blocked websites, private sites, staff private sites), editing or removing a line re-checks all lines 0.8 s after the last change.
- The top right shows "Checking…", "Checked ✓" or, after a failed check, "Not checked". Only the newest check's answer counts.
- The Check again button is removed. Import stays disabled until the newest check is green.

## Impact

- Capability: `employee-directory` (one requirement modified; the policy imports share the same page part). No API change.
- Code: the shared CSV import component.
