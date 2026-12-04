// Slide engine, modelled on runtimerobotics/ros2_workshop_slides: top chrome with chapter label and slide picker,
// teaching steps ([data-step]) with a step indicator, notes panel (N), overview (O), help (?), hash links.
// Extras: scaled 16:9 stage, presenter window with previews (S), read mode (V), demo restart (R),
// laser (L), black screen (B), timer (T), lite YouTube and lazy-loaded demos.
const slides = [...document.querySelectorAll('.slide')];
const params = new URLSearchParams(location.search);
const isPresenter = params.has('presenter');
const isEmbed = params.has('embed'); // the presenter window's preview frames
const channel = !isEmbed && 'BroadcastChannel' in window ? new BroadcastChannel('physical-ai-talk') : null;
// Planned end time (minutes) of each section, from OUTLINE.md.
const DUE = { 1: 3, 2: 10, 3: 13, 4: 15, 5: 25, 6: 29, 7: 44, 8: 46, 9: 50, 10: 55, 11: 58, 12: 60 };
// Extra slides (.optional) are skipped by → / ← when this is on (X key or the Extras chip). On by default: the live talk is 60 minutes.
// New key: the old 'skipOptional' value was written on every visit, so it can't tell a real choice from the old default.
let skipOptional = localStorage.getItem('extrasShown') !== '1';
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const titleOf = (s) => s.dataset.title || s.querySelector('h1,h2')?.textContent.trim() || s.id;
const secOf = (s) => +s.id.split('-')[0].slice(1);
const isRead = () => document.body.classList.contains('read');
const stepState = slides.map(() => 0);
let index = 0;

document.documentElement.classList.add('js-ready');
if (isEmbed) document.body.classList.add('embed');

// ---------- stage scaling (below the top bar) ----------
function fit() {
  const bar = isEmbed ? 0 : 58;
  document.documentElement.style.setProperty('--scale', Math.min(innerWidth / 1600, (innerHeight - bar) / 900));
}
addEventListener('resize', fit);
fit();

// ---------- chapter dividers: a drifting graph behind the title (seeded, same every visit) ----------
const NS = 'http://www.w3.org/2000/svg';
slides.forEach((slide, k) => {
  if (!slide.classList.contains('section-break')) return;
  let seed = k * 7919 + 13;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const pts = Array.from({ length: 13 }, () => [60 + rnd() * 480, 60 + rnd() * 480]);
  const edges = [];
  pts.forEach((p, i) => pts.map((q, j) => [j, Math.hypot(p[0] - q[0], p[1] - q[1])]).filter(([j]) => j > i)
    .sort((a, b) => a[1] - b[1]).slice(0, 2).forEach(([j]) => edges.push([i, j])));
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('class', 'deco'); svg.setAttribute('viewBox', '0 0 600 600'); svg.setAttribute('aria-hidden', 'true');
  svg.innerHTML = edges.map(([i, j]) => `<line class="deco-edge" x1="${pts[i][0]}" y1="${pts[i][1]}" x2="${pts[j][0]}" y2="${pts[j][1]}"/>`).join('')
    + pts.map(([x, y], i) => `<circle class="deco-node" cx="${x}" cy="${y}" r="${i % 4 ? 7 : 12}"><animate attributeName="r" dur="${(3 + rnd() * 3).toFixed(1)}s" repeatCount="indefinite" values="${i % 4 ? '7;9;7' : '12;15;12'}"/></circle>`).join('');
  slide.prepend(svg);
});

// Chapter dividers list what's coming in the chapter (live slides only).
slides.filter((s) => s.classList.contains('section-break')).forEach((div) => {
  const items = slides.filter((s) => s !== div && s.dataset.section === div.dataset.section && !s.classList.contains('optional'));
  const extra = slides.filter((s) => s.dataset.section === div.dataset.section && s.classList.contains('optional')).length;
  if (!items.length) return;
  div.insertAdjacentHTML('beforeend', `<div class="chapter-agenda"><p class="k">In this chapter</p><ol>${items.map((s) => `<li>${esc(titleOf(s))}</li>`).join('')}</ol>${extra ? `<p class="k" style="color:var(--orange)">+ ${extra} extra slide${extra > 1 ? 's' : ''} in read mode</p>` : ''}</div>`);
});

