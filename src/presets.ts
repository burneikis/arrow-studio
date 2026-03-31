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
    headLength: 64,
    strokeWidth: 16,
  },
  chunky: {
    ...defaultStyle(),
    strokeWidth: 36,
    headStyle: 'stealth',
    headLength: 126,
    headAngle: 30,
    headInnerAngle: 29,
  },
  thin: {
    ...defaultStyle(),
    strokeWidth: 6,
    headStyle: 'chevron',
    headLength: 30,
    headAngle: 22,
  },
  'shadow-pop': {
    ...defaultStyle(),
    strokeWidth: 22,
    headStyle: 'triangle',
    headLength: 99,
    headAngle: 28,
  },
};

export function applyPreset(style: ArrowStyle, name: PresetName): ArrowStyle {
  return { ...style, ...PRESETS[name] };
}
