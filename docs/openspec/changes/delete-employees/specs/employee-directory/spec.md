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

## MODIFIED Requirements

### Requirement: The Employees page lists the role's employees
<!-- source: Plan-v3.5 §4.5 · B12 · A14 · backend `employee-directory` · backend `manager-teams` · Prototype "Employees" -->
The Employees page SHALL be open to `company_admin` and `it_admin` (every employee) and `manager` (own team only), from `GET /v1/employees`, showing name, email, department, manager name (from `GET /v1/team`, `company_admin` only) and the hostnames in each employee's `devices`. Search MUST match name, email, department and hostname; a department dropdown MUST filter.

#### Scenario: A manager opens Employees
- **WHEN** a `manager` opens the Employees page
- **THEN** only employees whose manager is the caller are listed and the page says the list is read only

#### Scenario: An IT admin
- **WHEN** an `it_admin` opens `/employees`
- **THEN** every employee is listed with Add, Import, Edit and Delete, and no manager column

### Requirement: Employees are imported from CSV after a check
<!-- source: backend `employee-directory` · A12 · product owner 23 Nov 2026 -->
A user with `employees.edit` SHALL import on the Import employees page: download the template (`name, email, department, manager email`), choose a CSV of up to 2 MiB and 500 rows, and see every row after `POST /v1/employees/import/check`, green when valid and red with its reasons in words. `413 PAYLOAD_TOO_LARGE` MUST say the file is too large.

#### Scenario: One bad line
- **WHEN** line 7 has no name
- **THEN** line 7 is red and says the name is missing, and the other lines are green

#### Scenario: An existing employee
- **WHEN** line 2 holds the email of a current employee
- **THEN** line 2 is red and says an employee with this email already exists
