## Why

The Windows agent will report a PC clock that is still more than 5 minutes off the server after a Windows resync, as `clock_tampered` with `detail.offset_seconds` (request of 29 Nov 2026). Admins should read it as "Time changed" with the gap.

## What Changes

- The Alerts page labels `clock_tampered` "Time changed" (was "Computer clock changed") and shows the gap from `detail.offset_seconds`.
- The help text no longer says the clock was only set back: a Windows PC can be ahead too.

## Capabilities

### New Capabilities

- `clock-alert-page`: how a clock alert reads.
