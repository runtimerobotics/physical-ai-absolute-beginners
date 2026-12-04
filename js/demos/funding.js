import { barChart, esc, getJSON, html } from './util.js';

// Two separate charts (different measures → never one axis).
export default async function (el) {
  const { charts } = await getJSON('data/market.json');
  const cols = html(el, '<div class="cols-2"><div></div><div></div></div>');
  [charts.robotics_vc_q3, charts.forecast_2035].forEach((ch, i) => {
    const box = cols.children[i];
    barChart(box, ch.rows.map((r) => ({ ...r, source: r.source ?? ch.source })), { title: ch.title, fmt: (v) => `$${v}B`, note: () => ch.source_org ?? 'see source' });
    html(box, `<p class="src">Source: <a href="${esc(ch.source)}" target="_blank" rel="noopener">${esc(ch.source_org ?? new URL(ch.source).hostname)}</a></p>`);
  });
}
