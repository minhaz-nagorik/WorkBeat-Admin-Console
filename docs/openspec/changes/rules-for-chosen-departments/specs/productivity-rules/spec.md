## ADDED Requirements

### Requirement: A new rule applies to the whole company or chosen departments
<!-- source: product owner 5 Dec 2026 · backend `rules-for-chosen-departments` -->
The add rule dialog SHALL offer Applies to: Whole company, the default, or Chosen departments with a checkbox per department employees have. Adding for chosen departments MUST send one request that adds one rule per department. With no department chosen, the dialog MUST NOT send.

#### Scenario: Two departments
- **WHEN** an admin chooses Engineering and Design and adds Slack as productive
- **THEN** one row shows Slack as productive for Design and Engineering

#### Scenario: Nothing chosen
- **WHEN** the admin picks Chosen departments but ticks none
- **THEN** the dialog says to choose at least one department, or Whole company, and sends nothing

#### Scenario: No departments yet
- **WHEN** no employee has a department
- **THEN** Chosen departments is disabled and the dialog says departments appear once employees have one

### Requirement: Rules for several departments show and edit as one row
<!-- source: product owner 5 Dec 2026 · backend `rules-for-chosen-departments` -->
The list SHALL show one row per app or website, type and category: the company rule alone, or every department rule with its departments named. Edit MUST offer the same Applies to as add, with the row's departments ticked, and save with one `POST /v1/productivity-rules/replace`. Changing a row's category MUST also use replace. Delete MUST remove the row's rules with one `POST /v1/productivity-rules/delete`.

#### Scenario: Add a department to a rule
- **WHEN** an admin edits "Slack, Productive, Engineering, Design" and also ticks Support
- **THEN** one row shows Slack productive for Design, Engineering and Support

#### Scenario: Delete a row
- **WHEN** the admin deletes that row and confirms
- **THEN** all three department rules are deleted in one request

## MODIFIED Requirements

### Requirement: A rule is added and changed in place
<!-- source: backend `productivity-rules` · backend `rules-for-chosen-departments` · A7 · A12 -->
Add rule SHALL send `POST /v1/productivity-rules` with `match_type` (App or Website), `pattern`, `category` and the departments. A category dropdown in the row MUST send `POST /v1/productivity-rules/replace` for the row's rules; Delete MUST confirm inline and send `POST /v1/productivity-rules/delete`. `409 CONFLICT` MUST say another rule for this app or website already exists.

#### Scenario: Changing a category
- **WHEN** an admin changes YouTube from Neutral to Unproductive
- **THEN** the page sends one replace for the row and confirms the rule was updated

### Requirement: A rule can be edited on the page
<!-- source: product owner 4 Dec 2026 · product owner 5 Dec 2026 -->
A user with `policy.edit` SHALL see an Edit button on each row. It MUST open a dialog filled with the row's type, pattern, departments and category, and Save MUST send one `POST /v1/productivity-rules/replace`; an unchanged dialog MUST send nothing. An edit waiting for approval MUST show the sent-for-approval message and leave the row unchanged; an applied edit MUST update the row.

#### Scenario: Move a rule to a department
- **WHEN** a lone Company Admin moves the company rule for `youtube.com` to Marketing and saves
- **THEN** the row shows Marketing under Applies to

#### Scenario: A member's edit
- **WHEN** a member with `policy.edit` saves an edit
- **THEN** the page says the change was sent for approval and the row is unchanged

#### Scenario: The edit duplicates another rule
- **WHEN** the saved rule matches another rule
- **THEN** the dialog stays open and says another rule for this app or website already exists

### Requirement: A rule shows and takes the department it applies to
<!-- source: backend department-productivity-rules · product owner 30 Nov 2026 · product owner 5 Dec 2026 -->
The productivity rules page SHALL show who each row applies to: "Whole company", or the names of its departments. It MUST filter by department. Adding a rule MUST offer Whole company or Chosen departments. Deleting a department row MUST say those departments fall back to the company rule, or neutral without one.

#### Scenario: A Marketing rule
- **WHEN** an admin adds `youtube.com` as productive for Marketing
- **THEN** the list shows the rule with "Marketing" under Applies to

#### Scenario: No departments yet
- **WHEN** no employee has a department
- **THEN** Chosen departments is disabled

#### Scenario: Filtering by department
- **WHEN** the admin picks Marketing in the department filter
- **THEN** only rows that include Marketing are listed