// Cover page 3D arm (three.js). If WebGL or the module is unavailable, the slide simply has no animation.
document.querySelectorAll('.hero3d').forEach((el) => {
  import(`./hero3d.js${new URL(import.meta.url).search}`).then((mod) => mod.default(el)).catch((err) => {
    console.warn('3D arm unavailable, showing the 2D diagram instead:', err);
    el.outerHTML = '<div class="orbit" aria-hidden="true"><div class="orbit-core">🤖</div><span class="orbit-tag t1">👀 Sense</span><span class="orbit-tag t2">🧠 Think</span><span class="orbit-tag t3">🦾 Act</span></div>';
  });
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
      <figcaption>${v.official ? '<span class="badge official">Official</span>' : ''}<b>${esc(v.channel)}</b> · ${esc(v.title)}${v.date ? ` · ${esc(v.date)}` : ''}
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
    import(`./demos/${el.dataset.demo}.js${new URL(import.meta.url).search}`) // same ?v= as main.js, so a deploy never mixes old and new files
      .then((m) => m.default(el))
      .catch((err) => { el.textContent = `Demo failed to load: ${err.message}`; console.error(err); });
  });
}
function restartDemos() {
  slides[index].querySelectorAll('[data-demo]').forEach((el) => { el.replaceChildren(); delete el.dataset.ready; });
  mountDemos(slides[index]);
}

// Phones show each table row as a card; label every cell with its column header.
document.querySelectorAll('.tool-table').forEach((t) => {
  const heads = [...t.rows[0].cells].map((c) => c.textContent.trim());
  [...t.rows].slice(1).forEach((r) => [...r.cells].forEach((c, k) => heads[k] && (c.dataset.label = heads[k])));
});

// ---------- slide picker, overview ----------
const slideSelect = $('#slide-select');
slides.forEach((slide, i) => {
  const section = slide.dataset.section || '';
  if (slideSelect.lastElementChild?.label !== section) slideSelect.append(Object.assign(document.createElement('optgroup'), { label: section }));
  const opt = slide.classList.contains('optional') ? ' (optional)' : '';
  slideSelect.lastElementChild.append(new Option(`${i + 1} · ${titleOf(slide)}${opt}`, String(i)));
  const card = document.createElement('button');
  card.className = 'overview-card';
  card.innerHTML = `<span>${String(i + 1).padStart(2, '0')} · ${esc(section)}</span><strong>${esc(titleOf(slide))}</strong><small>${opt ? 'Optional theory' : 'Open slide'}</small>`;
  card.addEventListener('click', () => { toggleOverview(false); isRead() ? slide.scrollIntoView({ behavior: 'smooth' }) : show(i); });
  $('#overview-grid').append(card);
});
$('#total-slides').textContent = slides.length;
slideSelect.addEventListener('change', () => {
  const i = +slideSelect.value;
  isRead() ? slides[i].scrollIntoView({ behavior: 'smooth' }) : show(i);
  slideSelect.blur();
});

