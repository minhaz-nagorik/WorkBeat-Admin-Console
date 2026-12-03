## Purpose

How a person checks the password they typed on the pages where they sign in or choose a password.

## ADDED Requirements

### Requirement: A typed password is hidden until shown
<!-- source: A28 · A11 · product owner 3 Dec 2026 -->
The password fields on the sign-in, password reset, invitation and change-password pages SHALL hide what is typed when the page opens. Each MUST have a keyboard-reachable button labelled "Show password" that shows it as text, then "Hide password" that hides it again. Showing MUST NOT change what is sent.

#### Scenario: The page opens
- **WHEN** a person opens the sign-in page and types a password
- **THEN** the characters are hidden

#### Scenario: The person checks it
- **WHEN** they press "Show password"
- **THEN** the password is shown as text and the button reads "Hide password"

#### Scenario: The person hides it again
- **WHEN** they press "Hide password"
- **THEN** the characters are hidden again
