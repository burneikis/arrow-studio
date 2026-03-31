import type { ArrowState } from './arrow.js';
import { drawArrow } from './arrow.js';

function renderToCanvas(arrow: ArrowState, bgImage: HTMLImageElement | null): HTMLCanvasElement {
  const offscreen = document.createElement('canvas');
  offscreen.width = 1280;
  offscreen.height = 720;
  const ctx = offscreen.getContext('2d')!;
  if (bgImage) {
    ctx.drawImage(bgImage, 0, 0, offscreen.width, offscreen.height);
  }
  drawArrow(ctx, arrow);
  return offscreen;
}

export function exportPNG(arrow: ArrowState, bgImage: HTMLImageElement | null = null) {
  const offscreen = renderToCanvas(arrow, bgImage);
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

export async function copyPNG(arrow: ArrowState, bgImage: HTMLImageElement | null = null) {
  const offscreen = renderToCanvas(arrow, bgImage);
  return new Promise<void>((resolve, reject) => {
    offscreen.toBlob(async blob => {
      if (!blob) { reject(new Error('toBlob failed')); return; }
      try {
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
        resolve();
      } catch (err) {
        reject(err);
      }
    }, 'image/png');
  });
}
