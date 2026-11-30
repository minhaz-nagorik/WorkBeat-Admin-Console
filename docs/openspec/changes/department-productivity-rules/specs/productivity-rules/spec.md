## ADDED Requirements

### Requirement: A rule shows and takes the department it applies to
<!-- source: backend department-productivity-rules · product owner 30 Nov 2026 -->
The productivity rules page SHALL show who each rule applies to: "Whole company" for a rule without a department, else the department's name. It MUST filter by that value. Adding a rule MUST offer "Whole company" and every department an employee has, and send the chosen department, or none for the whole company. Deleting a department rule MUST say that department falls back to the company rule, or neutral without one.

#### Scenario: A Marketing rule
- **WHEN** an admin adds `youtube.com` as productive for Marketing
- **THEN** the list shows the rule with "Marketing" under Applies to

#### Scenario: No departments yet
- **WHEN** no employee has a department
- **THEN** Add rule offers only "Whole company"

#### Scenario: Filtering by department
- **WHEN** the admin picks Marketing in the department filter
- **THEN** only rules for Marketing are listed
