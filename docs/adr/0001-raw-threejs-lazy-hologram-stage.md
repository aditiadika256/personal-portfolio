# Lazy-Loaded Raw Three.js HologramStage

- **Status:** accepted

We build `HologramStage` directly on raw `three` loaded asynchronously via `React.lazy()`, rather than using `@react-three/fiber` / `@react-three/drei` or eager WebGL initialization per Spread. This avoids bundling React Three Fiber overhead and keeps initial page load fast while preserving full control over a single persistent WebGL context, geometry disposal, and reduced-motion/mobile fallbacks.

## Consequences

- `@react-three/fiber` and `@react-three/drei` are removed from dependencies.
- Mobile viewports and `prefers-reduced-motion: reduce` render a lightweight non-WebGL visual fallback instead of mounting a WebGL context.
