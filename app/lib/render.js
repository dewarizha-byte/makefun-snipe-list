// DOM rendering: one deal card per deal. No logic beyond escaping.

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// Which other stores carry the same (loosely matched) product title.
export function dupStores(deal, all) {
  const key = deal.title.toLowerCase().replace(/[^a-z0-9]+/g, ' ').slice(0, 40);
  if (!key) return [];
  const hits = [];
  for (const d of all) {
    if (d.id === deal.id) continue;
    if (d.title.toLowerCase().replace(/[^a-z0-9]+/g, ' ').startsWith(key.slice(0, 24))) hits.push(d);
  }
  return hits;
}

const scoreBar = (score) => `
  <span class="score" title="Deal score ${score}/100 — price history, discount depth and source confidence combined.">
    <span class="score-bar" aria-hidden="true"><span class="score-fill" style="width:${score}%"></span></span>
    <span class="score-num">${score}</span>
  </span>`;

export function cardHTML(d, all, ago) {
  const dupes = dupStores(d, all);
  const dupNote = dupes.length
    ? `<p class="dup">Also at ${esc(dupes.map((x) => x.store).join(', '))}</p>` : '';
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
    ${dupNote}
    <div class="foot">
      <a class="store" href="${esc(d.url)}" target="_blank" rel="noopener nofollow">${esc(d.store)} ↗</a>
      <span class="chk">checked ${ago(d.checked)}</span>
    </div>
    <div class="tags">
      <span class="tag-chip">${esc(d.category)}</span>
      <span class="src">${esc(d.source)}</span>
    </div>
    <a class="open" href="${esc(d.url)}" target="_blank" rel="noopener nofollow">Open Deal ↗</a>
  </article>`;
}

export function renderGrid(el, deals, all, ago) {
  el.innerHTML = deals
    .map((d) => ({ ...d, verdictCls: d._cls, saleTxt: d._saleTxt, wasTxt: d._wasTxt }))
    .map((d) => cardHTML(d, all, ago))
    .join('');
}
