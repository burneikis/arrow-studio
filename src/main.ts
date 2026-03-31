import { drawArrow, defaultStyle, type ArrowState } from './arrow.js';
import { HandleManager } from './handles.js';
import { bindControls, syncControlsToStyle } from './controls.js';
import { exportPNG } from './export.js';
import { applyPreset, type PresetName } from './presets.js';

const canvas = document.getElementById('canvas') as HTMLCanvasElement;
const ctx = canvas.getContext('2d')!;

// Initial arrow state
const arrow: ArrowState = {
  start:   { x: 200, y: 360 },
  end:     { x: 1080, y: 360 },
  control: { x: 640, y: 200 },
  style: defaultStyle(),
};

function redraw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawArrow(ctx, arrow);
  handles.drawHandles(ctx);
}

const handles = new HandleManager(canvas, arrow, redraw);

// Style controls
bindControls(arrow.style, () => redraw());

// Bend control — moves the quadratic control point perpendicular to the start→end axis
function applyBend(bend: number) {
  const { start, end } = arrow;
  const mx = (start.x + end.x) / 2;
  const my = (start.y + end.y) / 2;
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const len = Math.hypot(dx, dy);
  if (len === 0) return;
  const px = -dy / len;
  const py =  dx / len;
  arrow.control = { x: mx + px * bend, y: my + py * bend };
}

const bendInput = document.getElementById('ctrl-bend') as HTMLInputElement;
const bendVal   = document.getElementById('val-bend')  as HTMLSpanElement;
bendInput.addEventListener('input', () => {
  const v = parseFloat(bendInput.value);
  bendVal.textContent = String(v);
  applyBend(v);
  redraw();
});
applyBend(parseFloat(bendInput.value));

// Preset buttons
document.querySelectorAll<HTMLButtonElement>('[data-preset]').forEach(btn => {
  btn.addEventListener('click', () => {
    const name = btn.dataset.preset as PresetName;
    const newStyle = applyPreset(arrow.style, name);
    Object.assign(arrow.style, newStyle);
    syncControlsToStyle(arrow.style);

    // For "straight", straighten the control point
    if (name === 'straight') {
      arrow.control = {
        x: (arrow.start.x + arrow.end.x) / 2,
        y: (arrow.start.y + arrow.end.y) / 2,
      };
    }

    document.querySelectorAll('[data-preset]').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    redraw();
  });
});

// Export
document.getElementById('btn-export')!.addEventListener('click', () => {
  exportPNG(arrow);
});

// Cmd/Ctrl+S shortcut
document.addEventListener('keydown', e => {
  if ((e.metaKey || e.ctrlKey) && e.key === 's') {
    e.preventDefault();
    exportPNG(arrow);
  }
});

// Initial draw
redraw();
