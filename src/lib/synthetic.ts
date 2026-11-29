// The synthetic_input alert's description (alerts-feed-page, A21, backend B37). The agent samples input
// every 30 seconds, so samples / 2 is minutes; the alert's detail carries samples, not minutes.
import { when } from './time.ts';

const SAMPLE_SECONDS = 30;

type Detail = { bucket_start?: unknown; synthetic_samples?: unknown; unattributed_samples?: unknown; synthetic_sources?: unknown };

export function describeSynthetic(d: Detail, tz: string, now = new Date()): string {
  const n = (v: unknown) => (typeof v === 'number' && v > 0 ? v : 0);
  const names = Array.isArray(d.synthetic_sources)
    ? d.synthetic_sources.map((s) => (s && typeof s.source === 'string' ? s.source : null)).filter((s): s is string => !!s)
    : [];
  const minutes = Math.max(1, Math.round((n(d.synthetic_samples) * SAMPLE_SECONDS) / 60));
  const from = typeof d.bucket_start === 'string' ? `in the 10 minutes from ${when(d.bucket_start, tz, now)}, ` : '';
  const parts: string[] = [];
  if (n(d.synthetic_samples))
    parts.push(`${from}software, not a person, made about ${minutes} minute${minutes === 1 ? '' : 's'} of keyboard or mouse input${names.length ? `, by ${names.join(', ')}` : ''}. That time is not counted as activity.`);
  // Unattributed input still counts as activity (B37): its origin is unknown.
  if (n(d.unattributed_samples))
    parts.push(`${parts.length ? '' : from}some input came from a source WorkBeat could not see, so it may be software too.`);
  if (!parts.length) return 'Software, not a person, used the keyboard or mouse.';
  return parts.map((p) => p[0].toUpperCase() + p.slice(1)).join(' ');
}
