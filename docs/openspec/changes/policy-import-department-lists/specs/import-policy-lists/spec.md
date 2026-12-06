## ADDED Requirements

### Requirement: The department column takes a list of departments
<!-- source: owner 6 Dec 2026 · backend `policy-import-department-lists` -->
On `/productivity-rules/import` and `/block-list/import` the Department column SHALL hold every cell from the department column to the end of the line, joined with ", ", and send it as one quoted cell. The help text MUST say several departments are separated by commas, and both templates MUST include a line with two departments. The done message MUST count rules, one per department.

#### Scenario: An unquoted list
- **WHEN** a file line is `facebook.com,Social media,Sales, Marketing`
- **THEN** its Department shows "Sales, Marketing"
- **AND** the import blocks facebook.com for Sales and for Marketing
