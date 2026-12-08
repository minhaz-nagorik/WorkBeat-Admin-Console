## Purpose

Blocking removable storage on company computers for the whole company, for departments and for one person, where
the most specific setting wins.

## ADDED Requirements

### Requirement: Removable storage card on the Block list
<!-- source: A32 · backend `control-usb-devices` -->
The Block list SHALL show a "Removable storage" card from `GET /v1/policy/removable-storage`: a switch for `company` and one row per entry in `departments` with Block or Allow. A department MUST be added only from the departments employees have, matched ignoring case and spaces. One Save MUST send `PUT /v1/policy/removable-storage` with `company` and the full `departments` list.

#### Scenario: Allow Design
- **WHEN** the admin adds Design, chooses Allow and saves
- **THEN** the page sends `{company: true, departments: [{department: "Design", block: false}]}` and says it saved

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

### Requirement: A person's removable storage setting
<!-- source: A32 · A7 · backend `control-usb-devices` · backend `monitoring-settings` -->
What is collected SHALL show Removable storage with Follow company or department, Block or Allow, sent as `block_removable_storage` null, true or false in the monitoring settings `PUT`, and say in words whether storage is blocked now from `block_removable_storage_effective`. Allow while blocked, or Follow after Block, MUST be confirmed first. Without `employees.edit` it is read-only.

#### Scenario: Allowing one person
- **WHEN** storage is blocked for an employee and the admin chooses Allow and saves
- **THEN** the tab asks first, then sends `block_removable_storage: false`

#### Scenario: Following the company
- **WHEN** an employee's setting is null and the company blocks
- **THEN** the tab shows Follow company or department and "Blocked on their computers now"
