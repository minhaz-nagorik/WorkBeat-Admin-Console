## Why

An employee can belong to several departments (product owner, 9 Dec 2026; backend change `several-departments`).
The console picks one department per employee today.

## What Changes

- Add and edit employee: a departments field with chips; pick an existing department or type a new one and press Enter.
- Employees list: the Department column lists every department; the department filter and search match any of them.
- Overview, Team, the employee page and every department picker list departments from all of each employee's departments.
- Employee CSV: the template shows `"Sales, Design"`; the import text says several departments are separated by commas.
- Block list hint: someone in several departments is blocked only when all of them are chosen.

## Capabilities

### New Capabilities

- `employee-departments`: the console shows and edits several departments per employee.
