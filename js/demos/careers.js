import { esc, getJSON, html } from './util.js';

export default async function (el) {
  const data = await getJSON('data/careers.json');
  const f = html(el, '<div class="filters"><label><input type="checkbox"> Show only jobs that don\'t need coding</label></div>');
  const grid = html(el, '<div class="careers"></div>');
  const render = (noCode) => {
    grid.innerHTML = data.roles.filter((r) => !noCode || !r.codes).map((r) => `<details>
      <summary>${esc(r.role)} ${r.codes ? '' : '<span class="badge confirmed">no coding</span>'}</summary>
      <p>${esc(r.what)}</p><p class="muted">📅 ${esc(r.day)}</p>
      <ul>${r.skills.map((s) => `<li>${esc(s)}</li>`).join('')}</ul>
      <p class="muted">🚪 ${esc(r.entry)}${r.pay_note ? ` · 💰 ${esc(r.pay_note)}` : ''}</p></details>`).join('');
  };
  f.querySelector('input').onchange = (e) => render(e.target.checked);
  render(false);
  html(el, `<p class="src">Where to look: ${data.job_boards.map(esc).join(' · ')}</p>`);
}
