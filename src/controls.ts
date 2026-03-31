import type { ArrowStyle } from './arrow.js';

type OnChange = (style: ArrowStyle) => void;

function el<T extends HTMLElement>(id: string): T {
  return document.getElementById(id) as T;
}

function bindRange(id: string, valId: string, factor: number, get: () => number, set: (v: number) => void, onChange: () => void) {
  const input = el<HTMLInputElement>(id);
  const valEl = el<HTMLSpanElement>(valId);
  input.addEventListener('input', () => {
    const v = parseFloat(input.value) / factor;
    set(v);
    valEl.textContent = (v * factor).toFixed(factor === 1 ? 0 : 1);
    onChange();
  });
  // Initialize display
  const v = get();
  input.value = String(v * factor);
  valEl.textContent = (v * factor).toFixed(factor === 1 ? 0 : 1);
}

function bindColor(id: string, get: () => string, set: (v: string) => void, onChange: () => void) {
  const input = el<HTMLInputElement>(id);
  input.value = get();
  input.addEventListener('input', () => { set(input.value); onChange(); });
}

function bindSelect(id: string, get: () => string, set: (v: string) => void, onChange: () => void) {
  const input = el<HTMLSelectElement>(id);
  input.value = get();
  input.addEventListener('change', () => { set(input.value); onChange(); });
}

function bindCheckbox(id: string, get: () => boolean, set: (v: boolean) => void, onChange: () => void) {
  const input = el<HTMLInputElement>(id);
  input.checked = get();
  input.addEventListener('change', () => { set(input.checked); onChange(); });
}

export function syncControlsToStyle(style: ArrowStyle) {
  (el<HTMLInputElement>('ctrl-color')).value = style.color;
  (el<HTMLInputElement>('ctrl-stroke')).value = String(style.strokeWidth);
  (el<HTMLSpanElement>('val-stroke')).textContent = String(style.strokeWidth);
  (el<HTMLSelectElement>('ctrl-head-style')).value = style.headStyle;
  (el<HTMLInputElement>('ctrl-head-size')).value = String(Math.round(style.headSize * 10));
  (el<HTMLSpanElement>('val-head-size')).textContent = style.headSize.toFixed(1);
  (el<HTMLInputElement>('ctrl-head-angle')).value = String(style.headAngle);
  (el<HTMLSpanElement>('val-head-angle')).textContent = String(style.headAngle);
  (el<HTMLSelectElement>('ctrl-tail-style')).value = style.tailStyle;
  // bend: not directly in style — skip here
  (el<HTMLInputElement>('ctrl-opacity')).value = String(Math.round(style.opacity * 100));
  (el<HTMLSpanElement>('val-opacity')).textContent = String(Math.round(style.opacity * 100));
  (el<HTMLInputElement>('ctrl-outline-on')).checked = style.outlineOn;
  (el<HTMLInputElement>('ctrl-outline-color')).value = style.outlineColor;
  (el<HTMLInputElement>('ctrl-outline-width')).value = String(style.outlineWidth);
  (el<HTMLSpanElement>('val-outline-width')).textContent = String(style.outlineWidth);

}

export function bindControls(style: ArrowStyle, onChange: OnChange) {
  const fire = () => onChange(style);

  bindColor('ctrl-color', () => style.color, v => style.color = v, fire);
  bindRange('ctrl-stroke', 'val-stroke', 1, () => style.strokeWidth, v => style.strokeWidth = v, fire);
  bindSelect('ctrl-head-style', () => style.headStyle, v => style.headStyle = v as any, fire);
  bindRange('ctrl-head-size', 'val-head-size', 10, () => style.headSize, v => style.headSize = v, fire);
  bindRange('ctrl-head-angle', 'val-head-angle', 1, () => style.headAngle, v => style.headAngle = v, fire);
  bindSelect('ctrl-tail-style', () => style.tailStyle, v => style.tailStyle = v as any, fire);
  bindRange('ctrl-opacity', 'val-opacity', 100, () => style.opacity, v => style.opacity = v, fire);

  bindCheckbox('ctrl-outline-on', () => style.outlineOn, v => style.outlineOn = v, fire);
  bindColor('ctrl-outline-color', () => style.outlineColor, v => style.outlineColor = v, fire);
  bindRange('ctrl-outline-width', 'val-outline-width', 1, () => style.outlineWidth, v => style.outlineWidth = v, fire);


}
