## Why

The Install WorkBeat (`deployment`) permission only opened a Downloads page without the licence key, so the
Company Admin passed keys on by hand. The product owner wants that permission to open the Deployment page like a
Company Admin (8 Dec 2026). The Downloads page is then redundant.

## What Changes

- The Deployment page, its setup checklist and the licence counts need `deployment` (Company Admins keep them).
- The Downloads page and its menu item are removed.

## Capabilities

### New Capabilities

- `deployment-access`: who sees the Deployment page.
