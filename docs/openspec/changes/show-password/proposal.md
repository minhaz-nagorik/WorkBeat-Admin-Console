## Why

People mistype passwords they cannot see, especially a new one of 10 or more characters. The sign-in,
password reset, invitation and change-password pages hide what is typed with no way to check it
(product owner, 3 Dec 2026).

## What Changes

- Each password field on the sign-in, password reset, invitation and change-password pages stays
  hidden by default and gets a button that shows or hides what was typed (A28). The Slack webhook
  field in company settings is not a password and is left as it is.

## Capabilities

### New Capabilities

- `password-visibility`: the show / hide control on password fields.
