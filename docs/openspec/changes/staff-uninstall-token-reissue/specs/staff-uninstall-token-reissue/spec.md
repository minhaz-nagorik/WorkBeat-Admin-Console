## Purpose

WorkBeat staff replace a company's uninstall token from the Licences page.

## ADDED Requirements

### Requirement: Staff reissue an uninstall token
<!-- source: B39 · A6 · A7 · D41 -->
The staff Licences and tokens page SHALL offer "Reissue uninstall token" on each company. Before it acts, a confirm MUST say that each computer accepts only the new token once it next checks in, and that a computer that is off, offline or paused accepts the old one until then. The new token MUST be shown once, kept only in the dialog's state, and never stored in the browser.

#### Scenario: Reissue
- **WHEN** a staff member confirms "Reissue uninstall token" for a company
- **THEN** the dialog shows the new `wbu_` token once with a Copy button and says it was emailed to the company's admins

#### Scenario: Cancel
- **WHEN** a staff member presses Cancel in the confirm
- **THEN** nothing is sent and the token is unchanged

### Requirement: Only staff see the action
<!-- source: B39 · D41 -->
No company page SHALL offer to reissue the uninstall token; company admins MUST only reveal it on Deployment.

#### Scenario: A company admin
- **WHEN** a company admin opens Deployment
- **THEN** they can reveal the uninstall token but there is no reissue action
