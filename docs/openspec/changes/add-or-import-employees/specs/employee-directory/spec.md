## ADDED Requirements

### Requirement: Add employees offers one employee or a CSV file
<!-- source: product owner 5 Dec 2026 -->
The Employees page SHALL have one Add employees button, and no separate Import CSV button. Its dialog MUST offer One employee, the add form, and Import a CSV file, which explains the file, offers the template download and links to the Import employees page. The dialog MUST open on One employee.

#### Scenario: Add one person
- **WHEN** an admin clicks Add employees
- **THEN** the dialog shows the add form with One employee chosen

#### Scenario: Get the template
- **WHEN** the admin chooses Import a CSV file and clicks Download template
- **THEN** `employees-template.csv` downloads, the same file as on the Import employees page

#### Scenario: Import a file
- **WHEN** the admin chooses Import a CSV file and then Choose a CSV file
- **THEN** the Import employees page opens

## MODIFIED Requirements

### Requirement: The Employees page lists the role's employees
<!-- source: Plan-v3.5 §4.5 · B12 · A14 · backend `employee-directory` · backend `manager-teams` · Prototype "Employees" -->
The Employees page SHALL be open to `company_admin` and `it_admin` (every employee) and `manager` (own team only), from `GET /v1/employees`, showing name, email, department, manager name (from `GET /v1/team`, `company_admin` only) and the hostnames in each employee's `devices`. Search MUST match name, email, department and hostname; a department dropdown MUST filter.

#### Scenario: A manager opens Employees
- **WHEN** a `manager` opens the Employees page
- **THEN** only employees whose manager is the caller are listed and the page says the list is read only

#### Scenario: An IT admin
- **WHEN** an `it_admin` opens `/employees`
- **THEN** every employee is listed with Add employees, Delete employees and Edit, and no manager column
