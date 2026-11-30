## Why

Pausing monitoring for a public holiday or an office closure meant pausing each employee one by one
(product owner, 30 Nov 2026). The backend now has one pause for the whole company (backend change
`company-pauses`, B38).

## What Changes

- **A "Pause monitoring for everyone" card on Company settings**, with the same schedule, extend, end and
  cancel actions as an employee's pause, and company reasons (public holiday, company event, office closure, other).
- **"Pause everyone" on Employees** for anyone who can edit employees; a member's change waits for approval.
- **A banner on every page** while a company pause is in force or coming, from `GET /v1/company/status`.
- The employee pause tab and the company card share one component (`components/pauses.tsx`).

## Capabilities

### New Capabilities

- `company-pauses`: the company pause card, its Employees entry and the banner.
