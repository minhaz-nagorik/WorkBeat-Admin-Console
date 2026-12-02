## Why

Agents now update themselves from Cloudflare R2 (backend change `release-agents-from-r2`, B40). Developers
upload each build to R2 with `pnpm upload-agent`; WorkBeat staff only decide when a version goes out by
entering its number. Every older agent of that platform then updates (product owner, 2 Dec 2026). The
staff page still uploads a file through an upload-URL route the API no longer has.

## What Changes

- **Publish release** asks only for the platform, the version and optional release notes, says that every
  older computer of that platform will update to it, and sends `POST /v1/staff/agent-releases
  { platform, version, release_notes }`. No file, architecture, minimum or signature fields.
- A `422` says no build is uploaded for that version yet and names the developer command; `409` says the
  version is already published.
- Withdraw also says that computers already on that version stay on it.
- The minimum card is titled "Required version".
- Amends `administer-platform` (`agent-releases`): the upload-and-publish requirement. Decision A26.

## Capabilities

### New Capabilities

- `publish-agent-by-version`: staff publish an uploaded agent build by its version.
