## Why

The product owner wants an admin to choose which departments a productivity rule applies to, or the whole company,
in one step (5 Dec 2026). Until now the add form took one department at a time.

## What Changes

- The add rule dialog's Applies to becomes **Whole company** or **Chosen departments**, with a checkbox for each
  department employees have. It sends the backend's `departments` field and adds one rule per department.
- The list shows one row per app or website and category, naming all its departments. Edit uses the same
  Applies to, and saves, changes the category and deletes through the backend's group routes. The page no longer
  uses `PATCH` or `DELETE /v1/productivity-rules/:id`, which the backend removed.

## Capabilities

### Modified Capabilities

- `productivity-rules`: choose several departments when adding a rule.
