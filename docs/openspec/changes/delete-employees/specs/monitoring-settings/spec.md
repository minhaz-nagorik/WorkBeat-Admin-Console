## MODIFIED Requirements

### Requirement: A refused value is explained
<!-- source: A12 · backend `monitoring-settings` -->
A `422 VALIDATION_FAILED` on save SHALL show "That interval isn't allowed on your plan" beside the interval and keep the stored values.

#### Scenario: Tier lowered in another tab
- **WHEN** the save returns `422` because the tier changed
- **THEN** the interval shows the message and the tab reloads the allowed choices
