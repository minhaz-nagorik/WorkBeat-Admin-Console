## ADDED Requirements

### Requirement: A software activity alert names the programs
<!-- source: A21 · B37 -->
The page SHALL label `synthetic_input` "Activity from software, not a person". Its description SHALL give the 10 minutes it was found in, in company time, about how many minutes software made the input, the programs from `detail.synthetic_sources`, and, when `detail.unattributed_samples` is above 0, that some input came from a source WorkBeat could not see.

#### Scenario: A script kept the computer busy
- **WHEN** an alert has `detail` `{bucket_start: "2026-11-29T04:20:00Z", synthetic_samples: 12, synthetic_sources: [{source: "python3.11", events: 480}]}` and the company zone is Asia/Dhaka
- **THEN** the row reads that from 10:20 software made about 6 minutes of the input, by python3.11
