import type { ArrowStyle } from './arrow.js';
import { defaultStyle } from './arrow.js';

export type BuiltinPresetName = 'default' | 'straight' | 'chunky' | 'thin' | 'shadow-pop';

export interface CustomPreset {
  id: string;
  name: string;
  style: Partial<ArrowStyle>;
}

export const BUILTIN_PRESETS: Record<BuiltinPresetName, Partial<ArrowStyle>> = {
  default: {
    ...defaultStyle(),
  },
  straight: {
    ...defaultStyle(),
    headStyle: 'filled',
    headAngle: 25,
    headLength: 64,
    strokeWidth: 16,
  },
  chunky: {
    ...defaultStyle(),
    strokeWidth: 36,
    headStyle: 'filled',
    headLength: 126,
    headAngle: 30,
    headInnerAngle: 29,
  },
  thin: {
    ...defaultStyle(),
    strokeWidth: 6,
    headStyle: 'open',
    headLength: 30,
    headAngle: 22,
  },
  'shadow-pop': {
    ...defaultStyle(),
    strokeWidth: 22,
    headStyle: 'filled',
    headLength: 99,
    headAngle: 28,
  },
};

const STORAGE_KEY = 'arrow-studio-custom-presets';

export function loadCustomPresets(): CustomPreset[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveCustomPresets(presets: CustomPreset[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(presets));
}

export function addCustomPreset(name: string, style: ArrowStyle): CustomPreset {
  const presets = loadCustomPresets();
  const preset: CustomPreset = {
    id: `custom-${Date.now()}`,
    name,
    style: { ...style },
  };
  presets.push(preset);
  saveCustomPresets(presets);
  return preset;
}

export function deleteCustomPreset(id: string): void {
  const presets = loadCustomPresets().filter(p => p.id !== id);
  saveCustomPresets(presets);
}

export function applyPreset(style: ArrowStyle, preset: Partial<ArrowStyle>): ArrowStyle {
  return { ...style, ...preset };
}
