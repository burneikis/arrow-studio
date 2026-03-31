import { drawArrow, defaultStyle, type ArrowState } from './arrow.js';
import { HandleManager } from './handles.js';
import { bindControls, syncControlsToStyle } from './controls.js';
import { exportPNG, copyPNG } from './export.js';

const canvas = document.getElementById('canvas') as HTMLCanvasElement;
const ctx = canvas.getContext('2d')!;

// ── Background image ──────────────────────────────────────────────────────────
let bgImage: HTMLImageElement | null = null;

const bgInput = document.getElementById('btn-bg-input') as HTMLInputElement;
const bgLabel = document.getElementById('btn-bg-label') as HTMLElement;
const bgClear = document.getElementById('btn-bg-clear') as HTMLButtonElement;

bgInput.addEventListener('change', () => {
  const file = bgInput.files?.[0];
  if (!file) return;
  const url = URL.createObjectURL(file);
  const img = new Image();
  img.onload = () => {
    bgImage = img;
    bgLabel.textContent = file.name.length > 20 ? file.name.slice(0, 18) + '…' : file.name;
    bgClear.hidden = false;
    redraw();
  };
  img.src = url;
});

bgClear.addEventListener('click', () => {
  bgImage = null;
  bgInput.value = '';
  bgLabel.textContent = 'Import background…';
  bgClear.hidden = true;
  redraw();
});

// ── Arrow state ───────────────────────────────────────────────────────────────
const arrow: ArrowState = {
  start:   { x: 200, y: 360 },
  end:     { x: 1080, y: 360 },
  control: { x: 640, y: 200 },
  style: defaultStyle(),
};

// ── Undo / redo ───────────────────────────────────────────────────────────────
type Snapshot = { start: {x:number;y:number}; end: {x:number;y:number}; control: {x:number;y:number}; style: ReturnType<typeof defaultStyle> };

const history: Snapshot[] = [];
let historyIdx = -1;

function snapshot(): Snapshot {
  return {
    start:   { ...arrow.start },
    end:     { ...arrow.end },
    control: { ...arrow.control },
    style:   { ...arrow.style },
  };
}

function pushHistory() {
  // Drop any redo states
  history.splice(historyIdx + 1);
  history.push(snapshot());
  historyIdx = history.length - 1;
}

function applySnapshot(s: Snapshot) {
  Object.assign(arrow.start, s.start);
  Object.assign(arrow.end, s.end);
  Object.assign(arrow.control, s.control);
  Object.assign(arrow.style, s.style);
  syncControlsToStyle(arrow.style);
  redraw();
}

function undo() {
  if (historyIdx > 0) {
    historyIdx--;
    applySnapshot(history[historyIdx]);
  }
}

function redo() {
  if (historyIdx < history.length - 1) {
    historyIdx++;
    applySnapshot(history[historyIdx]);
  }
}

// ── Redraw ────────────────────────────────────────────────────────────────────
function redraw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  if (bgImage) ctx.drawImage(bgImage, 0, 0, canvas.width, canvas.height);
  drawArrow(ctx, arrow);
  handles.drawHandles(ctx);
}

// ── Handles ───────────────────────────────────────────────────────────────────
const handles = new HandleManager(canvas, arrow, redraw);
handles.onDragEnd = pushHistory;

// ── Style controls ────────────────────────────────────────────────────────────
bindControls(arrow.style, () => { redraw(); }, () => { pushHistory(); redraw(); });

// ── Export / copy ─────────────────────────────────────────────────────────────
document.getElementById('btn-export')!.addEventListener('click', () => {
  exportPNG(arrow, bgImage);
});

document.getElementById('btn-copy')!.addEventListener('click', async () => {
  const btn = document.getElementById('btn-copy') as HTMLButtonElement;
  try {
    await copyPNG(arrow);
    const orig = btn.textContent!;
    btn.textContent = 'Copied!';
    setTimeout(() => { btn.textContent = orig; }, 1500);
  } catch {
    alert('Copy to clipboard failed. Your browser may require HTTPS or clipboard permission.');
  }
});

// ── Keyboard shortcuts ────────────────────────────────────────────────────────
document.addEventListener('keydown', e => {
  if ((e.metaKey || e.ctrlKey) && e.key === 's') {
    e.preventDefault();
    exportPNG(arrow, bgImage);
  }
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z' && !e.shiftKey) {
    e.preventDefault();
    undo();
  }
  if ((e.metaKey || e.ctrlKey) && (e.key.toLowerCase() === 'y' || (e.key.toLowerCase() === 'z' && e.shiftKey))) {
    e.preventDefault();
    redo();
  }
});

// ── Initial state ─────────────────────────────────────────────────────────────
pushHistory(); // record initial state
redraw();

// ── Canvas pan / zoom via scroll ──────────────────────────────────────────────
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
    const delta = -e.deltaY * ZOOM_SPEED;
    const newZoom = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, zoom * (1 + delta)));
    const rect = wrapper.getBoundingClientRect();
    const cx = e.clientX - (rect.left + rect.width / 2);
    const cy = e.clientY - (rect.top + rect.height / 2);
    panX = cx + (panX - cx) * (newZoom / zoom);
    panY = cy + (panY - cy) * (newZoom / zoom);
    zoom = newZoom;
  } else if (e.ctrlKey) {
    panX -= e.deltaY;
  } else {
    panY -= e.deltaY;
    panX -= e.deltaX;
  }

  applyTransform();
}, { passive: false });
