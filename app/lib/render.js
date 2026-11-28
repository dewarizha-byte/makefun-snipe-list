// DOM rendering: one deal card per deal + the "Top picks" strip. No logic beyond escaping.

import { storeCount } from './compare.js';

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

const scoreBar = (score) => `
  <span class="score" title="Deal score ${score}/100 — price history, discount depth and source confidence combined.">
    <span class="score-bar" aria-hidden="true"><span class="score-fill" style="width:${score}%"></span></span>
    <span class="score-num">${score}</span>
  </span>`;

export function cardHTML(d, all, ago, storeCountFn = storeCount) {
  const nStores = storeCountFn(d, all);
  const storesChip = nStores > 1
    ? `<a class="stores-chip" href="#deal/${esc(d.id)}" title="Compare prices across stores">${nStores} stores</a>` : '';
  return `
  <article class="card" data-id="${esc(d.id)}">
    <div class="head">
      <span class="badge ${d.verdictCls}">${esc(d.verdictLabel)}</span>
      ${scoreBar(d.score)}
    </div>
    <h2 class="title">${esc(d.title)}</h2>
    <p class="prices">
      <span class="now">${d.saleTxt}</span>
      <span class="was">${d.wasTxt}</span>
      <span class="pct">−${d.pct}%</span>
    </p>
    ${d.coupon ? `<p class="coupon">Coupon: <strong>${esc(d.coupon)}</strong></p>` : ''}
    <div class="foot">
      <a class="store" href="${esc(d.url)}" target="_blank" rel="noopener nofollow">${esc(d.store)} ↗</a>
      ${storesChip}
      <span class="chk">${ago(d.checked)}</span>
    </div>
    <div class="tags">
      <span class="tag-chip">${esc(d.category)}</span>
      <span class="src">via ${esc(d.source)}</span>
    </div>
    <div class="actions">
      <a class="open" href="${esc(d.url)}" target="_blank" rel="noopener nofollow">Open Deal ↗</a>
      <a class="detail-link" href="#deal/${esc(d.id)}">Details &amp; compare →</a>
    </div>
  </article>`;
}

export function renderGrid(el, deals, all, ago) {
  el.innerHTML = deals
    .map((d) => ({ ...d, verdictCls: d._cls, saleTxt: d._saleTxt, wasTxt: d._wasTxt }))
    .map((d) => cardHTML(d, all, ago))
    .join('');
}

// Mini card for the cover's "Top picks" strip (top 6 by deal score).
export function pickHTML(d, ago) {
  return `
  <a class="pick" href="#deal/${esc(d.id)}">
    <span class="badge ${d.verdictCls}">${esc(d.verdictLabel)}</span>
    <span class="pick-title">${esc(d.title.length > 74 ? d.title.slice(0, 72) + '…' : d.title)}</span>
    <span class="pick-prices"><span class="now">${d.saleTxt}</span><span class="pct">−${d.pct}%</span>
      <span class="pick-score">${d.score}</span></span>
  </a>`;
}

export function renderPicks(el, picks, ago) {
  el.innerHTML = picks.map((d) => ({ ...d, verdictCls: d._cls, saleTxt: d._saleTxt }))
    .map((d) => pickHTML(d, ago)).join('');
}