// ---------- navigation ----------
function show(next, { broadcast = true, steps } = {}) {
  next = Math.max(0, Math.min(slides.length - 1, next));
  if (next !== index) stopVideos(slides[index]);
  index = next;
  if (steps !== undefined) stepState[index] = steps;
  slides.forEach((s, i) => {
    const active = i === index;
    s.classList.toggle('active', active);
    if (!isRead()) { s.setAttribute('aria-hidden', String(!active)); s.inert = !active; }
  });
  const s = slides[index];
  mountVideos(s);
  mountDemos(s);
  if (slides[index + 1]) mountVideos(slides[index + 1]); // warm up the next slide's thumbnails
  renderCounter();
  slideSelect.value = String(index);
  $('#chapter-label').textContent = s.dataset.section || '';
  $('#progress-bar').style.width = `${((index + 1) / slides.length) * 100}%`;
  $('#notes-content').textContent = notesOf(s);
  document.title = `${titleOf(s)} · Physical AI for Absolute Beginners`;
  renderSteps();
  document.body.classList.remove('anim-paused');
  if (!isRead()) history.replaceState(null, '', `${location.search}#${s.id}`);
  if (!startedAt && index > 0 && !isEmbed) startedAt = Date.now();
  if (broadcast) channel?.postMessage({ i: index, steps: stepState[index] });
  if (isPresenter) renderPresenter();
}
const notesOf = (s) => s.querySelector('.notes')?.textContent.trim().replace(/\n\s+/g, '\n') || 'No speaker notes for this slide.';

function renderSteps() {
  const items = [...slides[index].querySelectorAll('[data-step]')];
  const visible = Math.min(stepState[index], items.length);
  items.forEach((item, k) => {
    item.classList.toggle('step-visible', k < visible);
    item.classList.toggle('step-current', k === visible - 1);
  });
  $('#step-indicator').classList.toggle('visible', items.length > 0 && !isRead());
  $('#step-label').textContent = `Step ${visible} / ${items.length}`;
  $('#step-bar').style.width = items.length ? `${(visible / items.length) * 100}%` : '0%';
}
function advance() {
  const total = slides[index].querySelectorAll('[data-step]').length;
  if (stepState[index] < total) { stepState[index]++; renderSteps(); sync(); return; }
  show(neighbour(1));
}
function retreat() {
  if (stepState[index] > 0) { stepState[index]--; renderSteps(); sync(); return; }
  show(neighbour(-1));
}
// Next/previous slide, stepping over optional theory slides when they're switched off.
function neighbour(dir) {
  let i = index + dir;
  while (skipOptional && slides[i]?.classList.contains('optional')) i += dir;
  return slides[i] ? i : index;
}
// Counter: when extras are skipped, count only the live slides.
function renderCounter() {
  const live = slides.filter((s) => !s.classList.contains('optional'));
  const s = slides[index];
  const useLive = skipOptional && !s.classList.contains('optional');
  $('#current-slide').textContent = useLive ? live.indexOf(s) + 1 : index + 1;
  $('#total-slides').textContent = useLive ? live.length : slides.length;
}
function setSkipOptional(on, remember = true) {
  skipOptional = on;
  if (remember) localStorage.setItem('extrasShown', on ? '0' : '1');
  document.body.classList.toggle('skip-optional', on);
  $('#btn-opt').textContent = on ? 'Extras: hidden' : 'Extras: shown';
  if (slides[index]) renderCounter();
}
function sync() { channel?.postMessage({ i: index, steps: stepState[index] }); if (isPresenter) renderPresenter(); }

// Hash links: #s6-4 (stable id) or #12 (slide number, as in the workshop deck).
function requestedIndex() {
  const h = location.hash.slice(1);
  if (/^\d+$/.test(h)) return Math.max(0, Math.min(slides.length - 1, +h - 1));
  return Math.max(0, slides.findIndex((s) => s.id === h));
}
addEventListener('hashchange', () => { if (!isRead()) show(requestedIndex(), { broadcast: !isEmbed, steps: isEmbed ? 99 : undefined }); });

