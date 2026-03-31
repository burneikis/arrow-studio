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
    headSize: 2.5,
    strokeWidth: 16,
  },
  chunky: {
    ...defaultStyle(),
    strokeWidth: 36,
    headStyle: 'stealth',
    headSize: 2.2,
    headAngle: 30,
    outlineOn: true,
    outlineColor: '#000000',
    outlineWidth: 6,
  },
  thin: {
    ...defaultStyle(),
    strokeWidth: 6,
    headStyle: 'chevron',
    headSize: 3.0,
    headAngle: 22,
  },
  'shadow-pop': {
    ...defaultStyle(),
    strokeWidth: 22,
    headStyle: 'triangle',
    headSize: 2.5,
    headAngle: 28,
    shadowOn: true,
    shadowBlur: 14,
    shadowColor: '#000000',
    shadowAlpha: 0.6,
    shadowOffsetX: 6,
    shadowOffsetY: 6,
  },
};

export function applyPreset(style: ArrowStyle, name: PresetName): ArrowStyle {
  return { ...style, ...PRESETS[name] };
}
