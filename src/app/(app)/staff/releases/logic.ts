// Pure release rules for the Agent releases page (agent-releases spec). Tested in logic.test.ts.
export type Release = {
  id: string; product: 'agent' | 'downloader'; platform: 'macos' | 'windows';
  version: string; min_supported: string; sha256: string; signature: string | null; size_bytes: number;
  release_notes: string | null; released_at: string;
};

export const VERSION = /^\d+\.\d+\.\d+$/;

/** Compare `x.y.z` strings numerically. */
export function cmp(a: string, b: string): number {
  const x = a.split('.').map(Number), y = b.split('.').map(Number);
  for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) - (y[i] || 0);
  return 0;
}

/** Current = newest release of its product and platform; every older one is Replaced (only the newest is supported). */
export function state(r: Release, rs: Release[]): 'Current' | 'Replaced' {
  const newer = rs.some((o) => o.product === r.product && o.platform === r.platform && cmp(o.version, r.version) > 0);
  return newer ? 'Replaced' : 'Current';
}

/** The newest agent version of a platform, or null before its first release. */
export function current(rs: Release[], platform: string): string | null {
  return rs.filter((r) => r.product === 'agent' && r.platform === platform)
    .reduce<string | null>((m, r) => (!m || cmp(r.version, m) > 0 ? r.version : m), null);
}

/** Field errors of the publish form, before anything is sent (A26), given the platform's current version (B41). */
export function check(f: { platform: string; version: string }, now: string | null = null) {
  const e: Record<string, string> = {};
  if (!['macos', 'windows'].includes(f.platform)) e.platform = 'Pick macOS or Windows.';
  if (!VERSION.test(f.version.trim())) e.version = 'Use the form 1.2.3.';
  else if (now && cmp(f.version.trim(), now) <= 0) e.version = `Use a version above ${now}, the current release.`;
  return e;
}
