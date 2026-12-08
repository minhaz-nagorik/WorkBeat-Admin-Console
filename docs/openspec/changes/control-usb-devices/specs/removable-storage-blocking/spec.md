## Purpose

Blocking removable storage on company computers for the whole company, and letting departments and people use dev
devices, where the most specific dev devices setting wins.

## ADDED Requirements

### Requirement: Removable storage card on the Block list
<!-- source: A32 · backend `control-usb-devices` -->
The Block list SHALL show a "Removable storage" card from `GET /v1/policy/removable-storage`: a switch for `company` and one row per entry in `departments`. The card MUST NOT offer a storage choice per department; each department sent MUST carry `block` null. A department MUST be added only from the departments employees have, matched ignoring case and spaces. One Save MUST send `PUT /v1/policy/removable-storage` with `company` and the full `departments` list.

#### Scenario: An old department override is cleared
- **WHEN** the stored policy has Design with `block` false and no dev devices, and the admin saves
- **THEN** the page sends `{company: true, departments: []}` with no question, and Design blocks USB drives again

### Requirement: Who may change removable storage blocking
<!-- source: A14 · A12 · backend `control-usb-devices` · backend `role-access` -->
Without `policy.edit` the card SHALL be read-only with no Save. A `202` MUST read as sent for approval and list the change as waiting; `403` MUST read "You don't have access to this page."; `422` MUST say a department name is not valid.

#### Scenario: An IT Admin's change
- **WHEN** an IT Admin saves and the API answers `202`
- **THEN** the card says it was sent for approval and the stored values stay on screen

#### Scenario: A manager
- **WHEN** a manager with `policy.view` opens the Block list
- **THEN** the card shows the settings with no switch to turn and no Save

### Requirement: Allowing storage is confirmed first
<!-- source: A7 · A32 -->
A save that turns the company switch off or moves a department from blocked to allowed SHALL first say, in place, which ones will allow USB drives once computers update, and MUST send nothing until confirmed. Cancel MUST send nothing.

#### Scenario: Turning the company switch off
- **WHEN** the admin turns the company switch off and presses Save
- **THEN** the card asks to stop blocking for the whole company and sends `PUT` only after Save in that question

### Requirement: No personal removable storage setting
<!-- source: A32 · A7 · backend `control-usb-devices` · backend `monitoring-settings` · owner 8 Dec 2026 -->
What is collected SHALL NOT offer a removable storage choice. Its monitoring settings `PUT` MUST send `block_removable_storage` null, clearing any old personal setting. A save that would clear a personal Block while the company allows storage MUST be confirmed first.

#### Scenario: An old personal Allow is cleared
- **WHEN** an employee has `block_removable_storage` false, the company blocks, and the admin saves the tab
- **THEN** the tab sends `block_removable_storage: null` without asking and the person is blocked again

### Requirement: Can use dev devices per department and person
<!-- source: A32 · backend B49 · owner 8 Dec 2026 -->
The Removable storage card SHALL list departments in a table with Department and "Can use dev devices" (a Yes/No switch) columns, sent as `allow_dev_devices` true; a department switched to No is left out of the save. The employee's What is collected tab MUST offer Follow department, Yes and No for `allow_dev_devices` and show `allow_dev_devices_effective`.

#### Scenario: The Dev team may use dev devices
- **WHEN** an admin adds Dev, which starts at Yes, and saves
- **THEN** the console puts `{ department: "Dev", block: null, allow_dev_devices: true }`

#### Scenario: One developer is excluded
- **WHEN** an admin sets a Dev employee's "Can use dev devices" to No
- **THEN** the console puts `allow_dev_devices` false and the tab reads "No now"