// ---------- panels ----------
function panel(el, force) {
  const open = typeof force === 'boolean' ? force : !el.classList.contains('open');
  el.classList.toggle('open', open);
  el.setAttribute('aria-hidden', String(!open));
  return open;
}
function toggleOverview(force) {
  if (panel($('#overview'), force)) {
    const cards = $('#overview-grid').children;
    [...cards].forEach((c, i) => c.setAttribute('aria-current', i === index));
    cards[index]?.focus();
  }
}
// Notes: in slide mode the N panel; in read mode the notes under every slide (remembered).
let readNotes = localStorage.getItem('readNotes') !== '0';
function toggleNotes(force) {
  if (isRead()) {
    readNotes = typeof force === 'boolean' ? force : !readNotes;
    localStorage.setItem('readNotes', readNotes ? '1' : '0');
    document.body.classList.toggle('hide-notes', !readNotes);
  } else panel($('#notes-panel'), force);
  renderNotesBtn();
}
function renderNotesBtn() {
  const on = isRead() ? readNotes : $('#notes-panel').classList.contains('open');
  $('#btn-notes').textContent = on ? 'Notes: on' : 'Notes: off';
  $('#btn-notes').setAttribute('aria-pressed', String(on));
}
const toggleHelp = (f) => panel($('#help'), f);
$('#prev').addEventListener('click', retreat);
$('#next').addEventListener('click', advance);
$('#close-overview').addEventListener('click', () => toggleOverview(false));
$('#close-notes').addEventListener('click', () => toggleNotes(false));
$('#btn-notes').addEventListener('click', () => toggleNotes());
document.body.classList.toggle('hide-notes', !readNotes);
$('#close-help').addEventListener('click', () => toggleHelp(false));
$('#btn-help').addEventListener('click', () => toggleHelp());
$('#btn-read').addEventListener('click', () => toggleRead());
$('#btn-opt').addEventListener('click', () => setSkipOptional(!skipOptional));
setSkipOptional(skipOptional, false);
function fullscreen() { document.fullscreenElement ? document.exitFullscreen?.() : document.documentElement.requestFullscreen?.(); }

// ---------- keyboard ----------
document.addEventListener('keydown', (e) => {
  if (e.target.closest?.('input, textarea, select, canvas') || e.metaKey || e.ctrlKey || e.altKey) return;
  const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  if (document.body.classList.contains('black') && k !== 'b') { document.body.classList.remove('black'); return; }
  if (k === 'Escape') { toggleOverview(false); if (!isRead()) toggleNotes(false); toggleHelp(false); return; }
  if (k === '?') return toggleHelp();
  if (k === 'v') return toggleRead();
  if (k === 'o') return toggleOverview();
  if (k === 'n') return toggleNotes();
  if (isRead()) return;
  const onControl = e.target.closest?.('button, a, summary'); // let Space/Enter press buttons
  if (['ArrowRight', 'ArrowDown', 'PageDown'].includes(k) || (k === ' ' && !onControl)) { e.preventDefault(); advance(); }
  else if (['ArrowLeft', 'ArrowUp', 'PageUp'].includes(k)) { e.preventDefault(); retreat(); }
  else if (k === 'Home') show(0);
  else if (k === 'End') show(slides.length - 1);
  else if (k === 'g') { e.preventDefault(); slideSelect.focus(); slideSelect.showPicker?.(); }
  else if (k === 'k') document.body.classList.toggle('anim-paused');
  else if (k === 'r') restartDemos();
  else if (k === 'f') fullscreen();
  else if (k === 'p') print();
  else if (k === 's') openPresenter();
  else if (k === 'x') setSkipOptional(!skipOptional);
  else if (k === 'b') document.body.classList.toggle('black');
  else if (k === 'l') document.body.classList.toggle('laser');
  else if (k === 't') $('#timer').hidden = !$('#timer').hidden;
});
addEventListener('pointermove', (e) => { const l = $('#laser'); l.style.left = `${e.clientX}px`; l.style.top = `${e.clientY}px`; });

