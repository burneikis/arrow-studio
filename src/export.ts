import type { ArrowState } from './arrow.js';
import { drawArrow } from './arrow.js';

export function exportPNG(arrow: ArrowState) {
  const offscreen = document.createElement('canvas');
  offscreen.width = 1280;
  offscreen.height = 720;
  const ctx = offscreen.getContext('2d')!;
  // transparent by default (no fillRect)
  drawArrow(ctx, arrow);

  offscreen.toBlob(blob => {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'arrow.png';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }, 'image/png');
}
