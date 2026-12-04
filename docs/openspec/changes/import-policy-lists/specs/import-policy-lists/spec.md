## ADDED Requirements

### Requirement: Policy add dialogs offer one entry or a CSV file
<!-- source: product owner 5 Dec 2026 · `add-or-import-employees` -->
The add dialogs for productivity rules, blocked websites, the company's private sites and WorkBeat's private sites (staff) SHALL offer One rule, One website or One site, the add form, and Import a CSV file. The CSV choice MUST explain the file, offer the template download and link to the list's import page. The dialog MUST open on the add form. Editing an entry MUST NOT offer the CSV choice.

#### Scenario: Get the template
- **WHEN** an admin chooses Import a CSV file in Block websites and clicks Download template
- **THEN** `blocked-websites-template.csv` downloads

#### Scenario: Staff import WorkBeat private sites
- **WHEN** staff choose Import a CSV file on WorkBeat private sites and then Choose a CSV file
- **THEN** `/staff/private-sites/import` opens, and the import waits for another staff member's approval

### Requirement: Policy import pages check every line before importing
<!-- source: product owner 5 Dec 2026 · backend `import-policy-lists` -->
The pages `/productivity-rules/import`, `/block-list/import` and `/block-list/private-sites/import` (`policy.edit`) and `/staff/private-sites/import` (staff) SHALL work like Import employees. Each line MUST be checked with the list's `/check` route and shown green or red with its problem in plain words. Lines MAY be fixed or removed on the page. Import MUST stay disabled until every line passes the latest check.

#### Scenario: A red line
- **WHEN** a chosen file has a line already on the list
- **THEN** that line is red with "This entry is already on the list" and Import is disabled

#### Scenario: A member imports
- **WHEN** a member's import waits for approval
- **THEN** the page says it was sent for approval
