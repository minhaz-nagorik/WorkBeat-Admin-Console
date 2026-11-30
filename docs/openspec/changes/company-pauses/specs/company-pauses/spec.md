## Purpose

Where a user pauses monitoring on every company computer at once, and how everyone sees that it is paused.

## ADDED Requirements

### Requirement: A pause for the whole company is scheduled from the console
<!-- source: B38 · A7 · A9 -->
Company settings SHALL show a "Pause monitoring for everyone" card to a Company Admin, and Employees MUST offer "Pause everyone" to anyone who can edit employees. Both MUST list the company's pauses and let the user schedule, extend, end or cancel one, in company time, saying what ending or cancelling does before it does it.

#### Scenario: Pause for a public holiday
- **WHEN** a Company Admin schedules tomorrow with reason Public holiday
- **THEN** the card lists the pause as Scheduled with its start and end in company time

#### Scenario: A member pauses everyone
- **WHEN** a member who can edit employees schedules a company pause
- **THEN** the dialog says it was sent for approval and the pause shows under Waiting for approval

#### Scenario: An overlapping company pause
- **WHEN** a user schedules a company pause that overlaps another company pause
- **THEN** the form says it overlaps another company-wide pause and nothing is scheduled

### Requirement: Everyone sees a company pause
<!-- source: B38 · A9 -->
While `company_pause` in `GET /v1/company/status` is set, every page SHALL show a banner saying monitoring is paused for everyone until its end, or will pause from its start to its end, with the reason. It MUST link to where the user can change it, when the user can.

#### Scenario: A pause in force
- **WHEN** a company pause for an office closure runs until 16:00
- **THEN** every page reads "Monitoring is paused for everyone (Office closure) until 16:00"

#### Scenario: A user who cannot change it
- **WHEN** a user without the right to edit employees opens a page during a company pause
- **THEN** the banner shows with no link
