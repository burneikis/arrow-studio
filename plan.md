# Arrow Studio — Implementation Plan

A focused webapp for creating customizable arrows for YouTube thumbnails, with a transparent PNG export.

---

## Tech Stack

- **Vite + vanilla TypeScript** — fast dev server, no framework overhead needed
- **HTML5 Canvas** — rendering and export
- **No dependencies** — keep it lean and fast

---

## Core Features

### 1. Arrow Rendering
- Render a bezier-curve arrow on a Canvas element with a transparent background
- Default arrow: red (`#FF0000`), slight bend (quadratic bezier), thick stroke, filled arrowhead
- Arrow is defined by:
  - **Start point** and **End point** (position of the tail and tip)
  - **Control point** (defines the bend — single quadratic bezier)
  - **Stroke width** (thickness)
  - **Color** (fill + stroke, same by default)
  - **Arrowhead size** (proportional to stroke width by default)

### 2. Interactive Editing (drag handles)
- Three drag handles rendered on top of the arrow:
  - 🔴 **Tail** — drag to reposition the start
  - 🔴 **Tip** — drag to reposition the end (arrowhead points here)
  - 🔵 **Control point** — drag to adjust the bend
- Handles are rendered as small circles; cursor changes to `grab`/`grabbing`
- Canvas size: **1280×720** (matches YouTube thumbnail ratio)

### 3. Style Controls (sidebar panel)
| Control | Default |
|---|---|
| Color picker | `#FF0000` |
| Stroke width | `18px` |
| Arrowhead size | `2.5×` stroke width |
| Outline / shadow toggle | off |
| Outline color | `#000000` |
| Outline width | `4px` |

### 4. Export
- **"Download PNG"** button exports the canvas at full resolution with a **transparent background**
- Filename: `arrow.png`
- Export omits the drag handles — only the arrow is drawn

### 5. Preset Arrows
- A row of clickable presets to quickly load common arrow styles:
  - Default (red, slight bend right)
  - Straight
  - Sharp curve
  - Bold/chunky
  - Thin pointer

---

## File Structure

```
arrow-studio/
├── index.html
├── style.css
├── src/
│   ├── main.ts          — app entry, wires everything together
│   ├── arrow.ts         — Arrow type, bezier math, draw functions
│   ├── handles.ts       — drag handle hit-testing and interaction
│   ├── controls.ts      — sidebar UI bindings (color, width, etc.)
│   ├── export.ts        — PNG export logic
│   └── presets.ts       — preset arrow definitions
└── plan.md
```

---

## Arrow Drawing Algorithm

1. **Shaft** — draw a quadratic bezier from `start → end` through `controlPoint` using `ctx.quadraticCurveTo`
2. **Arrowhead** — compute the tangent angle at the tip (derivative of bezier at `t=1`), then draw a filled triangle pointing in that direction
3. **Outline** (optional) — draw the same path twice: once wider in outline color, once in fill color on top

```
start ──────(bend)──────► tip
              ↑
         controlPoint
```

---

## Interaction Model

```
mousedown  → hit-test handles → set activeHandle
mousemove  → if activeHandle, update its point → redraw
mouseup    → clear activeHandle
```

Handle hit radius: `12px`

---

## Phases

### Phase 1 — Core canvas + arrow rendering
- Set up Vite project
- Implement `arrow.ts` with bezier draw + arrowhead
- Render default red arrow at startup

### Phase 2 — Drag handles
- Implement `handles.ts`
- Mouse events on canvas move start/end/control points
- Live redraw on drag

### Phase 3 — Style controls
- Build sidebar with color picker, sliders
- Wire to arrow state → redraw on change

### Phase 4 — Export
- Implement clean export (no handles) to transparent PNG
- Download trigger

### Phase 5 — Presets + polish
- Preset buttons
- Responsive layout tweaks
- Checkerboard background behind canvas (to visualise transparency)
- Keyboard shortcut: `Cmd/Ctrl+S` to export

---

## UI Layout

```
┌─────────────────────────────────────────────────┐
│   Arrow Studio                    [Download PNG]│
├──────────────────────────┬──────────────────────┤
│                          │  Style               │
│   Canvas (1280×720)      │  ─────────────────   │
│   (checkerboard bg)      │  Color      [■]      │
│                          │  Width      [──●──]  │
│   ●──────(●)────────►    │  Head size  [──●──]  │
│                          │  Outline    [ ]      │
│                          │                      │
│                          │  Presets             │
│                          │  ─────────────────   │
│                          │  [Default] [Straight]│
│                          │  [Curve]   [Bold]    │
└──────────────────────────┴──────────────────────┘
```

---

## Future Enhancements
- Choose canvas background image
- Undo/redo
