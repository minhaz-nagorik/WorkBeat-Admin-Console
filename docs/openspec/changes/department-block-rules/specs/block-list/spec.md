## ADDED Requirements

### Requirement: A website is blocked for the whole company or chosen departments
<!-- source: product owner 5 Dec 2026 · backend `department-block-rules` -->
The Block website dialog SHALL offer Applies to: Whole company, the default, or Chosen departments with a checkbox per department employees have. Chosen departments MUST send one `POST /v1/block-rules` with `departments`. With no department ticked the dialog MUST NOT send. `409 CONFLICT` MUST say the website is already blocked, for the company or for some departments, and to edit that row.

#### Scenario: Block Facebook for Sales and Support
- **WHEN** an admin types `facebook.com`, chooses Sales and Support and saves
- **THEN** one row shows `facebook.com` blocked for Sales and Support

#### Scenario: Nothing chosen
- **WHEN** the admin picks Chosen departments but ticks none
- **THEN** the dialog says to choose at least one department, or Whole company, and sends nothing

#### Scenario: No departments yet
- **WHEN** no employee has a department
- **THEN** Chosen departments is disabled and the dialog says departments appear once employees have one

#### Scenario: Already blocked for the company
- **WHEN** `facebook.com` is blocked for the whole company and an admin blocks it for Sales
- **THEN** the dialog stays open and says the website is already blocked and to edit its row

### Requirement: The block list shows one row per website with who it applies to
<!-- source: product owner 5 Dec 2026 · backend `department-block-rules` -->
The list SHALL show one row per type and website: the company rule, or every department rule with its departments named under Applies to. It MUST filter by department. A department no current employee has MUST be marked as having no employees, in words, not colour alone.

#### Scenario: Filter by Sales
- **WHEN** the admin picks Sales in the department filter
- **THEN** rows blocked for Sales and rows blocked for the whole company are listed

#### Scenario: A department nobody is in
- **WHEN** a row is blocked for `Sales team` and no employee has that department
- **THEN** the row says no employees are in Sales team, so the block applies to nobody

## MODIFIED Requirements

### Requirement: Rules are edited and deleted in place
<!-- source: backend `block-rules` · backend `department-block-rules` · A7 -->
Edit SHALL open the rule dialog filled with the row's website, reason and Applies to, and save with one `POST /v1/block-rules/replace` for the row's rules; an unchanged dialog MUST send nothing. Delete MUST confirm inline, naming the departments, before one `POST /v1/block-rules/delete` for the row's rules. After any change the page MUST say computers update within 30 minutes. A `404 NOT_FOUND` MUST reload the list and say the rule was already changed or deleted.

#### Scenario: Deleting a rule
- **WHEN** a Company Admin confirms Delete on `bet365.com`
- **THEN** the row disappears and a message says computers update within 30 minutes

#### Scenario: Add a department
- **WHEN** an admin edits `facebook.com`, blocked for Sales, and also ticks Support
- **THEN** one replace is sent and the row shows Sales and Support

#### Scenario: Deleting a department row
- **WHEN** an admin deletes `facebook.com`, blocked for Sales and Support
- **THEN** the confirmation says Sales and Support will be able to open it, and one delete removes both rules
