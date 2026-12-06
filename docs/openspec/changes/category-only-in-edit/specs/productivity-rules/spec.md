## MODIFIED Requirements

### Requirement: A rule is added and changed in place
<!-- source: backend `productivity-rules` · backend `rules-for-chosen-departments` · A7 · A12 · owner 6 Dec 2026 -->
Add rule SHALL send `POST /v1/productivity-rules` with `match_type` (App or Website), `pattern`, `category` and the departments. The row MUST show its category as text and MUST NOT change it; a category is changed only in the Edit dialog, which sends `POST /v1/productivity-rules/replace` for the row's rules. Delete MUST confirm inline and send `POST /v1/productivity-rules/delete`. `409 CONFLICT` MUST say another rule for this app or website already exists.

#### Scenario: Changing a category
- **WHEN** an admin changes YouTube from Neutral to Unproductive
- **THEN** they press Edit, choose Unproductive and Save
- **AND** the page sends one replace for the row and confirms the rule was saved

#### Scenario: The row is not a control
- **WHEN** an admin looks at a rule's Category
- **THEN** it shows the category with its colour, with nothing to change in the row
