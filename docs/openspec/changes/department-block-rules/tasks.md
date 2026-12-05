> **Read first — this task list is not the requirement.**
> Capabilities: `block-list`, `import-policy-lists`. Run `cd docs && openspec show department-block-rules`.
> Needs backend `department-block-rules` deployed first.

## 1. Console

- [x] 1.1 Block website dialog: Applies to, Whole company or Chosen departments (shared `components/policies/departments.tsx`, now also used by productivity rules)
- [x] 1.2 List grouped by type and website; Applies to column; department filter; unknown-department mark
- [x] 1.3 Edit through `replace`, Delete through `delete`; remove `PATCH`/`DELETE :id` calls
- [x] 1.4 CSV template and import page: department column, `department_unknown` and `scope_mixed` wording
- [ ] 1.5 Try it in a browser: Company Admin, IT Admin (approval) and Manager (read-only)
