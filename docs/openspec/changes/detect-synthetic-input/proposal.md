## Why

The macOS agent now proves when keyboard and mouse input was made by software, and the backend
(B37) raises a `synthetic_input` alert and leaves
software-made input out of every activity percent. The console shows none of it: the alert reads
"Other" and reports still say activity is "keyboard or mouse use".

## What Changes

- **Alerts:** `synthetic_input` is labelled "Activity from software, not a person". Its row names the
  programs and how long they kept the computer looking in use.
- **Reports:** the activity wording says software-made input is not counted. The numbers come from
  the API unchanged.
- **Computer details:** the Mac's Input Monitoring permission has a label.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `alerts-feed-page`, `employee-report`.

## Impact

- Backend: `detect-synthetic-input` (B37). No new endpoint: `/v1/alerts`.
