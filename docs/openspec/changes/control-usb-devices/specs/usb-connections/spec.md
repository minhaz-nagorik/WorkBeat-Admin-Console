## Purpose

USB devices and removable storage connected to company computers: what is connected now, each person's history and
each USB device's history, for those who may see devices.

## ADDED Requirements

### Requirement: An employee's USB devices tab
<!-- source: A32 · backend `control-usb-devices` -->
The employee page SHALL show a "USB devices" tab to roles with `devices.view` only, listing `GET /v1/usb-connections?employee_id=` newest first with device name and maker (serial below), type, computer, connected, removed, length and whether storage was blocked. It MUST load one numbered page at a time (10, 25 or 50 rows, default 10) with `limit` and `offset`, show "Showing a–b of `total`", and return to page 1 when a filter changes.

#### Scenario: A manager without devices.view
- **WHEN** a member without `devices.view` opens an employee
- **THEN** there is no USB devices tab and `GET /v1/usb-connections` is not called

#### Scenario: Page three of ten a page
- **WHEN** the answer has `total` 34 and the admin presses page 3
- **THEN** the page calls `GET /v1/usb-connections?employee_id=…&limit=10&offset=20` and shows only those rows
- **AND** the pager reads "Showing 21–30 of 34"

### Requirement: The employee tab filters by type, status and dates
<!-- source: A32 · A9 · backend `control-usb-devices` -->
The tab SHALL filter all types, or storage and phones, sent as `kind=storage&kind=phone`, and any status, connected now (`state=open`) or removed (`state=closed`). A date range MUST be company days, sent as `from` (the start of the first day) and `to` (the last millisecond of the last day) in the company time zone.

#### Scenario: Storage in the first week of December, in Dhaka
- **WHEN** the admin picks storage and phones, from 1 to 8 December 2026, and the company zone is Asia/Dhaka
- **THEN** the call carries `kind=storage&kind=phone&from=2026-11-30T18:00:00.000Z&to=2026-12-08T17:59:59.999Z`

#### Scenario: Only devices removed
- **WHEN** the admin picks the status "Removed"
- **THEN** the call carries `state=closed` and lists only connections with a removal time

### Requirement: Connected now and estimated times
<!-- source: A32 · A4 · A9 · backend `control-usb-devices` -->
A row with `removed_at` null SHALL show "Connected now" and its length counted from `connected_at`, moving on every 30 seconds. With `connected_exact` or `removed_exact` false that time MUST read "Estimated", say why in plain words, keep the full time in its tooltip, and the length MUST read "About". Types MUST be words, never `kind` values.

#### Scenario: A device present when WorkBeat started
- **WHEN** a row has `connected_exact` false, `removed_exact` true and `duration_seconds` 2530
- **THEN** Connected reads "Estimated" with "Already connected when WorkBeat started" and the length reads "About 42m"

#### Scenario: Still connected
- **WHEN** a row has `removed_at` null and was connected an hour ago
- **THEN** Removed shows "Connected now" and the length reads "1h 00m so far"

### Requirement: The USB devices page
<!-- source: A32 · A5 · backend `control-usb-devices` · Prototype "Devices" -->
`/devices/usb` SHALL open for whoever may open Devices, and Devices MUST link to it. It SHALL show "Connected now" (`state=open`) or "History" (every connection), kept in the address, a search sent as `q` and the type filter. The employee and computer MUST link to their pages only for a role that may open them.

#### Scenario: Searching history
- **WHEN** the admin picks History and types "sandisk"
- **THEN** the page calls `GET /v1/usb-connections?q=sandisk` without `state`

#### Scenario: Connected now
- **WHEN** the page opens
- **THEN** it calls `GET /v1/usb-connections?state=open`

### Requirement: One USB device's page
<!-- source: A32 · backend `control-usb-devices` -->
The device name SHALL open `/devices/usb/` with `usb_key` URL-encoded, which calls `GET /v1/usb-connections?usb_key=` and shows name, maker, type, vendor and product ids as 4-digit hex, serial, and every connection with computer and person. When the key has no serial, or is not on USB, the page MUST say it shows every device of that model, not one unit.

#### Scenario: A drive without a serial number
- **WHEN** the admin opens a device whose `usb_key` is `05ac:12a8:`
- **THEN** the page says the device reports no serial number and shows every device of this model

#### Scenario: A serial with a slash
- **WHEN** the `usb_key` is `0781:5581:a/b`
- **THEN** the address holds it encoded as one part and the page asks for exactly that `usb_key`

### Requirement: USB list errors
<!-- source: A12 · backend `control-usb-devices` · backend `role-access` -->
A `403` from `GET /v1/usb-connections` SHALL read "You don't have access to this page." with no rows; other failures MUST offer Try again. A failed Load more MUST keep the rows already shown.

#### Scenario: The API refuses
- **WHEN** the API answers `403`
- **THEN** the list shows "You don't have access to this page." and no code

### Requirement: The phone file access alert
<!-- source: A32 · A4 · backend B48 · backend `control-usb-devices` -->
The Alerts page SHALL label `phone_file_access` "Phone connected while storage is blocked" and describe it with the phone's `detail.name`. With `detail.blocked` true it MUST say file sharing was blocked, or for `detail.manufacturer` starting "Apple" that photo import was blocked but Finder sharing cannot be; otherwise that it could not be blocked and files may have been copied. A `repeat_count` above 1 MUST read "Happened n times."

#### Scenario: A blocked Android phone
- **WHEN** the feed has `phone_file_access` with `detail.name` "Redmi Note 12", `detail.blocked` true and `repeat_count` 2
- **THEN** the description starts "Redmi Note 12. File sharing was blocked." and ends "Happened 2 times."

#### Scenario: A phone that could not be blocked
- **WHEN** `detail.blocked` is false
- **THEN** the description says file sharing could not be blocked and files may have been copied

#### Scenario: A blocked iPhone
- **WHEN** `detail.blocked` is true and `detail.manufacturer` is "Apple Inc."
- **THEN** the description says photo import was blocked and that Finder file sharing cannot be blocked on a Mac
