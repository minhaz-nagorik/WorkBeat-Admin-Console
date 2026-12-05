## ADDED Requirements

### Requirement: Blocked-website imports take a department
<!-- source: product owner 5 Dec 2026 · backend `department-block-rules` -->
The blocked-websites template SHALL have the columns website, reason and department, the last two optional. On `/block-list/import`, `scope_mixed` MUST read "This website is blocked for the whole company on one line and for departments on another, or already is"; `department_unknown` MUST show as a warning, "No employee is in this department yet", that does not disable Import.

#### Scenario: A misspelt department
- **WHEN** a line is `facebook.com,,Slaes` and no employee is in Slaes
- **THEN** the line shows the warning and Import stays enabled
