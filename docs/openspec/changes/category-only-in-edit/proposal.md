## Why

The Category column was a live dropdown: a slip of the mouse changed a rule, and with it every report, past ones included, without opening Edit (owner, 6 Dec 2026).

## What Changes

- The Category column shows the category as text with its colour dot, for every role.
- A category is changed only in the Edit dialog, which already offers it and saves with one replace.

## Impact

- Capability: `productivity-rules` (one requirement modified; no API change).
- Code: `src/app/(app)/productivity-rules/page.tsx`.
