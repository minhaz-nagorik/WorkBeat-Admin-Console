/** 5400 → "1h 30m", 300 → "5m". */
export function hm(seconds: number): string {
  const m = Math.round(seconds / 60), h = Math.floor(m / 60);
  return h ? `${h}h ${String(m % 60).padStart(2, '0')}m` : `${m}m`;
}

/** Windows clock alerts' detail.offset_seconds (PC minus server): 3720 → "PC clock 1 h 2 min ahead". */
export function clockGap(offset: unknown): string | null {
  if (typeof offset !== 'number' || !Number.isFinite(offset) || offset === 0) return null;
  const m = Math.max(1, Math.round(Math.abs(offset) / 60)), h = Math.floor(m / 60);
  return `PC clock ${h ? `${h} h${m % 60 ? ` ${m % 60} min` : ''}` : `${m} min`} ${offset > 0 ? 'ahead' : 'behind'}`;
}

/** 0.423 → "42%". */
export const pct = (x: number) => `${Math.round(x * 100)}%`;

/** "Ada Lovelace" → "AL". */
export const initials = (n: string) => n.split(/\s+/).filter(Boolean).map((p) => p[0]).slice(0, 2).join('').toUpperCase();
