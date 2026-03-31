export type HeadStyle = 'triangle' | 'chevron' | 'stealth';
export type TailStyle = 'flat' | 'round' | 'indent';

export interface ArrowStyle {
  color: string;
  strokeWidth: number;
  headStyle: HeadStyle;
  headSize: number;      // multiplier of strokeWidth
  headAngle: number;     // degrees
  tailStyle: TailStyle;
  gap: number;           // px gap between shaft and arrowhead
  outlineOn: boolean;
  outlineColor: string;
  outlineWidth: number;
}

export interface ArrowState {
  start: { x: number; y: number };
  end: { x: number; y: number };
  control: { x: number; y: number };
  style: ArrowStyle;
}

export function defaultStyle(): ArrowStyle {
  return {
    color: '#FF0000',
    strokeWidth: 18,
    headStyle: 'triangle',
    headSize: 4.0,
    headAngle: 28,
    tailStyle: 'flat',
    gap: 0,
    outlineOn: false,
    outlineColor: '#000000',
    outlineWidth: 4,
  };
}

/** Quadratic bezier point */
function bezierPoint(t: number, p0: {x:number;y:number}, p1: {x:number;y:number}, p2: {x:number;y:number}) {
  const mt = 1 - t;
  return {
    x: mt * mt * p0.x + 2 * mt * t * p1.x + t * t * p2.x,
    y: mt * mt * p0.y + 2 * mt * t * p1.y + t * t * p2.y,
  };
}

/** Tangent direction at t (unnormalized) */
function bezierTangent(t: number, p0: {x:number;y:number}, p1: {x:number;y:number}, p2: {x:number;y:number}) {
  const mt = 1 - t;
  return {
    x: 2 * mt * (p1.x - p0.x) + 2 * t * (p2.x - p1.x),
    y: 2 * mt * (p1.y - p0.y) + 2 * t * (p2.y - p1.y),
  };
}

function normalize(v: {x:number;y:number}) {
  const len = Math.hypot(v.x, v.y);
  return len === 0 ? {x:1,y:0} : {x: v.x/len, y: v.y/len};
}

