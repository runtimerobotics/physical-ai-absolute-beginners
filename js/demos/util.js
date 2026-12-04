// Small shared helpers for the demos.
export const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const css = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
export const html = (el, s) => { el.insertAdjacentHTML('beforeend', s); return el.lastElementChild; };
export const getJSON = (path) => fetch(path).then((r) => r.json());
export const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

// HiDPI canvas drawn in logical units w×h; returns {c, ctx, pos(e)} where pos maps pointer events to logical coords.
export function canvas(el, w, h, label) {
  const dpr = window.devicePixelRatio || 1;
  const c = document.createElement('canvas');
  c.width = w * dpr; c.height = h * dpr;
  c.style.aspectRatio = `${w} / ${h}`;
  c.tabIndex = 0;
  c.setAttribute('role', 'img');
  c.setAttribute('aria-label', label);
  el.append(c);
  const ctx = c.getContext('2d');
  ctx.scale(dpr, dpr);
  const pos = (e) => { const r = c.getBoundingClientRect(); return { x: ((e.clientX - r.left) * w) / r.width, y: ((e.clientY - r.top) * h) / r.height }; };
  return { c, ctx, pos };
}

// Horizontal single-series bar chart (SVG) with hover tooltip and a table view.
export function barChart(el, rows, { title, fmt = (v) => v, note = (r) => '' }) {
  const W = 800, rowH = 34, left = 230, right = 90, top = 8;
  const H = top + rows.length * rowH + 8;
  const max = Math.max(...rows.map((r) => r.value));
  const x = (v) => ((W - left - right) * v) / max;
  const bars = rows.map((r, i) => {
    const y = top + i * rowH;
    const w = Math.max(4, x(r.value));
    return `<text x="${left - 10}" y="${y + rowH / 2 + 5}" text-anchor="end" font-size="15">${esc(r.label)}</text>
      <path class="bar" tabindex="0" data-i="${i}" aria-label="${esc(r.label)}: ${esc(fmt(r.value))}. ${esc(note(r))}"
        d="M${left},${y + 6} h${w - 4} a4,4 0 0 1 4,4 v${rowH - 20} a4,4 0 0 1 -4,4 h-${w - 4} z"/>
      <text x="${left + w + 8}" y="${y + rowH / 2 + 5}" font-size="15" font-weight="700">${esc(fmt(r.value))}</text>`;
  }).join('');
  html(el, `<figure style="margin:0"><figcaption class="muted" style="font-size:.7em">${esc(title)}</figcaption>
    <svg viewBox="0 0 ${W} ${H}" role="group" aria-label="${esc(title)}">
      <line x1="${left}" x2="${left}" y1="${top}" y2="${H - 8}" stroke="var(--line)"/>${bars}</svg></figure>
    <details class="table"><summary>Show as table</summary><table><tr><th>Name</th><th>Value</th><th>Details</th></tr>
    ${rows.map((r) => `<tr><td>${esc(r.label)}</td><td>${esc(fmt(r.value))}</td><td>${esc(note(r))}${r.source ? ` · <a href="${esc(r.source)}" target="_blank" rel="noopener">source</a>` : ''}</td></tr>`).join('')}</table></details>`);
  const tip = document.querySelector('.tip') ?? html(document.body, '<div class="tip" hidden></div>');
  const showTip = (e, i) => {
    const r = rows[i];
    tip.hidden = false;
    tip.innerHTML = `<strong>${esc(r.label)}</strong> · ${esc(fmt(r.value))}<br>${esc(note(r))}`;
    const b = e.target.getBoundingClientRect();
    tip.style.left = `${Math.min(innerWidth - 280, (e.clientX ?? b.right) + 12)}px`;
    tip.style.top = `${(e.clientY ?? b.top) + 12}px`;
  };
  el.querySelectorAll('.bar').forEach((b) => {
    b.addEventListener('pointermove', (e) => showTip(e, b.dataset.i));
    b.addEventListener('focus', (e) => showTip(e, b.dataset.i));
    b.addEventListener('pointerleave', () => (tip.hidden = true));
    b.addEventListener('blur', () => (tip.hidden = true));
  });
}
