## Why

Non-technical admins need to learn WorkBeat on their own. The backend's `GET /v1/guides` (backend change
`guide-videos`) returns a short walkthrough video for the signed-in role.

## What Changes

- A collapsible "how to use WorkBeat" video card on the Overview (Company Admins) and on the staff Companies
  page (staff land there and cannot open the Overview). It plays the signed URL from `GET /v1/guides`.
- Roles without a guide, or a failed load, show nothing.

## Capabilities

### New Capabilities

- `guide-videos`: the role's how-to video in the console.
