## MODIFIED Requirements

### Requirement: Red lines are fixed or the import is cancelled
<!-- source: backend `employee-directory` · A11 · product owner 23 Nov 2026 · owner 6 Dec 2026 -->
Each line SHALL be editable and removable; any change MUST re-check every line by itself shortly after the last change, with no button, and only the newest check counts. Import MUST be enabled only when every line is green, MUST send all lines as one `text/csv` file to `POST /v1/employees/import`, and on `201` MUST show the number created. Cancel import MUST return to Employees with nothing stored. Status MUST be in words as well as colour.

#### Scenario: A fixed line
- **WHEN** the admin corrects line 7's name and stops typing
- **THEN** the lines are checked again, every line is green and Import adds all of them

#### Scenario: Cancelled
- **WHEN** the admin chooses Cancel import
- **THEN** the Employees page opens and no employee is created
