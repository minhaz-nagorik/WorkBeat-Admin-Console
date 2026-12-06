## ADDED Requirements

### Requirement: Applies to shows a department count that opens to the names
<!-- source: owner request 6 Dec 2026 -->
In the rules list, Applies to SHALL show "Whole company" for a company rule. For department rules it SHALL show only the number of departments ("1 department", "3 departments"), as a control that opens by mouse or keyboard to list the department names. The names MUST NOT be shown in the row until it is opened.

#### Scenario: A company rule
- **WHEN** a rule applies to the whole company
- **THEN** Applies to shows "Whole company" with nothing to open

#### Scenario: A rule for three departments
- **WHEN** a rule applies to Sales, Marketing and Support
- **THEN** Applies to shows "3 departments"
- **AND** opening it lists Sales, Marketing and Support

### Requirement: Departments are picked from a searchable list
<!-- source: owner request 6 Dec 2026 -->
When Applies to is Chosen departments, the rule dialog SHALL show a checkbox per department with how many are chosen, Select all and Clear. With more than six departments it MUST offer a search that narrows the list, and Select all MUST then choose only the departments shown. Each chosen department MUST show as a tag that removes it.

#### Scenario: Search and select
- **WHEN** an admin searches "sa" among ten departments and presses Select shown
- **THEN** only the matching departments are chosen and appear as tags
