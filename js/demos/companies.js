import { esc, getJSON, html } from './util.js';

const REGIONS = { India: (c) => c.includes('India'), USA: (c) => c.includes('USA'), China: (c) => c.includes('China'), 'Europe & other': (c) => !/India|USA|China/.test(c) };
const money = (c) => (c.valuation_usd_b ? `$${c.valuation_usd_b}B${c.status === 'public' ? ' at IPO' : ''}` : '');

export default async function (el) {
  const data = await getJSON('data/companies.json');
  const cats = [...new Set(data.companies.map((c) => c.category))].sort();
  const f = html(el, `<div class="filters">
    <label>Region <select data-r><option value="">All</option>${Object.keys(REGIONS).map((r) => `<option>${r}</option>`).join('')}</select></label>
    <label>Type <select data-c><option value="">All</option>${cats.map((c) => `<option>${esc(c)}</option>`).join('')}</select></label>
    <label>Search <input type="search" data-q size="10"></label><output aria-live="polite"></output></div>`);
  const grid = html(el, '<div class="co-grid"></div>');
  html(el, `<p class="disclaimer">${esc(data.disclaimer)} Data as of ${esc(data.as_of)}.</p>`);
  const [r, c, q] = ['[data-r]', '[data-c]', '[data-q]'].map((s) => f.querySelector(s));

  function render() {
    const list = data.companies.filter((x) =>
      (!r.value || REGIONS[r.value](x.country)) && (!c.value || x.category === c.value) &&
      (!q.value || JSON.stringify(x).toLowerCase().includes(q.value.toLowerCase())));
    f.querySelector('output').value = `${list.length} companies`;
    grid.innerHTML = list.map((x) => `<article class="card">
      <h3>${x.website ? `<a href="${esc(x.website)}" target="_blank" rel="noopener">${esc(x.name)}</a>` : esc(x.name)}</h3>
      <span class="badge">${esc(x.country)}</span> <span class="badge ${esc(x.status)}" title="${esc(data.status_legend[x.status])}">${esc(x.status)}</span>
      <p>${esc(x.what)}</p>
      ${x.product ? `<p>🤖 ${esc(x.product)}</p>` : ''}
      <p>💰 <strong>${esc(money(x))}</strong> ${esc(x.valuation_basis ?? '')}${x.valuation_date ? ` (${esc(x.valuation_date)})` : ''}
      ${x.source ? ` · <a href="${esc(x.source)}" target="_blank" rel="noopener">source</a>` : ''}</p>
      ${x.note ? `<p class="src">${esc(x.note)}</p>` : ''}</article>`).join('');
  }
  [r, c, q].forEach((x) => x.addEventListener('input', render));
  render();
}
