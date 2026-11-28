// SNIPE LIST — boot: wire filters to state, render the grid, top picks and detail modal.
import { DEALS, CATEGORIES, STORES, CHECKED_AT } from './data/deals.js';
import { applyFilters, sortDeals } from './lib/filters.js';
import { renderGrid, renderPicks } from './lib/render.js';
import { openDetail, closeDetail } from './lib/detail.js';
import { topPicks } from './lib/compare.js';
import { ago, verdictMeta } from './lib/format.js';

// Precompute display fields once (kept out of the data module so it stays pure data).
const now = Date.now();
const deals = DEALS.map((d) => {
  const v = verdictMeta(d.verdict);
  return {
    ...d,
    _cls: v.cls,
    _saleTxt: money(d.sale),
    _wasTxt: d.was != null ? 'was ' + money(d.was) : '',
    _ago: ago(d.checked, now),
  };
});
function money(n) {
  return n == null ? '—' : '$' + Number(n).toLocaleString('en-US', {
    minimumFractionDigits: Number(n) % 1 ? 2 : 0, maximumFractionDigits: 2,
  });
}

const state = { q: '', category: '', store: '', verdict: '', minPct: 0, sort: 'score' };

const $ = (id) => document.getElementById(id);
const grid = $('grid');
const count = $('count');
const empty = $('empty');
const modal = $('modal');
const picksEl = $('picks');

function fillSelect(sel, items, label) {
  sel.innerHTML = `<option value="">${label}</option>` +
    items.map((s) => `<option value="${s.replace(/"/g, '&quot;')}">${s}</option>`).join('');
}
fillSelect($('f-category'), CATEGORIES, 'All categories');
fillSelect($('f-store'), STORES, 'All stores');
$('f-verdict').innerHTML = `
  <option value="">All verdicts</option>
  <option value="true_low">🔥 TRUE LOW</option>
  <option value="strong">✅ STRONG</option>
  <option value="routine">⚠️ ROUTINE</option>
  <option value="weak">❌ WEAK</option>
  <option value="unverified">🔍 UNVERIFIED</option>`;

// Hero: bold live counter (main number) + secondary facts.
$('live-count').textContent = String(DEALS.length);
$('hero-meta').textContent =
  `${CATEGORIES.length} categories · ${STORES.length} stores · last sweep ${ago(CHECKED_AT, now)}`;

// Top picks strip: 6 best-scoring unique products.
renderPicks(picksEl, topPicks(deals, 6).map((d) => ({
  ...d, verdictCls: d._cls, saleTxt: d._saleTxt,
})), (iso) => ago(iso, now));

function update() {
  const shown = sortDeals(applyFilters(deals, state), state.sort);
  renderGrid(grid, shown, deals, (iso) => ago(iso, now));
  count.textContent = `Showing ${shown.length} of ${deals.length} deals`;
  empty.hidden = shown.length > 0;
  grid.hidden = shown.length === 0;
}

// ---- detail modal via hash route #deal/<id> --------------------------------
function route() {
  const m = location.hash.match(/^#\/?deal\/(.+)$/);
  if (m) {
    const d = deals.find((x) => x.id === decodeURIComponent(m[1]));
    if (d) { openDetail(modal, d, deals, now); return; }
  }
  closeDetail(modal);
}
window.addEventListener('hashchange', route);

// Escape closes the modal (and resets the hash back to the list).
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !modal.hidden) location.hash = '#/';
});

$('q').addEventListener('input', (e) => { state.q = e.target.value; update(); });
$('sort').addEventListener('change', (e) => { state.sort = e.target.value; update(); });
$('f-category').addEventListener('change', (e) => { state.category = e.target.value; update(); });
$('f-store').addEventListener('change', (e) => { state.store = e.target.value; update(); });
$('f-verdict').addEventListener('change', (e) => { state.verdict = e.target.value; update(); });
$('f-pct').addEventListener('input', (e) => {
  state.minPct = Number(e.target.value);
  $('pct-out').textContent = state.minPct ? state.minPct + '%+' : 'any';
  update();
});
$('reset').addEventListener('click', () => {
  Object.assign(state, { q: '', category: '', store: '', verdict: '', minPct: 0, sort: 'score' });
  $('q').value = ''; $('sort').value = 'score'; $('f-category').value = '';
  $('f-store').value = ''; $('f-verdict').value = ''; $('f-pct').value = 0;
  $('pct-out').textContent = 'any';
  update();
});

update();
route();