function hexToRgba(hex: string, alpha: number): string {
  const r = parseInt(hex.slice(1,3), 16);
  const g = parseInt(hex.slice(3,5), 16);
  const b = parseInt(hex.slice(5,7), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}

function drawShaft(ctx: CanvasRenderingContext2D, arrow: ArrowState, endT: number) {
  // endT < 1 to stop shaft before arrowhead tip
  const {start, end, control} = arrow;
  // compute adjusted end point at endT
  const stopPt = bezierPoint(endT, start, control, end);

  ctx.beginPath();
  ctx.moveTo(start.x, start.y);
  ctx.quadraticCurveTo(control.x, control.y, stopPt.x, stopPt.y);
}

function drawArrowhead(ctx: CanvasRenderingContext2D, arrow: ArrowState, fill: boolean, extraHeadLen = 0) {
  const {start, end, control, style} = arrow;
  const tangent = normalize(bezierTangent(1, start, control, end));
  const tip = end;
  const headLen = style.strokeWidth * style.headSize + extraHeadLen;
  const halfAngle = (style.headAngle * Math.PI) / 180;

  const angle = Math.atan2(tangent.y, tangent.x);
  const left  = { x: tip.x - headLen * Math.cos(angle - halfAngle), y: tip.y - headLen * Math.sin(angle - halfAngle) };
  const right = { x: tip.x - headLen * Math.cos(angle + halfAngle), y: tip.y - headLen * Math.sin(angle + halfAngle) };

  ctx.beginPath();
  if (style.headStyle === 'triangle') {
    ctx.moveTo(tip.x, tip.y);
    ctx.lineTo(left.x, left.y);
    ctx.lineTo(right.x, right.y);
    ctx.closePath();
    if (fill) ctx.fill(); else ctx.stroke();
  } else if (style.headStyle === 'chevron') {
    ctx.moveTo(tip.x, tip.y);
    ctx.lineTo(left.x, left.y);
    ctx.moveTo(tip.x, tip.y);
    ctx.lineTo(right.x, right.y);
    ctx.stroke();
  } else if (style.headStyle === 'stealth') {
    const mid = {
      x: tip.x - headLen * 0.55 * Math.cos(angle),
      y: tip.y - headLen * 0.55 * Math.sin(angle),
    };
    ctx.moveTo(tip.x, tip.y);
    ctx.lineTo(left.x, left.y);
    ctx.lineTo(mid.x, mid.y);
    ctx.lineTo(right.x, right.y);
    ctx.closePath();
    if (fill) ctx.fill(); else ctx.stroke();
  }
}

/** How far back to stop the shaft so its edges seamlessly meet the arrowhead sides.
 *  The arrowhead half-width at distance d from tip = d * tan(halfAngle).
 *  The shaft half-width = strokeWidth / 2.
 *  They meet at: d = strokeWidth / (2 * tan(halfAngle))  — the "seam" distance.
 *  gap=0 stops exactly there (no visible gap, arrowhead fill covers shaft end).
 *  gap>0 pulls the shaft further back by that many pixels. */
function shaftEndT(arrow: ArrowState): number {
  const {start, end, control, style} = arrow;
  const halfAngle = (style.headAngle * Math.PI) / 180;
  const seamDist = style.strokeWidth / (2 * Math.tan(halfAngle));
  const stopDist = seamDist + style.gap;
  if (stopDist <= 0) return 1;
  let t = 1;
  const steps = 200;
  for (let i = steps; i >= 0; i--) {
    const tt = i / steps;
    const pt = bezierPoint(tt, start, control, end);
    if (Math.hypot(end.x - pt.x, end.y - pt.y) >= stopDist) {
      t = tt;
      break;
    }
  }
  return t;
}

export function drawArrow(ctx: CanvasRenderingContext2D, arrow: ArrowState) {
  const {style} = arrow;
  ctx.save();

  const endT = shaftEndT(arrow);

  // Outline pass
  if (style.outlineOn) {
    ctx.save();
    ctx.strokeStyle = style.outlineColor;
    ctx.lineWidth = style.strokeWidth + style.outlineWidth * 2;
    ctx.lineCap = style.tailStyle === 'round' ? 'round' : style.tailStyle === 'indent' ? 'square' : 'butt';
    ctx.lineJoin = 'round';

    drawShaft(ctx, arrow, endT);
    ctx.stroke();

    if (style.headStyle !== 'chevron') {
      ctx.fillStyle = style.outlineColor;
    }
    ctx.lineWidth = style.strokeWidth + style.outlineWidth * 2;
    drawArrowhead(ctx, arrow, style.headStyle !== 'chevron', style.outlineWidth);

    ctx.restore();
  }

  // Main fill pass
  ctx.strokeStyle = style.color;
  ctx.fillStyle = style.color;
  ctx.lineWidth = style.strokeWidth;
  ctx.lineCap = style.tailStyle === 'round' ? 'round' : style.tailStyle === 'indent' ? 'square' : 'butt';
  ctx.lineJoin = 'round';

  // Indent tail: draw a small notch
  if (style.tailStyle === 'indent') {
    const {start, end, control} = arrow;
    const tang = normalize(bezierTangent(0, start, control, end));
    const indentDepth = style.strokeWidth * 0.6;
    ctx.save();
    ctx.fillStyle = style.color;
    ctx.beginPath();
    ctx.arc(
      start.x + tang.x * indentDepth * 0.3,
      start.y + tang.y * indentDepth * 0.3,
      style.strokeWidth / 2, 0, Math.PI * 2
    );
    ctx.fill();
    ctx.restore();
  }

  drawShaft(ctx, arrow, endT);
  ctx.stroke();

  drawArrowhead(ctx, arrow, style.headStyle !== 'chevron');

  ctx.restore();
}
