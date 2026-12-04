## ADDED Requirements

### Requirement: A rule can be edited on the page
<!-- source: product owner 4 Dec 2026 -->
A user with `policy.edit` SHALL see an Edit button on each rule. It MUST open a dialog filled with the rule's type, pattern, department and category, and Save MUST send only the changed fields. An edit waiting for approval MUST show the sent-for-approval message and leave the row unchanged; an applied edit MUST update the row.

#### Scenario: Move a rule to a department
- **WHEN** a lone Company Admin moves the company rule for `youtube.com` to Marketing and saves
- **THEN** the row shows Marketing under Applies to

#### Scenario: A member's edit
- **WHEN** a member with `policy.edit` saves an edit
- **THEN** the page says the change was sent for approval and the row is unchanged

#### Scenario: The edit duplicates another rule
- **WHEN** the saved rule matches another rule
- **THEN** the dialog stays open and says a rule for this app or website already exists
