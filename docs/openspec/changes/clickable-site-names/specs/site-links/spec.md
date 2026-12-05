## ADDED Requirements

### Requirement: Website names in policy lists open the site in a new tab
<!-- source: product owner 5 Dec 2026 -->
The Block list rules and private-site chips, Productivity rules rows for websites, and WorkBeat's private sites (staff) SHALL show each website name as a link to `https://` plus the stored name, opening in a new tab with `rel="noopener noreferrer"`. The link MUST say, to screen readers and with a visible mark, that it opens a new tab. Admins MUST still enter just the website.

#### Scenario: Open a blocked site
- **WHEN** an admin clicks `facebook.com` on the Block list
- **THEN** `https://facebook.com` opens in a new tab and the console stays open

#### Scenario: A rule for part of a site
- **WHEN** an older rule `youtube.com/shorts` is listed
- **THEN** it links to `https://youtube.com/shorts`

### Requirement: Only websites become links
<!-- source: product owner 5 Dec 2026 · A11 -->
App names, and any name that is not a plain website or website-and-path, SHALL stay plain text. On a private-site chip only the name MUST be the link; the remove button MUST stay a separate control.

#### Scenario: An app rule
- **WHEN** Productivity rules lists the app `Microsoft Word`
- **THEN** it is plain text

#### Scenario: A chip
- **WHEN** an admin tabs through a private-site chip
- **THEN** the site link and the remove button are reached one after the other, each with its own label
