// Small pure helpers: currency, relative time, verdict classes. No DOM here.

export const money = (n) =>
  n == null ? '—' : '$' + Number(n).toLocaleString('en-US', {
    minimumFractionDigits: Number(n) % 1 ? 2 : 0,
    maximumFractionDigits: 2,
  });

// "3h ago" style stamp from an ISO timestamp, relative to `now` (default: load time).
export function ago(iso, now = Date.now()) {
  const t = Date.parse(iso);
  if (Number.isNaN(t)) return 'recently';
  const mins = Math.max(1, Math.round((now - t) / 60000));
  if (mins < 60) return mins + 'm ago';
  const hrs = Math.round(mins / 60);
  if (hrs < 36) return hrs + 'h ago';
  return Math.round(hrs / 24) + 'd ago';
}

// Map a verdict key to a short human label + CSS class.
const VERDICT_META = {
  true_low:  { label: 'TRUE LOW',  cls: 'v-true' },
  strong:    { label: 'STRONG',    cls: 'v-strong' },
  routine:   { label: 'ROUTINE',   cls: 'v-routine' },
  weak:      { label: 'WEAK',      cls: 'v-weak' },
  unverified:{ label: 'UNVERIFIED',cls: 'v-unver' },
};
export const verdictMeta = (key) => VERDICT_META[key] ?? { label: key, cls: 'v-routine' };
