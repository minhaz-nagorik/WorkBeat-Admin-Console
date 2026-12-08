## Why

The owner ruled on 2026-12-08 (A32) that the agents report every external USB device and block removable storage,
set for the company, per department and per employee, the most specific winning. The backend change
`control-usb-devices` adds `GET /v1/usb-connections`, `GET`/`PUT /v1/policy/removable-storage` and
`block_removable_storage` on monitoring settings. The console shows none of it yet.

## What Changes

- **Employee page:** a "USB devices" tab with that person's connections, newest first, filtered by type and dates.
- **USB devices page** (`/devices/usb`, from Devices): "Connected now" and "History", search and type filter.
- **One USB device page:** its identity and every connection, on which computer and by whom; a device with no
  serial number is shown as its model.
- **Block list:** a "Removable storage" card with the company switch and department settings.
- **What is collected:** a removable storage choice per person: follow company or department, block, or allow.
- Estimated connect and remove times are always marked as estimated. Allowing storage is confirmed first.

## Capabilities

### New Capabilities

- `usb-connections`: the employee USB tab, the USB devices page and one USB device's page.
- `removable-storage-blocking`: the company, department and employee blocking settings.

### Modified Capabilities

None.

## Impact

- Backend: `control-usb-devices` (`GET /v1/usb-connections`, `GET`/`PUT /v1/policy/removable-storage`,
  `block_removable_storage` and `block_removable_storage_effective` on `/v1/employees/:id/monitoring-settings`),
  maker-checker `changes` resource `removable_storage`.
- No prototype screen exists; the pages follow Devices, Alerts and Block list.