// Swipes inside demos and videos never change the slide.
let touchStart = null;
document.addEventListener('touchstart', (e) => { touchStart = e.target.closest?.('.demo, .yt, .overview, .help, .hero3d') ? null : e.changedTouches[0].clientX; }, { passive: true });
document.addEventListener('touchend', (e) => {
  if (touchStart === null || isRead()) return;
  const d = e.changedTouches[0].clientX - touchStart;
  if (Math.abs(d) > 55) (d < 0 ? advance : retreat)();
  touchStart = null;
}, { passive: true });

// ---------- read mode: every slide on one scrolling page, with notes ----------
function toggleRead(force) {
  const on = document.body.classList.toggle('read', force);
  const url = new URL(location);
  on ? url.searchParams.set('read', '') : url.searchParams.delete('read');
  history.replaceState(null, '', url);
  slides.forEach((s) => { s.inert = false; s.removeAttribute('aria-hidden'); });
  $('#btn-read').textContent = on ? 'Slides' : 'Read';
  if (!on) panel($('#notes-panel'), false);
  renderNotesBtn();
  if (on) { mountVideos(document); mountDemos(document); slides[index].scrollIntoView(); renderSteps(); }
  else show(index);
}

// ---------- printing shows every step ----------
addEventListener('beforeprint', () => document.querySelectorAll('[data-step]').forEach((el) => el.classList.add('step-visible')));
addEventListener('afterprint', () => show(index, { broadcast: false }));

// ---------- timer & presenter window ----------
let startedAt = null;
const fmt = (ms) => { const t = Math.floor(ms / 1000); return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`; };
setInterval(() => {
  $('#timer').textContent = startedAt ? fmt(Date.now() - startedAt) : '0:00';
  if (isPresenter) renderClock();
}, 1000);
function openPresenter() { window.open(`${location.pathname}?presenter#${slides[index].id}`, 'presenter', 'width=1280,height=760'); }
function renderClock() {
  const sec = secOf(slides[index]);
  const elapsed = startedAt ? Date.now() - startedAt : 0;
  $('#p-clock').textContent = fmt(elapsed);
  $('#p-clock').classList.toggle('late', elapsed > DUE[sec] * 60000);
  $('#p-due').textContent = `${slides[index].dataset.section} — finish by ${DUE[sec]}:00`;
}
function preview(frame, slide) {
  frame.hidden = !slide;
  if (!slide) return;
  const f = frame.querySelector('iframe');
  if (!f.getAttribute('src')) f.src = `${location.pathname}?embed#${slide.id}`;
  else f.contentWindow.location.hash = slide.id;
  f.style.transform = `scale(${frame.clientWidth / 1600})`;
}
function renderPresenter() {
  const s = slides[index];
  const total = s.querySelectorAll('[data-step]').length;
  $('#p-title').textContent = `${index + 1} / ${slides.length} · ${titleOf(s)}${total ? ` · step ${Math.min(stepState[index], total)}/${total}` : ''}`;
  $('#p-notes').textContent = notesOf(s);
  preview($('#p-cur'), s);
  preview($('#p-next'), slides[index + 1]);
  renderClock();
}
if (isPresenter) {
  document.body.classList.add('presenter');
  $('#p-prev').onclick = retreat;
  $('#p-nextbtn').onclick = advance;
  $('#p-reset').onclick = () => { startedAt = Date.now(); channel?.postMessage({ reset: startedAt }); };
  addEventListener('resize', renderPresenter);
}
channel?.addEventListener('message', ({ data }) => {
  if ('i' in data) {
    if (data.i !== index) show(data.i, { broadcast: false, steps: data.steps });
    else { stepState[index] = data.steps; renderSteps(); if (isPresenter) renderPresenter(); }
  }
  if (data.reset) startedAt = data.reset;
});

// ---------- start ----------
// Phones get the scrolling page: a 16:9 stage is too small to read there.
if (params.has('read') || (!isPresenter && !isEmbed && matchMedia('(max-width: 760px)').matches)) toggleRead(true);
show(requestedIndex(), { broadcast: false, steps: isEmbed ? 99 : undefined });
