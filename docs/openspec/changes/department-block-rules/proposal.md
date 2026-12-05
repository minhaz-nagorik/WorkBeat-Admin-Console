## Why

The product owner wants a website blocked for chosen departments instead of the whole company (5 Dec 2026). The
backend change `department-block-rules` adds departments to block rules; this change lets admins choose them.

## What Changes

- The Block website dialog gains **Applies to**: Whole company (the default) or Chosen departments, with a checkbox
  for each department employees have, as on the productivity rules page.
- The list shows **one row per website**, with an Applies to column ("Whole company" or the departments) and a
  department filter. A department no employee has any more is marked, because that rule blocks nobody.
- Edit saves with `POST /v1/block-rules/replace` and Delete with `POST /v1/block-rules/delete`, one request per
  row. The page stops using `PATCH` and `DELETE /v1/block-rules/:id`.
- The blocked-websites CSV template and import page take an optional department column and show the backend's
  `department_unknown` warning and `scope_mixed` error in plain words.
- Private sites stay company-wide; nothing changes there.

## Capabilities

### Modified Capabilities

- `block-list`: choose the departments a website is blocked for.
- `import-policy-lists`: blocked-website lines take a department.
