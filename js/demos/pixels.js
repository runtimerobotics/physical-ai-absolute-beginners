import { canvas, html } from './util.js';

// Draw a tiny 64×40 picture, then let the user zoom in until each pixel shows its RGB numbers.
const SW = 64, SH = 40, W = 800, H = 500;

export default function (el) {
  const small = document.createElement('canvas');
  small.width = SW; small.height = SH;
  const s = small.getContext('2d');
  const sky = s.createLinearGradient(0, 0, 0, 26);
  sky.addColorStop(0, '#5aa9e6'); sky.addColorStop(1, '#bfe3ff');
  s.fillStyle = sky; s.fillRect(0, 0, SW, 26);
  s.fillStyle = '#4c9a2a'; s.fillRect(0, 26, SW, 14);
  s.fillStyle = '#ffd23f'; s.beginPath(); s.arc(10, 8, 5, 0, 7); s.fill();
  s.fillStyle = '#d7263d'; s.beginPath(); s.arc(42, 28, 7, 0, 7); s.fill();
  s.fillStyle = '#6b3e26'; s.fillRect(41, 19, 2, 4);
  s.fillStyle = '#2e7d32'; s.beginPath(); s.ellipse(45, 20, 3, 1.5, -0.5, 0, 7); s.fill();
  const px = s.getImageData(0, 0, SW, SH).data;

  const { ctx } = canvas(el, W, H, 'A picture of an apple that you can zoom into until you see pixel numbers');
  const ui = html(el, `<div class="controls"><label>Zoom <input type="range" min="1" max="16" step="1" value="1"></label><output></output></div>`);
  html(el, '<p class="what">What\'s happening? A camera image is just a grid of pixels. Each pixel is three numbers: how much Red, Green and Blue (0–255). The robot has to find "apple" inside these numbers.</p>');
  const zoom = ui.querySelector('input');
  const out = ui.querySelector('output');

  function draw() {
    const z = +zoom.value;
    const cols = SW / z, rows = SH / z;
    const cx = Math.max(0, Math.min(SW - cols, 42 - cols / 2)); // keep the apple centred
    const cy = Math.max(0, Math.min(SH - rows, 28 - rows / 2));
    const cell = W / cols;
    ctx.clearRect(0, 0, W, H);
    for (let y = Math.floor(cy); y < Math.ceil(cy + rows); y++) {
      for (let x = Math.floor(cx); x < Math.ceil(cx + cols); x++) {
        const i = (y * SW + x) * 4;
        const [r, g, b] = [px[i], px[i + 1], px[i + 2]];
        const X = (x - cx) * cell, Y = (y - cy) * cell, ch = cell; // W/H matches SW/SH, so cells are square
        ctx.fillStyle = `rgb(${r},${g},${b})`;
        ctx.fillRect(X, Y, cell + 0.5, ch + 0.5);
        if (cell > 60) {
          ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.strokeRect(X, Y, cell, ch);
          ctx.fillStyle = (r + g + b) / 3 > 140 ? '#000' : '#fff';
          ctx.font = `${Math.min(18, cell / 5)}px ui-monospace, monospace`;
          ctx.textAlign = 'center';
          [`R ${r}`, `G ${g}`, `B ${b}`].forEach((t, k) => ctx.fillText(t, X + cell / 2, Y + ch / 2 + (k - 1) * Math.min(20, cell / 4.5)));
        }
      }
    }
    out.value = z === 1 ? '64 × 40 pixels = 2,560 pixels × 3 numbers' : `${z}× zoom`;
  }
  zoom.oninput = draw;
  draw();
}
