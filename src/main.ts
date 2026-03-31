import { drawArrow, defaultStyle, type ArrowState } from './arrow.js';
import { HandleManager } from './handles.js';
import { bindControls, syncControlsToStyle } from './controls.js';
import { exportPNG, copyPNG } from './export.js';
import {
  BUILTIN_PRESETS,
  loadCustomPresets,
  addCustomPreset,
  deleteCustomPreset,
  applyPreset,
  type CustomPreset,
} from './presets.js';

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

// ── Presets ───────────────────────────────────────────────────────────────────
const presetList = document.getElementById('preset-list')!;
const savePresetRow = document.getElementById('save-preset-row')!;
const savePresetForm = document.getElementById('save-preset-form')!;
const presetNameInput = document.getElementById('preset-name-input') as HTMLInputElement;
const btnSavePreset = document.getElementById('btn-save-preset')!;
const btnPresetConfirm = document.getElementById('btn-preset-confirm')!;
const btnPresetCancel = document.getElementById('btn-preset-cancel')!;

let activePresetId: string | null = null;

function renderPresets() {
  presetList.innerHTML = '';

  // Built-in presets
  for (const [name, style] of Object.entries(BUILTIN_PRESETS)) {
    const btn = document.createElement('button');
    btn.className = 'preset-btn' + (activePresetId === name ? ' active' : '');
    btn.textContent = name;
    btn.addEventListener('click', () => {
      Object.assign(arrow.style, applyPreset(arrow.style, style));
      syncControlsToStyle(arrow.style);
      redraw();
      pushHistory();
      activePresetId = name;
      renderPresets();
    });
    presetList.appendChild(btn);
  }

  // Custom presets
  const customs: CustomPreset[] = loadCustomPresets();
  for (const preset of customs) {
    const wrap = document.createElement('div');
    wrap.className = 'preset-custom-item';

    const btn = document.createElement('button');
    btn.className = 'preset-btn custom' + (activePresetId === preset.id ? ' active' : '');
    btn.textContent = preset.name;
    btn.title = preset.name;
    btn.addEventListener('click', () => {
      Object.assign(arrow.style, applyPreset(arrow.style, preset.style));
      syncControlsToStyle(arrow.style);
      redraw();
      pushHistory();
      activePresetId = preset.id;
      renderPresets();
    });

    const del = document.createElement('button');
    del.className = 'preset-delete';
    del.title = 'Delete preset';
    del.innerHTML = '&times;';
    del.addEventListener('click', (e) => {
      e.stopPropagation();
      deleteCustomPreset(preset.id);
      if (activePresetId === preset.id) activePresetId = null;
      renderPresets();
    });

    wrap.appendChild(btn);
    wrap.appendChild(del);
    presetList.appendChild(wrap);
  }
}

btnSavePreset.addEventListener('click', () => {
  savePresetRow.hidden = true;
  savePresetForm.hidden = false;
  presetNameInput.value = '';
  presetNameInput.focus();
});

btnPresetCancel.addEventListener('click', () => {
  savePresetForm.hidden = true;
  savePresetRow.hidden = false;
});

btnPresetConfirm.addEventListener('click', () => {
  const name = presetNameInput.value.trim();
  if (!name) { presetNameInput.focus(); return; }
  const preset = addCustomPreset(name, arrow.style);
  activePresetId = preset.id;
  savePresetForm.hidden = true;
  savePresetRow.hidden = false;
  renderPresets();
});

presetNameInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') btnPresetConfirm.click();
  if (e.key === 'Escape') btnPresetCancel.click();
});

// ── Initial state ─────────────────────────────────────────────────────────────
pushHistory(); // record initial state
renderPresets();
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
