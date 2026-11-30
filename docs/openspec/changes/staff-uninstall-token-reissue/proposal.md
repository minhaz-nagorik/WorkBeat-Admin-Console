## Why

A leaked uninstall token lets anyone remove WorkBeat from every company computer. WorkBeat staff can
now replace it, like a licence key (backend change `staff-uninstall-token-reissue`, B39). Company users
cannot (product owner, 30 Nov 2026).

## What Changes

- **"Reissue uninstall token" on the staff Licences and tokens page (renamed from Licences)**, beside "Reissue key", with a confirm that says
  what happens to computers that are off or offline, then the new token shown once.
- The console proxy passes the API's `Cache-Control` on, so a revealed or reissued secret is `no-store` in the browser too (A6).

## Capabilities

### New Capabilities

- `staff-uninstall-token-reissue`: the staff action that replaces a company's uninstall token.
