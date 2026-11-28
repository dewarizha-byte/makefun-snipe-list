// Pure filtering + sorting for the deal list. No DOM.

export const SORTS = {
  score:    (a, b) => b.score - a.score || b.pct - a.pct,
  discount: (a, b) => b.pct - a.pct || b.score - a.score,
  price:    (a, b) => (a.sale ?? 1e9) - (b.sale ?? 1e9),
  newest:   (a, b) => Date.parse(b.pubDate || 0) - Date.parse(a.pubDate || 0),
};

export function applyFilters(deals, f) {
  const q = f.q.trim().toLowerCase();
  const terms = q ? q.split(/\s+/) : [];
  return deals.filter((d) => {
    if (f.category && d.category !== f.category) return false;
    if (f.store && d.store !== f.store) return false;
    if (f.verdict && d.verdict !== f.verdict) return false;
    if (f.minPct && d.pct < f.minPct) return false;
    if (terms.length) {
      const hay = (d.title + ' ' + d.store + ' ' + d.category + ' ' + (d.desc || '')).toLowerCase();
      return terms.every((t) => hay.includes(t));
    }
    return true;
  });
}

export function sortDeals(deals, mode) {
  const fn = SORTS[mode] ?? SORTS.score;
  return [...deals].sort(fn);
}
