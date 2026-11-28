// Detail view: full-page modal for one deal (opened via #deal/<id> hash route).
// Shows the verdict + WHY, side-by-side store comparison, prices, provenance.

import { money, ago, verdictMeta } from './format.js';
import { storeComparison } from './compare.js';

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// One-line verdict reasoning, built from the data the check actually produced.
export function verdictWhy(d) {
  const v = d.verdict;
  const was = d.was != null ? `the ${money(d.was)} list price` : 'its list price';
  const at = d.store === 'Various (see listing)' ? 'across retailers' : `at ${d.store}`;
  if (v === 'true_low')
    return `${d.pct}% below ${was} — the deepest discount we verified ${at}, and the sale price beats every comparable listing we found.`;
  if (v === 'strong')
    return `${d.pct}% below ${was} — a genuinely good cut for this category, though we saw marginally deeper offers elsewhere.`;
  if (v === 'routine')
    return `${d.pct}% off ${at} is a routine seasonal discount — around the level this product usually drops to.`;
  if (v === 'weak')
    return `Only ${d.pct}% off ${at} — we've seen it cheaper before, so this is not a real Black Friday win.`;
  return `Could not verify the usual price for this listing — treat the ${d.pct}% figure with caution until you check price history yourself.`;
}

export function detailHTML(d, all, now) {
  const v = verdictMeta(d.verdict);
  const rows = storeComparison(d, all);
  const best = rows[0];
  const compRows = rows.map((r) => `
    <div class="cmp-row${r.self ? ' self' : ''}${best.id === r.id ? ' best' : ''}">
      <span class="cmp-store">${esc(r.self ? d.store : r.store)}${r.self ? ' <span class="cmp-you">this deal</span>' : ''}</span>
      <span class="cmp-price">${money(r.sale)}</span>
      <span class="cmp-pct">${r.pct != null ? '−' + r.pct + '%' : '—'}</span>
      <span class="cmp-flag">${best.id === r.id ? 'BEST' : ''}</span>
    </div>`).join('');
  const compBlock = rows.length > 1 ? `
    <h3 class="sec-title">Same product at other stores — cheapest first</h3>
    <div class="cmp">${compRows}</div>
    <p class="cmp-note">${rows.length} stores carry this product. Prices are as of our ${ago(d.checked, now)} check — stores may have moved since.</p>`
    : `<p class="cmp-note solo">Unique listing — we found no other store carrying this exact product in today's sweep.</p>`;
  return `
  <div class="modal-card" role="dialog" aria-modal="true" aria-labelledby="dlg-title">
    <div class="modal-head">
      <span class="badge big ${d.verdictCls}">${esc(d.verdictLabel)}</span>
      <span class="score big-score">
        <span class="score-bar" aria-hidden="true"><span class="score-fill" style="width:${d.score}%"></span></span>
        <span class="score-num">${d.score}/100 deal score</span>
      </span>
      <a class="close" href="#/" aria-label="Back to all deals">✕ Close</a>
    </div>
    <h2 class="detail-title" id="dlg-title">${esc(d.title)}</h2>
    <div class="detail-prices">
      <span class="now xl">${money(d.sale)}</span>
      ${d.was != null ? `<span class="was xl-was">was ${money(d.was)}</span>` : ''}
      <span class="pct xl-pct">−${d.pct}%</span>
    </div>
    ${d.coupon ? `<p class="coupon big">Coupon at checkout: <strong>${esc(d.coupon)}</strong></p>` : ''}
    <div class="why">
      <p class="why-head">Why this verdict</p>
      <p class="why-txt">${esc(verdictWhy(d))}</p>
    </div>
    ${compBlock}
    ${d.desc ? `<p class="desc">${esc(d.desc)}</p>` : ''}
    <div class="prov">
      <span class="prov-item">Source: <strong>${esc(d.source)}</strong></span>
      <span class="prov-item">Checked: <strong>${ago(d.checked, now)}</strong></span>
      <span class="prov-item">Published: <strong>${ago(d.pubDate, now)}</strong></span>
      <span class="prov-item">Category: <strong>${esc(d.category)}</strong></span>
    </div>
    <a class="open big-open" href="${esc(d.url)}" target="_blank" rel="noopener nofollow">Open Deal at ${esc(d.store)} ↗</a>
    <p class="fineprint">Store page is the final word — Black Friday prices move fast.</p>
  </div>`;
}

export function openDetail(el, deal, all, now) {
  el.hidden = false;
  el.innerHTML = detailHTML(deal, all, now);
  document.body.style.overflow = 'hidden';
}

export function closeDetail(el) {
  el.hidden = true;
  el.innerHTML = '';
  document.body.style.overflow = '';
}
