# Prediction Cone — Project Context

## What this is

A React demo implementing the "Safe Triangle" pattern for nested menus. When a submenu opens, a triangular safe zone is formed between the cursor and the two near corners of the submenu. While the cursor moves inside that triangle, sibling menu items don't steal focus — preventing accidental submenu switches during diagonal mouse movement.

## Stack

React 19, TypeScript, Vite, TailwindCSS, Framer Motion, HeroUI — all in `src/App.tsx`.

## How the logic works

1. **On submenu open:** a triangle is defined between the cursor (`p1`) and the top-left / bottom-left corners of the submenu (`p2`, `p3`).
2. **On `mousemove`:** a point-in-triangle test (Barycentric coordinates) checks if the cursor is inside that triangle.
3. **If inside:** sibling `mouseenter` events are ignored — submenu stays open.
4. **If outside:** a 50ms timeout closes the submenu (prevents flicker).
5. **Directionality guard:** only activate if cursor moves toward the submenu (`dx > 0`).
6. **Performance:** throttled via `requestAnimationFrame`.

The triangle is "frozen" once the cursor enters the submenu — it only updates while the cursor is still left of the submenu's left edge.

## Visual debug

A checkbox toggles an SVG overlay rendering the cone in real-time: dashed red border, three vertex dots (p1 = white with blue stroke, p2/p3 = blue).

## Key file

`src/App.tsx` — everything lives here. `pointInTriangle` is a plain function at the top of the file. No separate hook.

## To reproduce

Implement a nested menu where `onMouseEnter` on sibling items is gated by the triangle check. The core is just ~15 lines of geometry + the frozen-vertices pattern to avoid flickering when the cursor crosses into the submenu.
