## ADDED Requirements

### Requirement: An uninstall reads as its own alert
<!-- source: A22 · A23 · Mac CHANGELOG 129 · Windows S107 -->
A `config_changed` alert whose `detail.reason` is `uninstalled` SHALL be titled "Uninstalled with the token" and say that WorkBeat was removed with the company's uninstall token and its seat is free. One whose reason is `uninstall_attempt` SHALL be titled "Uninstall tried without the token" and say that nothing was removed.

#### Scenario: IT uninstalls a Mac with the token
- **WHEN** the feed holds a `config_changed` alert with detail `{"reason": "uninstalled"}`
- **THEN** its row reads "Uninstalled with the token" with that description

### Requirement: Other settings alerts keep their own names
<!-- source: A22 · A23 -->
Any other `config_changed` alert SHALL read by its own reason (A23), and one with no known reason SHALL keep "WorkBeat settings edited".

#### Scenario: A settings change with no known reason
- **WHEN** a `config_changed` alert has detail `{"path": "/Library/LaunchDaemons/io.workbeat.agent.plist"}`
- **THEN** its row still reads "WorkBeat settings edited"
