// Slide engine: scaled 16:9 stage, builds (fragments), transitions, deep links, presenter view with previews,
// timer, overview, help, laser pointer, blackout, read mode, lite YouTube, lazy demos.
const slides = [...document.querySelectorAll('.slide')];
const params = new URLSearchParams(location.search);
const isPresenter = params.has('presenter');
const isEmbed = params.has('embed'); // used by the presenter's preview frames
const channel = !isEmbed && 'BroadcastChannel' in window ? new BroadcastChannel('physical-ai-talk') : null;
// Planned end time (minutes) of each section, from OUTLINE.md.
const DUE = { 1: 4, 2: 9, 3: 15, 4: 20, 5: 25, 6: 32, 7: 36, 8: 41, 9: 46, 10: 51, 11: 56, 12: 58, 13: 60 };
let current = 0;

const $ = (s) => document.querySelector(s);
const title = (el) => el.querySelector('h1,h2')?.textContent.trim() ?? el.id;
const secOf = (el) => +el.id.split('-')[0].slice(1);
const sectionName = (n) => slides.find((s) => secOf(s) === n && s.dataset.section)?.dataset.section ?? '';
const isRead = () => document.body.classList.contains('read');
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

if (isEmbed) document.body.classList.add('embed');

// ---------- theme ----------
const savedTheme = localStorage.getItem('theme');
if (savedTheme) document.documentElement.dataset.theme = savedTheme;
$('#theme').onclick = () => {
  const t = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
  document.documentElement.dataset.theme = t;
  localStorage.setItem('theme', t);
};

// ---------- stage scaling ----------
const fit = () => document.documentElement.style.setProperty('--scale', Math.min(innerWidth / 1600, innerHeight / 900));
addEventListener('resize', fit);
fit();

// section openers: big outlined section number
slides.filter((s) => s.hasAttribute('data-title-slide')).forEach((s) => {
  s.insertAdjacentHTML('beforeend', `<span class="sec-num" aria-hidden="true">${String(secOf(s)).padStart(2, '0')}</span>`);
});

