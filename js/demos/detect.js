import { canvas, css, html, reducedMotion } from './util.js';

// A drawn kitchen scene; "Run AI" reveals the kind of output an object detector gives (label, box, confidence).
// shortcut: the detections are pre-set, not computed by a real model; upgrade to a TF.js model if a live webcam demo is wanted.
const W = 800, H = 420;
const OBJECTS = [
  { e: '🍎', x: 170, y: 250, s: 70, label: 'apple', conf: 0.97 },
  { e: '🍌', x: 320, y: 255, s: 80, label: 'banana', conf: 0.93 },
  { e: '☕', x: 470, y: 245, s: 80, label: 'cup', conf: 0.88 },
  { e: '📱', x: 610, y: 262, s: 60, label: 'phone', conf: 0.81 },
  { e: '🪴', x: 690, y: 120, s: 90, label: 'potted plant', conf: 0.74 },
];

export default function (el) {
  const { ctx } = canvas(el, W, H, 'A kitchen table with an apple, banana, cup, phone and plant');
  const ui = html(el, '<div class="controls"><button class="primary">Run AI 🔍</button><button>Clear</button><output aria-live="polite"></output></div>');
  html(el, '<p class="what">What\'s happening? An object detector looks at the pixels and outputs: what each thing is, a box for where it is, and how sure it is (confidence). This is a simulation of that output.</p>');
  const [run, clear] = ui.querySelectorAll('button');
  const out = ui.querySelector('output');
  let shown = 0, timer;

  function draw() {
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#8d6e63'; ctx.fillRect(0, 290, W, 130); // table
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    OBJECTS.forEach((o) => { ctx.font = `${o.s}px system-ui`; ctx.fillText(o.e, o.x, o.y); });
    OBJECTS.slice(0, shown).forEach((o) => {
      const half = o.s * 0.62;
      ctx.strokeStyle = css('--accent'); ctx.lineWidth = 3;
      ctx.strokeRect(o.x - half, o.y - half, half * 2, half * 2);
      const tag = `${o.label} ${Math.round(o.conf * 100)}%`;
      ctx.font = '700 15px system-ui';
      const tw = ctx.measureText(tag).width + 10;
      ctx.fillStyle = css('--accent'); ctx.fillRect(o.x - half, o.y - half - 22, tw, 22);
      ctx.fillStyle = '#fff'; ctx.textAlign = 'left'; ctx.fillText(tag, o.x - half + 5, o.y - half - 11); ctx.textAlign = 'center';
    });
  }
  run.onclick = () => {
    clearInterval(timer);
    shown = 0;
    const step = () => { shown++; draw(); out.value = `Found ${shown} object${shown > 1 ? 's' : ''}`; if (shown >= OBJECTS.length) clearInterval(timer); };
    if (reducedMotion) { shown = OBJECTS.length - 1; step(); } else timer = setInterval(step, 400);
  };
  clear.onclick = () => { clearInterval(timer); shown = 0; out.value = ''; draw(); };
  draw();
}
