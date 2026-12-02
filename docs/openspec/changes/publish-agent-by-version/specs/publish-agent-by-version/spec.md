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

### Requirement: Withdraw says who keeps the version
<!-- source: B40 · A7 -->
The Withdraw confirmation SHALL say that the release will no longer be offered for download or update and that computers already on it stay on it.

#### Scenario: Withdrawing a bad build
- **WHEN** staff open Withdraw on macOS 1.4.0
- **THEN** the question says computers already on 1.4.0 stay on it
