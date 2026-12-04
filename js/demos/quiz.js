import { html } from './util.js';

const ITEMS = [
  ['💬', 'ChatGPT', 'd'], ['🧹', 'Robot vacuum', 'p'], ['🎬', 'Netflix recommendations', 'd'], ['🚁', 'Delivery drone', 'p'],
  ['🌐', 'Google Translate', 'd'], ['🚕', 'Waymo robotaxi', 'p'], ['🗣️', 'Voice assistant', 'd'], ['🩺', 'Surgical robot', 'p'],
];

export default function (el) {
  const grid = html(el, '<div class="quiz-cards"></div>');
  const score = html(el, '<div class="controls"><span>Score: <output>0 / 8</output></span><button>Reset</button></div>');
  let right = 0, done = 0;
  const render = () => {
    right = done = 0;
    score.querySelector('output').value = '0 / 8';
    grid.innerHTML = ITEMS.map(([e, name], i) => `<div class="quiz-card" data-i="${i}">
      <div class="q-emoji" aria-hidden="true">${e}</div><div class="q-name">${name}</div>
      <button data-a="d">💻 Digital</button><button data-a="p">🦾 Physical</button><div class="q-res" aria-live="polite"></div></div>`).join('');
  };
  grid.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-a]');
    if (!b) return;
    const card = b.closest('.quiz-card');
    if (card.classList.contains('right') || card.classList.contains('wrong')) return;
    const [, , ans] = ITEMS[card.dataset.i];
    const ok = b.dataset.a === ans;
    card.classList.add(ok ? 'right' : 'wrong');
    card.querySelector('.q-res').textContent = `${ok ? '✓ Yes' : '✗ No'} — ${ans === 'p' ? 'it moves in the real world' : 'it lives on a screen'}`;
    right += ok; done++;
    score.querySelector('output').value = `${right} / ${done}`;
  });
  score.querySelector('button').onclick = render;
  render();
  html(el, '<p class="what">What\'s happening? If it has sensors and motors and acts in the real world, it\'s Physical AI.</p>');
}
