## ADDED Requirements

### Requirement: Employees are picked for deletion with checkboxes
<!-- source: product owner 5 Dec 2026 · backend `bulk-delete-employees` -->
A user with `employees.edit` SHALL see a Delete employees button instead of a Delete on each row. Clicking it MUST show a checkbox beside every employee and a bar with the number selected, Select all, Unselect all, Delete selected employees and Cancel. Select all MUST select every employee matching the current search and filters, on every page. Cancel MUST hide the checkboxes and clear the selection.

#### Scenario: Select everyone
- **WHEN** an admin with no search or filter clicks Delete employees, then Select all, on a list of 60 employees shown 10 a page
- **THEN** all 60 are selected and the bar says 60 selected

#### Scenario: Pick and unpick
- **WHEN** the admin ticks Ana and Bo, then clicks Unselect all
- **THEN** nobody is selected and Delete selected employees is disabled

#### Scenario: Cancel
- **WHEN** the admin clicks Cancel
- **THEN** the checkboxes disappear and nothing is deleted

## MODIFIED Requirements

### Requirement: An employee is deleted after a warning
<!-- source: product owner 5 Dec 2026 -->
Delete selected employees SHALL first ask for confirmation, saying that everything recorded about the selected employees is deleted and cannot be undone. When they have computers, the question MUST name them (up to ten, then a count) and say they are released as a normal release, before anything is sent. Confirming MUST send one `POST /v1/employees/delete`. A delete waiting for approval MUST show the sent-for-approval message; a `404` MUST say nothing was deleted and reload the list.

#### Scenario: An employee with a computer
- **WHEN** an admin deletes Ana, who has computer `mac-17`, and Bo
- **THEN** the confirmation names `mac-17` and says it is released, and nothing is sent until the admin confirms

#### Scenario: Confirmed
- **WHEN** the admin confirms
- **THEN** the employees leave the list, the checkboxes disappear, and the page says they and everything recorded about them were deleted

#### Scenario: A member's delete
- **WHEN** a member with `employees.edit` confirms a delete
- **THEN** the page says the change was sent for approval and the employees stay listed

#### Scenario: Someone was deleted meanwhile
- **WHEN** the delete answers `404`
- **THEN** the page says nothing was deleted and reloads the list
