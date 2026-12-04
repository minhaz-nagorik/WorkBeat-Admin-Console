## ADDED Requirements

### Requirement: An employee is deleted after a warning
<!-- source: product owner 5 Dec 2026 -->
A user with `employees.edit` SHALL see Delete on each employee row. Delete MUST first ask for confirmation, saying that everything recorded about the employee is deleted and cannot be undone. When the employee has computers, the question MUST name them and say they are released as a normal release, before anything is sent. A delete waiting for approval MUST show the sent-for-approval message.

#### Scenario: An employee with a computer
- **WHEN** an admin clicks Delete for an employee with computer `mac-17`
- **THEN** the confirmation names `mac-17` and says it is released, and nothing is sent until the admin confirms

#### Scenario: Confirmed
- **WHEN** the admin confirms
- **THEN** the employee leaves the list and the page says they and everything recorded about them were deleted

#### Scenario: A member's delete
- **WHEN** a member with `employees.edit` confirms a delete
- **THEN** the page says the change was sent for approval and the employee stays listed

## REMOVED Requirements

### Requirement: Removing an employee archives them
**Reason**: Archive is replaced by delete (product owner, 5 Dec 2026).
**Migration**: Delete on the same row.

### Requirement: Archived employees are viewable and read-only
**Reason**: There are no archived employees.
**Migration**: None.

### Requirement: A removed employee is restored, not added again
**Reason**: Nothing is kept to restore; a returning employee is added again.
**Migration**: None.
