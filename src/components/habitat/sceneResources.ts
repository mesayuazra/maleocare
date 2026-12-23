import type { BufferGeometry } from 'three';

let supported = false;

// A successful capability probe is reusable. Actual renderer failures and
// context loss still go through each scene's error handling.
export function supportsWebGL() {
  if (supported) return true;
  const context = document.createElement('canvas').getContext('webgl2');
  context?.getExtension('WEBGL_lose_context')?.loseContext();
  supported = Boolean(context);
  return supported;
}

let evict: (() => void) | undefined;

// Retain only the latest deterministic mesh set across preview/detail mounts.
// Three's geometry.dispose() releases renderer buffers, leaving CPU attributes
// reusable. Never cache the canvas, materials, animated objects or renderer.
export function cacheGeometry<T extends Record<string, BufferGeometry>>(build: () => T) {
  let geometry: T | undefined;
  return () => {
    if (!geometry) {
      evict?.();
      geometry = build();
      evict = () => { geometry = undefined; };
    }
    return geometry;
  };
}
