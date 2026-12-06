## ADDED Requirements

### Requirement: Deleting employees asks in a dialog
<!-- source: owner 6 Dec 2026 · A7 · A11 -->
Delete selected employees SHALL open a modal dialog, never an inline line. The dialog MUST name the employee, or count them and list their names, show the computers released and what is erased, and say it cannot be undone. Cancel MUST take focus, and Escape MUST close the dialog without sending. An error MUST show inside the dialog.

#### Scenario: Three employees
- **WHEN** an admin selects three employees and presses Delete selected employees
- **THEN** a dialog titled "Delete 3 employees?" lists their names with Cancel focused
- **AND** nothing is sent until they press Delete 3 employees
