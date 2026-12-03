## MODIFIED Requirements

### Requirement: The report shows time, activity and productivity
<!-- source: D1 · A31 · backend `usage-reports` · Prototype "Employee → Report" -->
The report SHALL show summary cards (tracked time, activity percent, productive and unproductive share of categorized time, that is of productive + neutral + unproductive seconds, as the Overview split, so a share never passes 100%) from `/v1/reports/activity` and `/productivity`, an hour-of-day chart of tracked minutes with the active part, top applications from `/reports/apps` and top websites from `/reports/websites` coloured by category, and no breakdown table by day, week or month. With comparison on, each card MUST show the change versus the previous period.

#### Scenario: No breakdown table
- **WHEN** the reader opens the Report tab for Last 30 days
- **THEN** no per-day, per-week or per-month table is shown

#### Scenario: Activity shown beside time
- **WHEN** an employee had 7 h tracked with 62% activity
- **THEN** the cards show 7 h tracked and 62% activity, and idle time is not subtracted

#### Scenario: Website time outgrows tracked time
- **WHEN** `/productivity` returns 5,400 s productive, 1,800 s neutral, 0 s unproductive and 3,600 s tracked
- **THEN** the Productive card shows 75%, not 150%
