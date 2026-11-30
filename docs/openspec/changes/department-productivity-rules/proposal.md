## Why

The backend lets a productivity rule cover one department instead of the whole company (backend
change `department-productivity-rules`, product owner 30 Nov 2026). The rules page must show and set it.

## What Changes

- **Applies to** column on the rules page: "Whole company" or the department's name.
- **Department filter** next to the category filter.
- **Add rule** asks who the rule applies to: the whole company or one of the departments employees have.
- Messages say a deleted department rule falls back to the company rule, else neutral.

## Capabilities

### Modified Capabilities

- `productivity-rules`: rules show and take a department.
