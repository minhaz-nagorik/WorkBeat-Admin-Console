## ADDED Requirements

### Requirement: An uninstall reads as its own alert
<!-- source: A22 · Mac CHANGELOG 129 · Windows S107 -->
A `config_changed` alert whose `detail.reason` is `uninstalled` SHALL be titled "Uninstalled with the token" and say that WorkBeat was removed with the company's uninstall token and its seat is free. One whose reason is `uninstall_attempt` SHALL be titled "Uninstall tried without the token" and say that nothing was removed. Any other `config_changed` alert SHALL keep "WorkBeat settings edited".

#### Scenario: IT uninstalls a Mac with the token
- **WHEN** the feed holds a `config_changed` alert with detail `{"reason": "uninstalled"}`
- **THEN** its row reads "Uninstalled with the token" with that description

#### Scenario: A settings change
- **WHEN** a `config_changed` alert has detail `{"reason": "store_reset"}`
- **THEN** its row still reads "WorkBeat settings edited"
