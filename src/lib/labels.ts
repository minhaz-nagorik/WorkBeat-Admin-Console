// The one label map for every API enum shown to a person (A4, rule 6). Unknown values read "Other".
// Add a map inside MAPS; keep each area's maps under its own comment.
const MAPS = {
  role: { company_admin: 'Company Admin', member: 'Team member', super_admin: 'WorkBeat staff' },
  perm: {
    reports: 'Reports, activity and screenshots', 'employees.view': 'See employees', 'employees.edit': 'Change employees',
    'devices.view': 'See computers', 'devices.edit': 'Release computers', 'alerts.view': 'See alerts', 'alerts.edit': 'Resolve alerts',
    'policy.view': 'See block list and productivity rules', 'policy.edit': 'Change block list and productivity rules', deployment: 'Install WorkBeat (Deployment page, licence key, uninstall token)',
  },
  companyStatus: { trial: 'Trial', active: 'Active', suspended: 'Suspended', expired: 'Expired' },
  alert: {
    hosts_modified: 'Website blocking changed', offline: 'Computer offline', process_restart: 'WorkBeat was closed',
    permission_revoked: 'Permission turned off', clock_tampered: 'Time changed',
    config_changed: 'WorkBeat settings edited', duplicate_device_id: 'Possible duplicate computer',
    synthetic_input: 'Activity from software, not a person', phone_file_access: 'Phone connected while storage is blocked',
  },
  // config_changed alerts by detail.reason (A23; the agents send many kinds as one type). Uninstall wording: A22
  configReason: {
    uninstall_attempt: 'Uninstall tried without the token', uninstalled: 'Uninstalled with the token', service_stopped: 'WorkBeat service stopped',
    service_deleted: 'WorkBeat service removed', service_key_changed: 'WorkBeat service changed', service_disabled: 'WorkBeat service disabled',
    app_removed: 'WorkBeat file deleted', config_file: 'WorkBeat settings edited', store_reset: 'WorkBeat data deleted',
    browser_policy_changed: 'Browser blocking changed', firewall_filters_removed: 'Website blocking removed', sip_disabled: 'Mac protection turned off',
  },
  // devices
  setupStep: { download_downloader: 'Download WorkBeat Setup', copy_license_key: 'Copy the licence key', install_first_device: 'Install the first device', first_device_seen: 'First device seen' },
  grant: { granted: 'Allowed', pending: 'Waiting for the employee', denied: 'Not allowed', unreadable: "Can't read" },
  permission: { granted: 'Allowed', pending: 'Not yet allowed', denied: 'Not yet allowed', unreadable: 'Not yet allowed' },
  helper: { running: 'Running', restarting: 'Restarting', not_running: 'Not running', no_session: 'Nobody signed in' },
  blocking: { applied: 'Working', degraded: 'Partly working', off: 'Off' },
  dropReason: { store_full: 'Storage full', too_old: 'Too old to send', app_sessions: 'App use', url_visits: 'Website visits', activity: 'Activity', idle: 'Idle time', screenshots: 'Screenshots' },
  macPermission: { screen_recording: 'Screen Recording', accessibility: 'Accessibility', automation: 'Automation', input_monitoring: 'Input Monitoring' },
  deviceStatus: { online: 'Online', offline: 'Offline', released: 'Released', uninstalled: 'Uninstalled' },
  badge: { outdated: 'Outdated', permission_pending: 'Permission pending', browser_access_pending: 'Browser access pending', paused: 'Paused', open_alert: 'Open alert' },
  os: { macos: 'macOS', windows: 'Windows' },
  // control-usb-devices
  usbKind: { storage: 'Storage', phone: 'Phone or tablet', input: 'Keyboard or mouse', hub: 'Hub', audio_video: 'Audio or video', network: 'Network adapter', other: 'Other' },
  usbBus: { usb: 'USB', other: 'Not on USB' },
  devChoice: { follow: 'Follow department', yes: 'Yes', no: 'No' },
  // employees
  presence: { active: 'Active', idle: 'Idle', offline: 'Offline', paused: 'Monitoring paused', no_device: 'No device' },
  pauseReason: { annual_leave: 'Annual leave', sick_leave: 'Sick leave', personal: 'Personal time', offsite_training: 'Off-site or training', other: 'Other' },
  importReason: {
    name_required: 'Name is missing', email_invalid: 'Email is missing or not valid', email_repeated: 'Email is used on more than one line',
    email_exists: 'An employee with this email already exists', manager_unknown: 'Manager email is not a manager in your company',
    // import-policy-lists
    type_invalid: 'Type is not one of the allowed values', pattern_required: 'App or website is missing',
    pattern_invalid: 'Not a valid website name, like example.com', category_invalid: 'Count as must be productive, neutral or unproductive',
    department_invalid: 'Department is longer than 200 characters', reason_too_long: 'Reason is longer than 500 characters',
    private_already: 'WorkBeat already keeps this site private', repeated: 'This entry is on more than one line', exists: 'This entry is already on the list',
    // department-block-rules
    scope_mixed: 'This website is blocked for the whole company on one line and for departments on another, or already is',
    department_unknown: 'No employee is in this department yet',
  },
  companyPauseReason: { public_holiday: 'Public holiday', company_event: 'Company event', office_closure: 'Office closure', other: 'Other' },
  pauseState: { scheduled: 'Scheduled', active: 'Active now', ended: 'Ended', cancelled: 'Cancelled' },
  interval: { 0: 'Off', 600: 'Every 10 minutes', 1800: 'Every 30 minutes', 3600: 'Every 60 minutes' },
  // reports
  period: { day: 'Day', week: 'Week', month: 'Month' },
  category: { productive: 'Productive', neutral: 'Neutral', unproductive: 'Unproductive' },
  // policies
  ruleType: { domain: 'Website', url: 'Web address', regex: 'Pattern' },
  matchType: { app: 'App', domain: 'Website' },
  // company
  tier: { off: 'Off', light: 'Light', standard: 'Standard', intensive: 'Intensive' },
  plan: { starter: 'Starter', growth: 'Growth', enterprise: 'Enterprise' },
  domainStatus: { pending: 'Waiting for WorkBeat approval', active: 'Active', failed: 'Not approved' },
  // staff
  suspendedReason: { staff: 'By WorkBeat', payment_failed: 'Payment failed' },
  product: { agent: 'WorkBeat agent', downloader: 'WorkBeat Setup' },
} as const;

export type LabelKind = keyof typeof MAPS;

export function label(kind: LabelKind, value: string | null | undefined): string {
  return (MAPS[kind] as Record<string, string>)[value ?? ''] ?? 'Other';
}

/** [value, label] pairs of a map, for selects and filters. */
export const options = (kind: LabelKind) => Object.entries(MAPS[kind]) as [string, string][];

/** The known detail.reason of a config_changed alert, else null (no reason, unknown reason or another type). */
export function alertReason(a: { event_type: string; detail?: Record<string, unknown> | null }): string | null {
  const r = a.event_type === 'config_changed' ? a.detail?.reason : null;
  return typeof r === 'string' && Object.hasOwn(MAPS.configReason, r) ? r : null;
}

/** An alert's name: its reason for config_changed when known, else its type. */
export const alertLabel = (a: { event_type: string; detail?: Record<string, unknown> | null }) => {
  const r = alertReason(a);
  return r ? label('configReason', r) : label('alert', a.event_type);
};
