import type { ArrowState } from './arrow.js';

const HANDLE_RADIUS = 12;
const CONTROL_RADIUS = 10;

type HandleKey = 'start' | 'end' | 'control' | 'body';

function bezierPoint(t: number, p0: {x:number;y:number}, p1: {x:number;y:number}, p2: {x:number;y:number}) {
  const mt = 1 - t;
  return {
    x: mt * mt * p0.x + 2 * mt * t * p1.x + t * t * p2.x,
    y: mt * mt * p0.y + 2 * mt * t * p1.y + t * t * p2.y,
  };
}

export class HandleManager {
  private active: HandleKey | null = null;
  private lastPos: { x: number; y: number } | null = null;
  onDragEnd: (() => void) | null = null;

  constructor(
    private canvas: HTMLCanvasElement,
    private arrow: ArrowState,
    private onUpdate: () => void
  ) {
    canvas.addEventListener('mousedown', this.onMouseDown);
    canvas.addEventListener('mousemove', this.onMouseMove);
    canvas.addEventListener('mouseup', this.onMouseUp);
    canvas.addEventListener('mouseleave', this.onMouseUp);
  }

  updateArrow(arrow: ArrowState) {
    this.arrow = arrow;
  }

  private canvasPos(e: MouseEvent): { x: number; y: number } {
    const rect = this.canvas.getBoundingClientRect();
    const scaleX = this.canvas.width / rect.width;
    const scaleY = this.canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  }

  private hitTest(pos: { x: number; y: number }): HandleKey | null {
    const { start, end, control } = this.arrow;
    const scaleX = this.canvas.width / this.canvas.getBoundingClientRect().width;
    const r = HANDLE_RADIUS * scaleX;
    if (Math.hypot(pos.x - end.x, pos.y - end.y) <= r) return 'end';
    if (Math.hypot(pos.x - start.x, pos.y - start.y) <= r) return 'start';
    if (Math.hypot(pos.x - control.x, pos.y - control.y) <= r * 0.85) return 'control';
    // Check proximity to arrow curve
    const threshold = 18 * scaleX;
    for (let i = 0; i <= 60; i++) {
      const pt = bezierPoint(i / 60, start, control, end);
      if (Math.hypot(pos.x - pt.x, pos.y - pt.y) <= threshold) return 'body';
    }
    return null;
  }

  private onMouseDown = (e: MouseEvent) => {
    const pos = this.canvasPos(e);
    const hit = this.hitTest(pos);
    if (hit) {
      this.active = hit;
      this.lastPos = pos;
      this.canvas.style.cursor = 'grabbing';
      e.preventDefault();
    }
  };

  private onMouseMove = (e: MouseEvent) => {
    const pos = this.canvasPos(e);
    if (this.active) {
      if (this.active === 'body') {
        const dx = pos.x - this.lastPos!.x;
        const dy = pos.y - this.lastPos!.y;
        this.arrow.start.x += dx;   this.arrow.start.y += dy;
        this.arrow.end.x += dx;     this.arrow.end.y += dy;
        this.arrow.control.x += dx; this.arrow.control.y += dy;
        this.lastPos = pos;
      } else {
        this.arrow[this.active] = pos;
      }
      this.onUpdate();
      return;
    }
    const hit = this.hitTest(pos);
    this.canvas.style.cursor = hit ? 'grab' : 'default';
  };

  private onMouseUp = () => {
    if (this.active !== null) {
      this.active = null;
      this.canvas.style.cursor = 'default';
      this.onDragEnd?.();
    }
  };

  drawHandles(ctx: CanvasRenderingContext2D) {
    const { start, end, control } = this.arrow;

    // Guide line from control to midpoint
    ctx.save();
    ctx.setLineDash([5, 5]);
    ctx.strokeStyle = 'rgba(100,150,255,0.35)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    const mid = {
      x: (start.x + end.x) / 2,
      y: (start.y + end.y) / 2,
    };
    ctx.moveTo(mid.x, mid.y);
    ctx.lineTo(control.x, control.y);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // Start handle
    this.drawHandle(ctx, start.x, start.y, '#FF4444', HANDLE_RADIUS, 'S');
    // End handle
    this.drawHandle(ctx, end.x, end.y, '#FF4444', HANDLE_RADIUS, 'E');
    // Control handle
    this.drawHandle(ctx, control.x, control.y, '#4488FF', CONTROL_RADIUS, 'C');
  }

  private drawHandle(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    color: string,
    radius: number,
    _label: string
  ) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  }

  dispose() {
    this.canvas.removeEventListener('mousedown', this.onMouseDown);
    this.canvas.removeEventListener('mousemove', this.onMouseMove);
    this.canvas.removeEventListener('mouseup', this.onMouseUp);
    this.canvas.removeEventListener('mouseleave', this.onMouseUp);
  }
}
