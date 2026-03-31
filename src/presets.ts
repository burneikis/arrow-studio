import type { ArrowStyle } from './arrow.js';
import { defaultStyle } from './arrow.js';

export type PresetName = 'default' | 'straight' | 'chunky' | 'thin' | 'shadow-pop';

export const PRESETS: Record<PresetName, Partial<ArrowStyle>> = {
  default: {
    ...defaultStyle(),
  },
  straight: {
    ...defaultStyle(),
    headStyle: 'triangle',
    headAngle: 25,
    headSize: 4.0,
    strokeWidth: 16,
  },
  chunky: {
    ...defaultStyle(),
    strokeWidth: 36,
    headStyle: 'stealth',
    headSize: 3.5,
    headAngle: 30,
    outlineOn: true,
    outlineColor: '#000000',
    outlineWidth: 6,
  },
  thin: {
    ...defaultStyle(),
    strokeWidth: 6,
    headStyle: 'chevron',
    headSize: 5.0,
    headAngle: 22,
  },
  'shadow-pop': {
    ...defaultStyle(),
    strokeWidth: 22,
    headStyle: 'triangle',
    headSize: 4.5,
    headAngle: 28,
    outlineOn: true,
    outlineColor: '#222222',
    outlineWidth: 5,
  },
};

export function applyPreset(style: ArrowStyle, name: PresetName): ArrowStyle {
  return { ...style, ...PRESETS[name] };
}