// ---------- lite YouTube embeds (data from data/videos.json) ----------
const videos = fetch('data/videos.json').then((r) => r.json()).then((d) => Object.fromEntries(d.videos.map((v) => [v.id, v])));
async function mountVideos(root) {
  const db = await videos;
  root.querySelectorAll('.yt:not([data-ready])').forEach((fig) => {
    fig.dataset.ready = 1;
    const id = fig.dataset.v;
    const v = db[id] ?? { title: 'Video', channel: '' };
    const url = `https://www.youtube.com/watch?v=${id}${v.start ? `&t=${v.start}` : ''}`;
    fig.innerHTML = `<div class="frame"><button class="play" aria-label="Play video: ${esc(v.title)}">
      <img loading="lazy" src="https://i.ytimg.com/vi/${id}/hqdefault.jpg" alt=""><span class="btn"></span></button></div>
      <figcaption>${v.official ? '<span class="badge official">Official</span>' : ''}<b>${esc(v.channel)}</b> ${esc(v.title)}${v.date ? ` · ${esc(v.date)}` : ''}
      · <a href="${url}" target="_blank" rel="noopener">YouTube ↗</a></figcaption>`;
    fig.querySelector('.play').onclick = () => {
      const q = new URLSearchParams({ autoplay: 1, rel: 0, cc_load_policy: 1, ...(v.start && { start: v.start }), ...(v.end && { end: v.end }) });
      fig.querySelector('.frame').innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${id}?${q}" title="${esc(v.title)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`;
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

// ---------- builds: .fragment elements appear one by one ----------
const frags = (s) => [...s.querySelectorAll('.fragment')];
const shownFrags = (s) => frags(s).filter((f) => f.classList.contains('visible')).length;
function setFrags(s, n) { frags(s).forEach((f, k) => f.classList.toggle('visible', k < n)); }

// ---------- navigation ----------
function show(i, { frag = 0, broadcast = true } = {}) {
  i = Math.max(0, Math.min(slides.length - 1, i));
  const prev = slides[current];
  if (prev !== slides[i]) stopVideos(prev);
  slides.forEach((s, k) => { s.classList.toggle('active', k === i); s.classList.toggle('past', k < i); });
  current = i;
  const s = slides[i];
  setFrags(s, frag === 'all' ? Infinity : frag);
  s.inert = false;
  slides.forEach((x, k) => { if (k !== i && !isRead()) x.inert = true; });
  mountVideos(s);
  mountDemos(s);
  // preload the next slide's media so it's ready
  if (slides[i + 1]) mountVideos(slides[i + 1]);
  history.replaceState(null, '', `${location.search}#${s.id}`);
  $('#c-sec').textContent = sectionName(secOf(s));
  $('#c-num').textContent = `${i + 1} / ${slides.length}`;
  renderProgress();
  document.title = `${title(s)} · Physical AI for Absolute Beginners`;
  if (!startedAt && i > 0 && !isEmbed) startedAt = Date.now();
  if (broadcast) channel?.postMessage({ i, f: shownFrags(s) });
  if (isPresenter) renderPresenter();
}
function next() {
  const s = slides[current];
  const n = shownFrags(s);
  if (n < frags(s).length) { setFrags(s, n + 1); channel?.postMessage({ i: current, f: n + 1 }); if (isPresenter) renderPresenter(); }
  else show(current + 1);
}
function prev() {
  const s = slides[current];
  const n = shownFrags(s);
  if (n > 0) { setFrags(s, n - 1); channel?.postMessage({ i: current, f: n - 1 }); if (isPresenter) renderPresenter(); }
  else show(current - 1, { frag: 'all' });
}
const fromHash = () => Math.max(0, slides.findIndex((s) => `#${s.id}` === location.hash));
addEventListener('hashchange', () => { if (!isRead()) show(fromHash(), { frag: isEmbed ? 'all' : 0, broadcast: !isEmbed }); });

// ---------- segmented progress bar (one segment per section, click to jump) ----------
const sections = [...new Set(slides.map(secOf))];
$('#progress').innerHTML = sections.map((n) => {
  const count = slides.filter((s) => secOf(s) === n).length;
  return `<button style="--n:${count}" data-sec="${n}" title="${esc(`${n}. ${sectionName(n)}`)}" aria-label="Go to section ${n}: ${esc(sectionName(n))}"><span></span></button>`;
}).join('');
$('#progress').addEventListener('click', (e) => {
  const b = e.target.closest('[data-sec]');
  if (b) show(slides.findIndex((s) => secOf(s) === +b.dataset.sec));
});
function renderProgress() {
  const cur = secOf(slides[current]);
  $('#progress').querySelectorAll('button').forEach((b) => {
    const n = +b.dataset.sec;
    const inSec = slides.filter((s) => secOf(s) === n);
    const done = n < cur ? 1 : n > cur ? 0 : (inSec.indexOf(slides[current]) + 1) / inSec.length;
    b.style.setProperty('--fill', `${done * 100}%`);
  });
}

// ---------- keyboard / touch / mouse ----------
document.addEventListener('keydown', (e) => {
  if (e.target.closest?.('input,select,textarea,canvas,[contenteditable]') || e.metaKey || e.ctrlKey || e.altKey) return;
  const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  if (isRead() && !['o', 'r', '?'].includes(k)) return;
  if (document.body.classList.contains('black') && k !== 'b' && k !== '.') { document.body.classList.remove('black'); return; }
  const onControl = e.target.closest?.('button,a,summary'); // let Space/Enter press buttons
  if (['ArrowRight', 'ArrowDown', 'PageDown'].includes(k) || ([' ', 'Enter'].includes(k) && !onControl)) { e.preventDefault(); next(); }
  else if (['ArrowLeft', 'ArrowUp', 'PageUp', 'Backspace'].includes(k)) { e.preventDefault(); prev(); }
  else if (k === 'Home') show(0);
  else if (k === 'End') show(slides.length - 1, { frag: 'all' });
  else if (k === 'f') toggleFullscreen();
  else if (k === 's') openPresenter();
  else if (k === 'o' || k === 'Escape' && !$('dialog[open]')) toggleOverview();
  else if (k === 't') $('#timer').hidden = !$('#timer').hidden;
  else if (k === 'r') toggleRead();
  else if (k === 'b' || k === '.') document.body.classList.toggle('black');
  else if (k === 'l') document.body.classList.toggle('laser');
  else if (k === '?') $('#help').open ? $('#help').close() : $('#help').showModal();
  else if (/^[1-9]$/.test(k)) show(slides.findIndex((s) => secOf(s) === +k));
  else return;
  dismissHint();
});
$('#btn-prev').onclick = prev;
$('#btn-next').onclick = next;

let touchX = null;
document.addEventListener('touchstart', (e) => { touchX = e.target.closest('.demo,.yt,dialog') ? null : e.touches[0].clientX; }, { passive: true });
document.addEventListener('touchend', (e) => {
  if (touchX === null || isRead()) return;
  const dx = e.changedTouches[0].clientX - touchX;
  if (Math.abs(dx) > 60) dx < 0 ? next() : prev();
});

// hide the controls and cursor when the mouse is still (clean projector view)
let idleTimer;
const wake = () => { document.body.classList.remove('idle'); clearTimeout(idleTimer); idleTimer = setTimeout(() => !isRead() && document.body.classList.add('idle'), 2500); };
addEventListener('pointermove', (e) => {
  wake();
  const l = $('#laser'); l.style.left = `${e.clientX}px`; l.style.top = `${e.clientY}px`;
});
wake();

function toggleFullscreen() { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.(); }
$('#btn-full').onclick = toggleFullscreen;

// ---------- overview grid ----------
const overview = $('#overview');
$('#ov-grid').innerHTML = sections.map((n) => `<h3>${n}. ${esc(sectionName(n))}</h3>` + slides
  .map((s, i) => (secOf(s) === n ? `<button data-i="${i}"><span>${esc(title(s))}</span><small>${s.id.slice(1).replace('-', '.')}</small></button>` : '')).join('')).join('');
overview.addEventListener('click', (e) => {
  const b = e.target.closest('button[data-i]');
  if (!b) return;
  overview.close();
  isRead() ? slides[b.dataset.i].scrollIntoView({ behavior: 'smooth' }) : show(+b.dataset.i);
});
function toggleOverview() {
  if (overview.open) return overview.close();
  overview.querySelectorAll('[data-i]').forEach((b) => b.setAttribute('aria-current', +b.dataset.i === current));
  overview.showModal();
  overview.querySelector('[aria-current="true"]')?.focus();
}
$('#btn-overview').onclick = toggleOverview;
$('#btn-help').onclick = () => $('#help').showModal();

// ---------- read (self-study) mode ----------
function toggleRead(force) {
  const on = document.body.classList.toggle('read', force);
  const url = new URL(location);
  on ? url.searchParams.set('read', '') : url.searchParams.delete('read');
  history.replaceState(null, '', url);
  slides.forEach((s) => { s.inert = false; s.classList.toggle('show-all', on); });
  if (on) { mountVideos(document); mountDemos(document); slides[current].scrollIntoView(); }
  else show(current, { frag: 'all' });
}
$('#btn-read').onclick = () => toggleRead();
$('#toc ol').innerHTML = sections.map((n) => `<li><a href="#${slides.find((s) => secOf(s) === n).id}">${esc(sectionName(n))}</a></li>`).join('');

// ---------- first-visit hint ----------
const hint = $('#hint');
function dismissHint() { hint.classList.add('gone'); localStorage.setItem('hinted', 1); }
if (localStorage.getItem('hinted') || isEmbed || isPresenter) hint.classList.add('gone');
else setTimeout(dismissHint, 7000);

// ---------- timer & presenter ----------
let startedAt = null;
const fmt = (ms) => { const t = Math.floor(ms / 1000); return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`; };
setInterval(() => {
  $('#timer').textContent = startedAt ? fmt(Date.now() - startedAt) : '0:00';
  if (isPresenter) renderClock();
}, 1000);

function openPresenter() { window.open(`${location.pathname}?presenter#${slides[current].id}`, 'presenter', 'width=1280,height=760'); }
$('#btn-notes').onclick = openPresenter;

function renderClock() {
  const sec = secOf(slides[current]);
  const elapsed = startedAt ? Date.now() - startedAt : 0;
  $('#p-clock').textContent = fmt(elapsed);
  $('#p-clock').classList.toggle('late', elapsed > DUE[sec] * 60000);
  $('#p-due').textContent = `Section ${sec} · ${sectionName(sec)} — finish by ${DUE[sec]}:00`;
}
function preview(frame, slide) {
  if (!slide) { frame.hidden = true; return; }
  frame.hidden = false;
  const f = frame.querySelector('iframe');
  if (!f.src) f.src = `${location.pathname}?embed#${slide.id}`;
  else f.contentWindow.location.hash = slide.id;
  f.style.transform = `scale(${frame.clientWidth / 1600})`;
}
function renderPresenter() {
  const s = slides[current];
  const n = shownFrags(s), total = frags(s).length;
  $('#p-title').textContent = `${current + 1} / ${slides.length} · ${title(s)}${total ? ` · build ${n}/${total}` : ''}`;
  $('#p-notes').textContent = s.querySelector('.notes')?.textContent.trim().replace(/\n\s+/g, '\n') ?? '(no notes)';
  preview($('#p-cur'), s);
  preview($('#p-next'), slides[current + 1]);
  renderClock();
}
if (isPresenter) {
  document.body.classList.add('presenter');
  $('#p-prev').onclick = prev;
  $('#p-nextbtn').onclick = next;
  $('#p-reset').onclick = () => { startedAt = Date.now(); channel?.postMessage({ reset: startedAt }); };
  addEventListener('resize', renderPresenter);
}
channel?.addEventListener('message', ({ data }) => {
  if ('i' in data) {
    if (data.i !== current) show(data.i, { frag: data.f, broadcast: false });
    else { setFrags(slides[current], data.f); if (isPresenter) renderPresenter(); }
  }
  if (data.reset) startedAt = data.reset;
});

// ---------- start ----------
// Phones get the scrolling page: a 16:9 stage is too small to read there.
if (params.has('read') || (!isPresenter && !isEmbed && matchMedia('(max-width: 760px)').matches)) toggleRead(true);
show(fromHash(), { frag: isEmbed ? 'all' : 0, broadcast: false });
