> **Read first — this task list is not the requirement.**
> Capabilities: `usb-connections`, `removable-storage-blocking`. Run `cd docs && openspec show control-usb-devices`.
> Needs backend `control-usb-devices` deployed first.

## 1. usb-connections

- [x] 1.1 Labels: USB device types, not-on-USB, the three storage choices
- [x] 1.2 Employee "USB devices" tab (`devices.view`): `GET /v1/usb-connections?employee_id=`, type and date filters in company time, numbered pages
- [x] 1.3 `/devices/usb`: Connected now (`state=open`) and History, search `q`, type filter, links gated by role; link from Devices
- [x] 1.4 `/devices/usb/[usb_key]`: identity and every connection; no-serial notice; invalid address asks for nothing
- [x] 1.5 Estimated times in words with the full time in the tooltip; running length while connected
- [x] 1.6 Unit tests: running length, estimated wording, usb_key in the address, filter query, company-day range
- [x] 1.7 Role test: Company Admin and IT reach the USB pages; manager and staff do not
- [ ] 1.8 Try it in a browser against the backend: each role, an estimated row, a serial with `/`

## 2. removable-storage-blocking

- [x] 2.1 Block list "Removable storage" card: `GET`/`PUT /v1/policy/removable-storage`, company switch, department settings
- [x] 2.2 Read-only without `policy.edit`; `202` sent for approval and listed as waiting
- [x] 2.3 Employee What is collected: follow / block / allow on `block_removable_storage`, showing `block_removable_storage_effective`
- [x] 2.4 Allowing storage (company, department or person) is confirmed first
- [x] 2.5 Unit tests: what a save stops blocking, the three choices
- [x] 2.6 Role test: only `policy.edit` edits the card; staff see none of it
- [ ] 2.7 Try it in a browser: Company Admin, IT Admin (approval) and Manager (read-only)
