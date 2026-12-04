> **Read first — this task list is not the requirement.**
> Capability: `employee-directory`. Run `cd docs && openspec show bulk-delete-employees`.

## 1. Page

- [x] 1.1 `useList` also returns `hits` (every match, all pages)
- [x] 1.2 Delete employees button shows row checkboxes and a bar: Select all, Unselect all, Delete selected employees, Cancel
- [x] 1.2a The single `DeleteEmployee` and the per-row Delete are gone
- [x] 1.3 `DeleteEmployees`: one request, device warning shared with the single delete, `202` and `404` handled
- [ ] 1.4 Try it in a browser against the API
