// Store comparison: group deals that are plausibly the same product at
// different stores. Matching = same first two title words (brand + line, e.g.
// "Metabo HPT", "Michael Kors") AND a different store, which catches the real
// cross-retailer pairs in the dataset without over-merging generic titles.

const normTitle = (t) => String(t ?? '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const normStore = (s) => normTitle(s).replace(/\b(sale|outlet|mix and match|for)\b/g, '').trim() || normTitle(s);
const GENERIC = new Set(['various see listing']);

// First two title words as the product-line key ("metabo hpt", "michael kors").
export function productKey(title) {
  return normTitle(title).split(' ').slice(0, 2).join(' ');
}

// All deals (other than `deal`) for the same product line at a different store.
export function otherStores(deal, all) {
  const key = productKey(deal.title);
  if (!key) return [];
  return all
    .filter((d) => d.id !== deal.id
      && productKey(d.title) === key
      && normStore(d.store) !== normStore(deal.store))
    .sort((a, b) => (a.sale ?? 1e9) - (b.sale ?? 1e9));
}

// One comparison table: every listing for this product line, cheapest first.
export function storeComparison(deal, all) {
  return [{ ...deal, self: true }, ...otherStores(deal, all).map((d) => ({ ...d, self: false }))]
    .sort((a, b) => (a.sale ?? 1e9) - (b.sale ?? 1e9));
}

// Distinct stores carrying this product line (1 = unique to this store).
export function storeCount(deal, all) {
  const s = normStore(deal.store);
  const set = new Set(GENERIC.has(s) ? 'generic' : s);
  for (const d of otherStores(deal, all)) {
    const ds = normStore(d.store);
    set.add(GENERIC.has(ds) ? 'generic' : ds);
  }
  return set.size;
}

// Top N deals by score, deduped per product line so the strip doesn't repeat items.
export function topPicks(deals, n = 6) {
  const seen = new Set();
  const picks = [];
  for (const d of [...deals].sort((a, b) => b.score - a.score || b.pct - a.pct)) {
    const key = productKey(d.title);
    if (seen.has(key)) continue;
    seen.add(key);
    picks.push(d);
    if (picks.length >= n) break;
  }
  return picks;
}
