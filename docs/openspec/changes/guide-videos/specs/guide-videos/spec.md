## Purpose

Admins learn WorkBeat from a short video of what their role can do.

## ADDED Requirements

### Requirement: The role's guide videos are on its landing page
<!-- source: A2 · A6 · D41 -->
The Overview and the staff Companies page SHALL show a collapsed "How-to videos" card listing every guide from `GET /v1/guides` as a button labelled with its `title`, and one native video player with controls that plays the chosen guide's `url` (the first by default). The signed `url` MUST NOT be logged, stored in browser storage or put in the page's address. When the list is empty or the call fails, the card MUST NOT render.

#### Scenario: A Company Admin opens the Overview
- **WHEN** `GET /v1/guides` returns the `company-admin` guide
- **THEN** the Overview shows the card, and opening it plays the video

#### Scenario: Choosing an install video
- **WHEN** the list also has the install guides and the admin presses "Install WorkBeat on Windows"
- **THEN** the player switches to that video

#### Scenario: A Manager opens the Overview
- **WHEN** `GET /v1/guides` returns an empty list
- **THEN** no guide card is shown

#### Scenario: Staff
- **WHEN** a super_admin opens Companies
- **THEN** the card plays the `workbeat-admin` guide
