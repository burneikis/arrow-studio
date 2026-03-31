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
