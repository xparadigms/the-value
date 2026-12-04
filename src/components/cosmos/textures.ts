import * as THREE from "three";

// Procedural textures, drawn once on a canvas: no image downloads.

let glow: THREE.Texture | null = null;
/** A soft round falloff, for stars, energy particles and light pulses. */
export function glowTexture() {
  if (glow) return glow;
  const size = 128;
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const g = c.getContext("2d")!;
  const grad = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0, "rgba(255,255,255,1)");
  grad.addColorStop(0.18, "rgba(255,255,255,0.85)");
  grad.addColorStop(0.45, "rgba(255,255,255,0.22)");
  grad.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, size, size);
  glow = new THREE.CanvasTexture(c);
  glow.colorSpace = THREE.SRGBColorSpace;
  return glow;
}

/** Seeded random numbers, so every visit draws the same cosmos. */
export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const nebulaCache = new Map<number, THREE.Texture>();
/** A wispy cloud of overlapping soft blobs: nebula gas in deep space. */
export function nebulaTexture(seed: number) {
  const hit = nebulaCache.get(seed);
  if (hit) return hit;
  const size = 512;
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const g = c.getContext("2d")!;
  const r = rng(seed);
  g.globalCompositeOperation = "lighter";
  for (let i = 0; i < 260; i++) {
    // Blobs cluster toward the middle and thin out at the edges.
    const ang = r() * Math.PI * 2;
    const dist = Math.pow(r(), 1.6) * size * 0.36;
    const x = size / 2 + Math.cos(ang) * dist * 1.25;
    const y = size / 2 + Math.sin(ang) * dist * 0.75;
    const rad = 18 + r() * 90 * (1 - dist / (size * 0.5));
    const a = 0.012 + r() * 0.03;
    const grad = g.createRadialGradient(x, y, 0, x, y, rad);
    grad.addColorStop(0, `rgba(255,255,255,${a})`);
    grad.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = grad;
    g.beginPath();
    g.arc(x, y, rad, 0, Math.PI * 2);
    g.fill();
  }
  // Fade the square's edges so the sprite never shows a border.
  g.globalCompositeOperation = "destination-in";
  const edge = g.createRadialGradient(size / 2, size / 2, size * 0.2, size / 2, size / 2, size / 2);
  edge.addColorStop(0, "rgba(0,0,0,1)");
  edge.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = edge;
  g.fillRect(0, 0, size, size);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  nebulaCache.set(seed, t);
  return t;
}
