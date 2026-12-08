## Context

No prototype screen covers USB devices or removable storage. The contract `control-usb-devices` (owner, 2026-12-08)
fixes the API; A32 records the console's rulings.

## Decisions

### Pages follow existing ones
The USB devices page sits under Devices and needs the same permission, as device detail does. The lists are
cursor-paged like Alerts (`next_cursor`, "Load more"), not the 10/25/50 pager of A8, because the API pages them.
The employee tab has no search box (amends A8 for this tab): the contract gives it a type and a date filter only.

### Lists refresh every 30 seconds (A5)
Running lengths move on every 30 seconds. The rows refresh only while one page is shown: a fresh first page would
no longer join up with pages already loaded below it.

### Department settings are a list, not the Applies to picker
Each department has its own Block or Allow, so the card lists departments with a choice each and offers the
departments employees have (as the block list does) to add. The Applies to picker chooses departments for one value
and cannot hold a value per department.

### Estimated times
`connected_exact` false or `removed_exact` false shows "Estimated" with the reason in words and the full time in
the tooltip; the length then reads "About". An exact time is never shown for an estimate (contract, A32).
