## Purpose

Who sees the Deployment page with the licence key and uninstall token, and what replaces the Downloads page.

## ADDED Requirements

### Requirement: The deployment permission opens the Deployment page
<!-- source: A6 · D41 -->
The Deployment page SHALL be in the menu and open for a Company Admin and for a member whose role has `deployment`, with the same key, token, checklist and rollout. Any other member MUST NOT see it, and the API refusal MUST still apply.

#### Scenario: A deployment role
- **WHEN** a member with `deployment` signs in
- **THEN** the menu shows Deployment and the page reveals the licence key on request

#### Scenario: A role without it
- **WHEN** a member without `deployment` opens `/deployment`
- **THEN** the page is refused

### Requirement: There is no Downloads page
<!-- source: A14 -->
The console MUST NOT have a `/downloads` page or menu item.

#### Scenario: An old link
- **WHEN** anyone opens `/downloads`
- **THEN** the page is refused
