import { drawArrow, defaultStyle, type ArrowState } from './arrow.js';
import { HandleManager } from './handles.js';
import { bindControls, syncControlsToStyle } from './controls.js';
import { exportPNG } from './export.js';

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

// ── Canvas pan / zoom via scroll ─────────────────────────────────────────────
const wrapper = document.querySelector('.canvas-wrapper') as HTMLElement;

let panX = 0;
let panY = 0;
let zoom = 1;

const MIN_ZOOM = 0.2;
const MAX_ZOOM = 8;
const ZOOM_SPEED = 0.002;

function applyTransform() {
  canvas.style.transform = `translate(${panX}px, ${panY}px) scale(${zoom})`;
}

wrapper.addEventListener('wheel', (e: WheelEvent) => {
  e.preventDefault();

  if (e.altKey) {
    // Alt + scroll → zoom
    const delta = -e.deltaY * ZOOM_SPEED;
    const newZoom = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, zoom * (1 + delta * 10)));
    // Zoom towards cursor position relative to wrapper center
    const rect = wrapper.getBoundingClientRect();
    const cx = e.clientX - (rect.left + rect.width / 2);
    const cy = e.clientY - (rect.top + rect.height / 2);
    panX = cx + (panX - cx) * (newZoom / zoom);
    panY = cy + (panY - cy) * (newZoom / zoom);
    zoom = newZoom;
  } else if (e.ctrlKey) {
    // Ctrl + scroll → pan horizontal
    panX -= e.deltaY;
  } else {
    // Scroll → pan vertical (deltaY) and horizontal (deltaX for trackpads)
    panY -= e.deltaY;
    panX -= e.deltaX;
  }

  applyTransform();
}, { passive: false });
