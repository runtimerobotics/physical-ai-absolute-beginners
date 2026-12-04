// Slide engine: navigation, deep links, presenter view, timer, overview, read mode, lite YouTube, lazy demos.
const slides = [...document.querySelectorAll('.slide')];
const params = new URLSearchParams(location.search);
const isPresenter = params.has('presenter');
const channel = 'BroadcastChannel' in window ? new BroadcastChannel('physical-ai-talk') : null;
// Planned end time (minutes) of each section, from OUTLINE.md.
const DUE = { 1: 4, 2: 9, 3: 15, 4: 20, 5: 25, 6: 32, 7: 36, 8: 41, 9: 46, 10: 51, 11: 56, 12: 58, 13: 60 };
let current = 0;

const $ = (s) => document.querySelector(s);
const title = (el) => el.querySelector('h1,h2')?.textContent.trim() ?? el.id;

// ---------- theme ----------
const savedTheme = localStorage.getItem('theme');
if (savedTheme) document.documentElement.dataset.theme = savedTheme;
$('#theme').onclick = () => {
  const t = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
  document.documentElement.dataset.theme = t;
  localStorage.setItem('theme', t);
};

// ---------- lite YouTube embeds (data from data/videos.json) ----------
const videos = fetch('data/videos.json').then((r) => r.json()).then((d) => Object.fromEntries(d.videos.map((v) => [v.id, v])));
async function mountVideos(root) {
  const db = await videos;
  root.querySelectorAll('.yt:not([data-ready])').forEach((fig) => {
    fig.dataset.ready = 1;
    const id = fig.dataset.v;
    const v = db[id] ?? { title: 'Video', channel: '' };
    const url = `https://www.youtube.com/watch?v=${id}${v.start ? `&t=${v.start}` : ''}`;
    fig.innerHTML = `<div class="frame"><button class="play" aria-label="Play video: ${v.title}">
      <img loading="lazy" src="https://i.ytimg.com/vi/${id}/hqdefault.jpg" alt=""><span class="btn"></span></button></div>
      <figcaption>${v.title} · ${v.channel}${v.date ? ` · ${v.date}` : ''} · <a href="${url}" target="_blank" rel="noopener">open on YouTube</a></figcaption>`;
    fig.querySelector('.play').onclick = () => {
      const q = new URLSearchParams({ autoplay: 1, rel: 0, cc_load_policy: 1, ...(v.start && { start: v.start }), ...(v.end && { end: v.end }) });
      fig.querySelector('.frame').innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${id}?${q}" title="${v.title}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`;
    };
  });
}
// Leaving a slide: swap playing iframes back to thumbnails so audio stops.
function stopVideos(root) {
  const playing = [...root.querySelectorAll('.yt iframe')].map((f) => f.closest('.yt'));
  playing.forEach((fig) => delete fig.dataset.ready);
  if (playing.length) mountVideos(root);
}

// ---------- demos: each js/demos/<name>.js default-exports init(el) ----------
function mountDemos(root) {
  root.querySelectorAll('[data-demo]:not([data-ready])').forEach((el) => {
    el.dataset.ready = 1;
    import(`./demos/${el.dataset.demo}.js`)
      .then((m) => m.default(el))
      .catch((err) => { el.textContent = `Demo failed to load: ${err.message}`; console.error(err); });
  });
}

// ---------- navigation ----------
function show(i, { broadcast = true } = {}) {
  i = Math.max(0, Math.min(slides.length - 1, i));
  if (slides[current] !== slides[i]) stopVideos(slides[current]);
  slides[current].classList.remove('active');
  current = i;
  const s = slides[i];
  s.classList.add('active');
  mountVideos(s);
  mountDemos(s);
  history.replaceState(null, '', `${location.search}#${s.id}`);
  $('#bar').style.width = `${((i + 1) / slides.length) * 100}%`;
  $('#count').textContent = `${i + 1}/${slides.length}`;
  if (!startedAt && i > 0) startedAt = Date.now();
  if (broadcast) channel?.postMessage({ i });
  if (isPresenter) renderPresenter();
}
const fromHash = () => Math.max(0, slides.findIndex((s) => `#${s.id}` === location.hash));
window.addEventListener('hashchange', () => show(fromHash()));

document.addEventListener('keydown', (e) => {
  if (e.target.closest?.('input,select,textarea,canvas,[contenteditable]') || e.metaKey || e.ctrlKey || e.altKey) return;
  if (document.body.classList.contains('read') && !['o', 'r'].includes(e.key.toLowerCase())) return;
  const k = e.key;
  if (['ArrowRight', 'ArrowDown', 'PageDown', ' '].includes(k)) { e.preventDefault(); show(current + 1); }
  else if (['ArrowLeft', 'ArrowUp', 'PageUp'].includes(k)) { e.preventDefault(); show(current - 1); }
  else if (k === 'Home') show(0);
  else if (k === 'End') show(slides.length - 1);
  else if (k === 'f' || k === 'F') toggleFullscreen();
  else if (k === 's' || k === 'S') openPresenter();
  else if (k === 'o' || k === 'O') toggleOverview();
  else if (k === 't' || k === 'T') $('#timer').hidden = !$('#timer').hidden;
  else if (k === 'r' || k === 'R') toggleRead();
});

// swipe on touch screens (ignored inside demos)
let touchX = null;
document.addEventListener('touchstart', (e) => { touchX = e.target.closest('.demo') ? null : e.touches[0].clientX; }, { passive: true });
document.addEventListener('touchend', (e) => {
  if (touchX === null || document.body.classList.contains('read')) return;
  const dx = e.changedTouches[0].clientX - touchX;
  if (Math.abs(dx) > 60) show(current + (dx < 0 ? 1 : -1));
});

function toggleFullscreen() {
  document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.();
}

// ---------- overview ----------
const overview = $('#overview');
overview.querySelector('ol').innerHTML = slides
  .map((s, i) => `<li><button data-i="${i}">${s.id.replace('s', '').replace('-', '.')} ${title(s)}</button></li>`).join('');
overview.addEventListener('click', (e) => {
  const b = e.target.closest('button[data-i]');
  if (!b) return;
  overview.close();
  if (document.body.classList.contains('read')) slides[b.dataset.i].scrollIntoView();
  else show(+b.dataset.i);
});
function toggleOverview() { overview.open ? overview.close() : overview.showModal(); }
$('#btn-overview').onclick = toggleOverview;

// ---------- read (self-study) mode ----------
function toggleRead() {
  const on = document.body.classList.toggle('read');
  const url = new URL(location);
  on ? url.searchParams.set('read', '') : url.searchParams.delete('read');
  history.replaceState(null, '', url);
  if (on) { mountVideos(document); mountDemos(document); slides[current].scrollIntoView(); }
  else show(current);
}
$('#btn-read').onclick = toggleRead;
$('#toc ol').innerHTML = slides
  .filter((s) => s.id.endsWith('-1'))
  .map((s) => `<li><a href="#${s.id}">${s.dataset.section}</a></li>`).join('');

// ---------- timer & presenter ----------
let startedAt = null;
const fmt = (ms) => { const t = Math.floor(ms / 1000); return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`; };
setInterval(() => {
  const el = $('#timer');
  el.textContent = startedAt ? fmt(Date.now() - startedAt) : '0:00';
  if (isPresenter) renderClock();
}, 1000);

function openPresenter() { window.open(`${location.pathname}?presenter#${slides[current].id}`, 'presenter', 'width=1100,height=700'); }
$('#btn-notes').onclick = openPresenter;

function renderClock() {
  const sec = +slides[current].id.split('-')[0].slice(1);
  const elapsed = startedAt ? Date.now() - startedAt : 0;
  const due = DUE[sec] * 60000;
  $('#p-clock').textContent = fmt(elapsed);
  $('#p-clock').classList.toggle('late', elapsed > due);
  $('#p-due').textContent = `Section ${sec} should end by ${DUE[sec]}:00`;
}
function renderPresenter() {
  const s = slides[current];
  const next = slides[current + 1];
  $('#p-title').textContent = `${current + 1}/${slides.length} · ${title(s)}`;
  $('#p-notes').textContent = s.querySelector('.notes')?.textContent.trim().replace(/\n\s+/g, '\n') ?? '(no notes)';
  $('#p-next').textContent = next ? `Next: ${title(next)}` : 'Last slide';
  renderClock();
}
if (isPresenter) {
  document.body.classList.add('presenter');
  $('#p-prev').onclick = () => { show(current - 1); };
  $('#p-nextbtn').onclick = () => { show(current + 1); };
  $('#p-reset').onclick = () => { startedAt = Date.now(); channel?.postMessage({ reset: startedAt }); };
}
channel?.addEventListener('message', ({ data }) => {
  if ('i' in data && data.i !== current) show(data.i, { broadcast: false });
  if (data.reset) startedAt = data.reset;
});

// ---------- start ----------
if (params.has('read')) toggleRead();
show(fromHash(), { broadcast: false });
