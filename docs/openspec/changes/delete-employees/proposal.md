## Why

The backend replaces archiving with a real delete (backend change `delete-employees`, product owner 5 Dec 2026):
deleting an employee releases their computers and removes everything recorded about them. The Employees page
must offer Delete, warn about the computers it releases, and drop everything about archived employees.

## What Changes

- **Delete** replaces Remove on each employee row, for anyone with `employees.edit`. The confirmation says
  what is lost and, when the employee has computers, names them and says they are released as a normal release.
- **Gone:** Show removed employees, Restore (list, employee page and the "restore instead" hint when adding),
  the archived banner and read-only tabs, and the import's "removed earlier" reason.

## Capabilities

### Modified Capabilities

- `employee-directory`: Delete replaces Remove and Restore; the list and import lose archived wording.
- `monitoring-settings`: no archived-employee message; a deleted employee is not found.
