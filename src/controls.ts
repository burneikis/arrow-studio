import type { ArrowStyle } from './arrow.js';

type OnChange = (style: ArrowStyle) => void;

function el<T extends HTMLElement>(id: string): T {
  return document.getElementById(id) as T;
}

function bindRange(id: string, get: () => number, set: (v: number) => void, factor: number, onChange: () => void) {
  const input = el<HTMLInputElement>(id);
  input.addEventListener('input', () => {
    const v = parseFloat(input.value) / factor;
    set(v);
    onChange();
  });
  const v = get();
  input.value = String(v * factor);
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

export function syncControlsToStyle(style: ArrowStyle) {
  (el<HTMLInputElement>('ctrl-color')).value = style.color;
  (el<HTMLInputElement>('ctrl-stroke')).value = String(style.strokeWidth);
  (el<HTMLSelectElement>('ctrl-head-style')).value = style.headStyle;
  (el<HTMLInputElement>('ctrl-head-size')).value = String(Math.round(style.headSize * 10));
  (el<HTMLInputElement>('ctrl-head-angle')).value = String(style.headAngle);
  (el<HTMLInputElement>('ctrl-gap')).value = String(style.gap);
}

export function bindControls(style: ArrowStyle, onChange: OnChange) {
  const fire = () => onChange(style);

  bindColor('ctrl-color', () => style.color, v => style.color = v, fire);
  bindRange('ctrl-stroke', () => style.strokeWidth, v => style.strokeWidth = v, 1, fire);
  bindSelect('ctrl-head-style', () => style.headStyle, v => style.headStyle = v as any, fire);
  bindRange('ctrl-head-size', () => style.headSize, v => style.headSize = v, 10, fire);
  bindRange('ctrl-head-angle', () => style.headAngle, v => style.headAngle = v, 1, fire);
  bindRange('ctrl-gap', () => style.gap, v => style.gap = v, 1, fire);
}
