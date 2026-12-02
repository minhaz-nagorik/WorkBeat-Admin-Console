> **Read first — this task list is not the requirement.**
> Capabilities: `publish-agent-by-version`
> The requirements are in [`specs/`](specs/). Run `cd docs && openspec show publish-agent-by-version`.

## 1. Console

- [x] 1.1 `/staff/releases` Publish dialog: platform, version, release notes; no upload
- [x] 1.2 `422` / `409` texts; Withdraw question; "Required version" card
- [x] 1.3 `logic.ts` `check` for the new form; tests
- [x] 1.4 "Waiting for approval" card on `/staff/releases`: `PendingList` takes `staff`
- [x] 1.5 One agent per platform, no withdraw (A27, B41): no architecture, no Withdraw; states Current and Replaced; downloads one agent per platform; no Required version card, Minimum column or Deployment minimum-version picker; platform and state filters on the table
- [x] 1.6 Publish dialog: shows the current release and refuses a version at or below it (B41)
