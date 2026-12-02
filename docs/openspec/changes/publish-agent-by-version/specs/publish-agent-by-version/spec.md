## Purpose

How WorkBeat staff publish an agent version that developers uploaded to R2, so every older agent of that
platform updates to it.

## ADDED Requirements

### Requirement: Staff publish by platform and version
<!-- source: B40 · A26 · amends administer-platform/agent-releases "Staff publish a release" -->
Publish release SHALL take only the platform (macOS or Windows), the version (`x.y.z`) and optional release notes, say that every older computer of that platform will update to it, and send `POST /v1/staff/agent-releases { platform, version, release_notes }`. It MUST NOT ask for a file, architecture, minimum or signature.

#### Scenario: Publishing a Mac version
- **WHEN** staff pick macOS, enter 1.4.0 and confirm
- **THEN** the page sends `{ platform: "macos", version: "1.4.0" }` and lists the new release

#### Scenario: A version that is not x.y.z
- **WHEN** staff enter 1.4
- **THEN** the form says to use the form 1.2.3 beside the version and sends nothing

### Requirement: The page explains a refused publish
<!-- source: B40 · A4 -->
A `422` whose `fields` name `version` SHALL read that no build is uploaded for that platform and version yet and that a developer uploads it with `pnpm upload-agent`; a `409` MUST read "This version is already published for that platform".

#### Scenario: Nothing uploaded
- **WHEN** the API answers `422` to a publish of Windows 1.5.0
- **THEN** the form says no Windows 1.5.0 build is uploaded yet and names `pnpm upload-agent`

### Requirement: One current release per platform, never withdrawn
<!-- source: A27 · B41 · replaces withdraw, architecture and minimum-version requirements (administer-platform, onboard-and-deploy) -->
Each release row SHALL show a state, **Current** for the newest release of its product and platform and **Replaced** for any older one. The console MUST NOT show an architecture, a Withdraw control, or a required or minimum version.

#### Scenario: A newer Mac version is published
- **WHEN** macOS 1.4.0 and 1.3.0 are published
- **THEN** 1.4.0 shows Current and 1.3.0 shows Replaced
- **AND** neither row has a Withdraw control, and no page offers a minimum version

#### Scenario: Filtering the releases
- **WHEN** staff pick Mac in the platform filter and Replaced in the state filter
- **THEN** the table lists only older Mac releases; All platforms and All states show every release

### Requirement: Releases waiting for approval show on the page
<!-- source: A26 -->
`/staff/releases` SHALL show a "Waiting for approval" card listing every pending staff change of resource `agent_release`, with its summary, who asked and when; the requester SHALL be able to cancel their own, and others get a Review link to `/staff/approvals`. When a change leaves the card, the releases table SHALL reload.

#### Scenario: A publish waits for a second staff member
- **WHEN** a staff member publishes macOS 1.4.0
- **THEN** the card lists "Publish WorkBeat 1.4.0 for Mac and update every computer to it", asked by that staff member
- **AND** the releases table and Required version do not change yet

#### Scenario: The publish is approved
- **WHEN** another staff member approves it
- **THEN** the row leaves the card and the table shows 1.4.0 as Current

### Requirement: The form asks for a version above the current one
<!-- source: A27 · B41 -->
The Publish dialog SHALL show the platform's current release under Version and MUST refuse, before sending, a version at or below it. A `409` on `version` SHALL ask for a higher version and say another release may have been published meanwhile.

#### Scenario: A lower version is typed
- **WHEN** macOS 1.4.0 is current and staff type 1.3.5
- **THEN** the form says to use a version above 1.4.0 and nothing is sent
