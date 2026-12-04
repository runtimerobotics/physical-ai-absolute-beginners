import { esc, getJSON, html } from './util.js';

const link = (u) => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(new URL(u).hostname.replace('www.', ''))}</a>`;

export default async function (el) {
  const [{ videos, verified_on }, co, market, careers] = await Promise.all(
    ['videos', 'companies', 'market', 'careers'].map((n) => getJSON(`data/${n}.json`)));
  const sources = new Set([
    ...co.companies.flatMap((c) => [c.source, c.source_2]),
    ...market.funding.map((f) => f.source), ...market.forecasts.map((f) => f.source),
    ...market.india.funding_2026.map((f) => f.source), ...market.india.policy.map((p) => p.source),
    ...careers.salary_overview_usd.sources, ...careers.salary_india_inr.sources,
  ].filter(Boolean));
  html(el, `<div class="cols-2" style="align-items:start;font-size:.75em">
    <div><h3>Videos (checked ${esc(verified_on)})</h3><ul>${videos.map((v) =>
      `<li><a href="https://www.youtube.com/watch?v=${esc(v.id)}" target="_blank" rel="noopener">${esc(v.title)}</a> — ${esc(v.channel)}</li>`).join('')}</ul>
      <p>All videos are embedded from YouTube and belong to their owners.</p></div>
    <div><h3>Data sources</h3><ul>${[...sources].map((s) => `<li>${link(s)}</li>`).join('')}</ul>
      <p>Diagrams and interactive demos: original work, CC BY 4.0. Emoji: your system font.</p></div></div>`);
}
