// SNIPE LIST — boot: wire filters to state, render the grid.
import { DEALS, CATEGORIES, STORES, CHECKED_AT } from './data/deals.js';
import { applyFilters, sortDeals } from './lib/filters.js';
import { renderGrid } from './lib/render.js';
import { money, ago, verdictMeta } from './lib/format.js';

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

const state = { q: '', category: '', store: '', verdict: '', minPct: 0, sort: 'score' };

const $ = (id) => document.getElementById(id);
const grid = $('grid');
const count = $('count');
const empty = $('empty');

function fillSelect(sel, items, label) {
  sel.innerHTML = `<option value="">${label}</option>` +
    items.map((s) => `<option value="${s.replace(/"/g, '&quot;')}">${s}</option>`).join('');
}
fillSelect($('f-category'), CATEGORIES, 'All categories');
fillSelect($('f-store'), STORES, 'All stores');
$('f-verdict').innerHTML = `
  <option value="">All verdicts</option>
  <option value="true_low">🔥 TRUE LOW</option>
  <option value="strong">STRONG</option>
  <option value="routine">ROUTINE</option>
  <option value="weak">WEAK</option>
  <option value="unverified">UNVERIFIED</option>`;

$('hero-meta').textContent =
  `${DEALS.length} deals · priced ${ago(CHECKED_AT, now)} · ${CATEGORIES.length} categories · ${STORES.length} stores`;

function update() {
  const shown = sortDeals(applyFilters(deals, state), state.sort);
  renderGrid(grid, shown, deals, ago);
  count.textContent = `Showing ${shown.length} of ${deals.length} deals`;
  empty.hidden = shown.length > 0;
  grid.hidden = shown.length === 0;
}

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
