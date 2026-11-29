## Purpose

How a `clock_tampered` alert reads.

## ADDED Requirements

### Requirement: A clock alert reads as Time changed with its gap
<!-- source: Windows agent request 29 Nov 2026 ("Time changed" clock alert) · A4 -->
The Alerts page SHALL label `clock_tampered` "Time changed". When `detail.offset_seconds` is a number (PC time minus server time, sent by the Windows agent), the row MUST start with the gap, for example "PC clock 1 h 2 min ahead" or "PC clock 10 min behind". Without it (a Mac clock alert) the row MUST keep the help text only.

#### Scenario: A Windows clock an hour ahead
- **WHEN** the feed returns `clock_tampered` with `detail.offset_seconds` 3720
- **THEN** the row reads "Time changed" and "PC clock 1 h 2 min ahead. The computer’s clock was changed or is wrong, which can hide when work happened."

#### Scenario: A Mac clock alert
- **WHEN** the feed returns `clock_tampered` with `detail.step_seconds` only
- **THEN** the row reads "Time changed" and the help text, with no gap
