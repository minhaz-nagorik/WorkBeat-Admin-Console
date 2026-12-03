## MODIFIED Requirements

### Requirement: Download and copy steps are marked by doing them
<!-- source: backend `configure-company` -->
The "Download WorkBeat Setup" step SHALL open `https://tryworkbeat.com/#download` (where the setup kits are) in a new tab and call `POST /v1/company/setup/steps` with `step` `download_downloader`; copying or revealing the licence key SHALL call it with `copy_license_key`. A failed mark MUST NOT block opening the page or the copy.

#### Scenario: Copying the key
- **WHEN** the admin copies the licence key
- **THEN** the copy-key step is ticked

#### Scenario: Going to the download
- **WHEN** the admin clicks "Download WorkBeat Setup" on the checklist
- **THEN** the landing page's download section opens in a new tab and the download step is ticked

### Requirement: Device steps follow the devices
<!-- source: backend `configure-company` · A5 -->
"Install the first device" and "First device seen" SHALL come only from the API's `done` values and refresh with the page's polling, so the first heartbeat ticks the last step without a reload. "Install the first device" MUST link to the install videos on the Overview (`/overview#guides`) and "First device seen" to Devices.

#### Scenario: The first heartbeat
- **WHEN** the first device sends its first heartbeat while the admin has Deployment open
- **THEN** "First device seen" is ticked within 1 minute
