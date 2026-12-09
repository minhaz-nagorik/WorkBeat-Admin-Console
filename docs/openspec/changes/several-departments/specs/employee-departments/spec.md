## ADDED Requirements

### Requirement: An employee's departments are chosen in one field
<!-- source: product owner 9 Dec 2026 · backend several-departments -->
The add and edit employee dialog SHALL show the chosen departments as removable chips and a box that offers the company's departments not yet chosen and accepts a new name. Choosing a listed department, or pressing Enter after typing, MUST add it once, ignoring case. Saving MUST send `departments` as an array.

#### Scenario: Two departments
- **WHEN** an admin picks Sales, types Design, presses Enter and saves
- **THEN** the employee is saved with `departments` `["Sales", "Design"]` and the list shows "Sales, Design"

#### Scenario: Remove one
- **WHEN** an admin removes the Sales chip and saves
- **THEN** the employee keeps only Design

### Requirement: Lists and filters use every department
<!-- source: product owner 9 Dec 2026 -->
The employees list, its department filter and search, Overview's department filter, Team and every department picker SHALL use all of each employee's departments, matched ignoring case and surrounding spaces.

#### Scenario: Filter
- **WHEN** Sara is in Sales and Design and the employees list is filtered by Design
- **THEN** Sara is listed
