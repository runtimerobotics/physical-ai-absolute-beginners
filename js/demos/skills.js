import { esc, getJSON, html } from './util.js';

export default async function (el) {
  const { levels, soft_skills } = await getJSON('data/skills.json');
  const tree = html(el, `<div class="skill-tree">${levels.map((l, i) => `<div><h3>${esc(l.name)}</h3>
    ${l.skills.map((s, j) => `<button aria-pressed="false" data-k="${i}.${j}">${esc(s.name)}</button>`).join('')}</div>`).join('')}</div>`);
  const info = html(el, '<div class="skill-info card" aria-live="polite">👆 Click a skill.</div>');
  html(el, `<p class="src">Soft skills: ${soft_skills.map(esc).join(' · ')}</p>`);
  tree.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-k]');
    if (!b) return;
    tree.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', x === b));
    const [i, j] = b.dataset.k.split('.');
    const s = levels[i].skills[j];
    info.innerHTML = `<strong>${esc(s.name)}</strong> · ⏱ ${esc(s.time)}<br>Why: ${esc(s.why)}<br>
      📚 <a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.course)}</a><br>🛠️ First project: ${esc(s.project)}`;
  });
}
