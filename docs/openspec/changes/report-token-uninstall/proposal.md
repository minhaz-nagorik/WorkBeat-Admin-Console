## Why

Both agents now report an uninstall with the company token as a `config_changed` tamper event with
detail `reason` `uninstalled` (Windows S107, Mac CHANGELOG 129), and a refused one with reason
`uninstall_attempt`. The console shows both as "WorkBeat settings edited" with a description about
changed settings, so an admin cannot tell that WorkBeat left a computer.

## What Changes

- A `config_changed` alert with reason `uninstalled` is titled "Uninstalled with the token", and one
  with `uninstall_attempt` "Uninstall tried without the token", each with its own description, on the
  Alerts page and in the report alert tables. Other `config_changed` alerts are unchanged.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `alerts-feed-page`.

## Impact

- No API change: the reason is already in each alert's `detail`.
