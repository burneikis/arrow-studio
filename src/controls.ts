import type { ArrowStyle } from './arrow.js';

type OnChange = (style: ArrowStyle) => void;

function el<T extends HTMLElement>(id: string): T {
  return document.getElementById(id) as T;
}

function bindRange(id: string, valId: string | null, get: () => number, set: (v: number) => void, factor: number, decimals: number, onLive: () => void, onCommit: () => void) {
  const input = el<HTMLInputElement>(id);
  const valEl = valId ? el<HTMLElement>(valId) : null;
  const fmt = (v: number) => (factor === 1 ? String(Math.round(v)) : v.toFixed(decimals));
  input.addEventListener('input', () => {
    const v = parseFloat(input.value) / factor;
    set(v);
    if (valEl) valEl.textContent = fmt(v);
    onLive();
  });
  input.addEventListener('change', () => {
    onCommit();
  });
  const v = get();
  input.value = String(v * factor);
  if (valEl) valEl.textContent = fmt(v);
}

function bindColor(id: string, get: () => string, set: (v: string) => void, onChange: () => void) {
  const input = el<HTMLInputElement>(id);
  input.value = get();
  input.addEventListener('input', () => { set(input.value); onChange(); });
}

function bindCheckbox(id: string, get: () => boolean, set: (v: boolean) => void, onChange: () => void) {
  const input = el<HTMLInputElement>(id);
  input.checked = get();
  input.addEventListener('change', () => { set(input.checked); onChange(); });
}

export function syncControlsToStyle(style: ArrowStyle) {
  (el<HTMLInputElement>('ctrl-color')).value = style.color;
  (el<HTMLInputElement>('ctrl-stroke')).value = String(style.strokeWidth);
  (el<HTMLElement>('val-stroke')).textContent = String(style.strokeWidth);
  (el<HTMLInputElement>('ctrl-filled')).checked = style.headStyle === 'filled';
  (el<HTMLInputElement>('ctrl-head-length')).value = String(style.headLength);
  (el<HTMLElement>('val-head-length')).textContent = String(style.headLength);
  (el<HTMLInputElement>('ctrl-head-angle')).value = String(style.headAngle);
  (el<HTMLElement>('val-head-angle')).textContent = String(style.headAngle);
  const innerInput = el<HTMLInputElement>('ctrl-head-inner-angle');
  innerInput.max = String(style.headAngle - 4);
  innerInput.value = String(style.headInnerAngle);
  (el<HTMLElement>('val-head-inner-angle')).textContent = String(style.headInnerAngle);
  (el<HTMLInputElement>('ctrl-gap')).value = String(style.gap);
  (el<HTMLElement>('val-gap')).textContent = String(style.gap);
  (el<HTMLInputElement>('ctrl-tail-taper')).value = String(Math.round((style.tailTaper ?? 0) * 100));
  (el<HTMLElement>('val-tail-taper')).textContent = String(Math.round((style.tailTaper ?? 0) * 100));
}

export function bindControls(style: ArrowStyle, onChange: OnChange, onCommit: OnChange) {
  const fire = () => onChange(style);
  const commit = () => onCommit(style);

  bindColor('ctrl-color', () => style.color, v => style.color = v, fire);
  bindRange('ctrl-stroke',     'val-stroke',     () => style.strokeWidth, v => style.strokeWidth = v, 1,  0, fire, commit);
  bindCheckbox('ctrl-filled', () => style.headStyle === 'filled', v => { style.headStyle = v ? 'filled' : 'open'; }, fire);
  bindRange('ctrl-head-length', 'val-head-length', () => style.headLength, v => style.headLength = v, 1, 0, fire, commit);
  bindRange('ctrl-head-angle', 'val-head-angle', () => style.headAngle, v => {
    style.headAngle = v;
    // Inner angle max = outer angle - 4
    const innerInput = el<HTMLInputElement>('ctrl-head-inner-angle');
    const maxInner = v - 4;
    innerInput.max = String(maxInner);
    if (style.headInnerAngle > maxInner) {
      style.headInnerAngle = maxInner;
      innerInput.value = String(maxInner);
      el<HTMLElement>('val-head-inner-angle').textContent = String(maxInner);
    }
  }, 1, 0, fire, commit);
  bindRange('ctrl-head-inner-angle', 'val-head-inner-angle', () => style.headInnerAngle, v => style.headInnerAngle = v, 1, 0, fire, commit);
  bindRange('ctrl-gap',        'val-gap',        () => style.gap,         v => style.gap = v,         1,  0, fire, commit);
  bindRange('ctrl-tail-taper', 'val-tail-taper', () => (style.tailTaper ?? 0) * 100, v => style.tailTaper = v / 100, 1, 0, fire, commit);
}
