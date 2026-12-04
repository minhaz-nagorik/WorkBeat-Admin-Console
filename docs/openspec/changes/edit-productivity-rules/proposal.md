## Why

The backend now lets every field of a productivity rule be edited, through approval like any other change
(backend change `edit-productivity-rules`, product owner 4 Dec 2026). Before, only the category could change.

## What Changes

- **Edit** button on each rule row opens the rule dialog filled with the rule's type, pattern, department and
  category. Saving sends only the changed fields with `PATCH /v1/productivity-rules/:id`.
- A pending edit shows the usual "sent for approval" message; a lone Company Admin's edit applies at once.
- The inline category select stays.

## Capabilities

### Modified Capabilities

- `productivity-rules`: a rule's type, pattern and department can be edited on the page.
