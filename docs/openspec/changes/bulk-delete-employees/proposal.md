## Why

The product owner wants to select several employees, or everyone, and delete them together (5 Dec 2026). The backend
adds `POST /v1/employees/delete` (backend change `bulk-delete-employees`): one transaction, all or nothing, one
approval for a member.

## What Changes

- **Delete employees** replaces the Delete on each row, for users with `employees.edit`. It shows a checkbox beside
  every employee and a bar: the number selected, **Select all** (every employee matching the search and filters, on
  every page; with none set, everyone), **Unselect all**, **Delete selected employees** and **Cancel**.
- The confirmation names the computers it releases (up to ten, then a count) and says nothing can be undone. One
  request deletes them all, or nothing.

## Capabilities

### Modified Capabilities

- `employee-directory`: delete through a selection of employees; no Delete on each row.
