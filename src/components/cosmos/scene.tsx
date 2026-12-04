"use client";

/* three.js objects (materials, uniforms, buffers) are mutated every frame by design. */
/* eslint-disable react-hooks/immutability */

import { Environment, Lightformer, OrbitControls } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Bloom, EffectComposer, Noise, Vignette } from "@react-three/postprocessing";
import { BlendFunction } from "postprocessing";
import { createContext, useContext, useEffect, useMemo, useRef, useState, type RefObject } from "react";
import * as THREE from "three";
import type { Layer } from "@/data/site";
import { glowTexture, nebulaTexture, rng } from "./textures";

/*
 * The Value as a cosmos.
 *   Space      perception: the void where anything could exist (stars, dust, nebulae)
 *   Energy     definition: clouds that drive value and gather molecules into groups
 *   Molecules  creation:   value that has formed, bonded inside each cloud
 *   Bridges    exchange:   channels of light carrying pulses between groups
 *   Control    system:     the plane below ranks each cloud's energy, and the ranks shift over time
 */

type Cluster = { pos: [number, number, number]; radius: number; color: string; base: number; phase: number };

const CLUSTERS: Cluster[] = [
  { pos: [-3.4, 0.5, -0.8], radius: 1.25, color: "#6f8cff", base: 1.0, phase: 0 },
  { pos: [2.9, 1.2, -1.8], radius: 1.1, color: "#a98bff", base: 0.86, phase: 2.1 },
  { pos: [0.3, -0.5, 1.3], radius: 1.0, color: "#2fd1a8", base: 0.76, phase: 4.0 },
  { pos: [3.9, -0.8, 1.7], radius: 0.85, color: "#ff9d4d", base: 0.66, phase: 1.0 },
  { pos: [-2.3, -1.0, 2.6], radius: 0.8, color: "#ff6b8b", base: 0.6, phase: 3.1 },
];
const BRIDGES: [number, number][] = [
  [0, 1],
  [0, 2],
  [2, 3],
  [1, 3],
  [2, 4],
  [0, 4],
  [1, 2],
];
const PLANE_Y = -2.9;
const RINGS = [1.4, 2.5, 3.6, 4.7, 5.8];

/** Shared per-frame state: each cloud's energy (0..~1.3) and its rank (0 = strongest). */
type World = { energy: number[]; rank: number[]; focus: Layer | null };
const WorldCtx = createContext<RefObject<World> | null>(null);
const useWorld = () => useContext(WorldCtx)!;

/** How present a layer is: 1 normally, brighter when focused, faded when another layer is. */
function useLevel(layer: Layer, floor = 0.08) {
  const world = useWorld();
  const v = useRef(1);
  useFrame((_, dt) => {
    const f = world.current.focus;
    const target = f == null ? 1 : f === layer ? 1.35 : floor;
    v.current += (target - v.current) * Math.min(1, dt * 2.5);
  });
  return v;
}

/** Drives each cloud's energy up and down over time and re-ranks them. */
function EnergyDriver() {
  const world = useWorld();
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    const w = world.current;
    CLUSTERS.forEach((c, i) => (w.energy[i] = c.base + 0.3 * Math.sin(t * 0.16 + c.phase) + 0.06 * Math.sin(t * 0.53 + c.phase * 2)));
    const order = CLUSTERS.map((_, i) => i).sort((a, b) => w.energy[b] - w.energy[a]);
    order.forEach((ci, r) => (w.rank[ci] = r));
  });
  return null;
}

/* ---------------------------------------------------------------- Space */

const STAR_VS = /* glsl */ `
  uniform float uTime; uniform float uPR; uniform float uLevel;
  attribute vec3 aColor; attribute vec3 aRand;
  varying vec3 vColor; varying float vAlpha;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mv;
    float tw = 0.65 + 0.35 * sin(uTime * (0.6 + aRand.y * 2.2) + aRand.z * 6.2831);
    gl_PointSize = (0.8 + aRand.x * aRand.x * 3.2) * uPR;
    vColor = aColor;
    vAlpha = tw * clamp(uLevel, 0.0, 1.4);
  }`;
const SPRITE_FS = /* glsl */ `
  uniform sampler2D uTex;
  varying vec3 vColor; varying float vAlpha;
  void main() {
    float a = texture2D(uTex, gl_PointCoord).a * vAlpha;
    if (a < 0.003) discard;
    gl_FragColor = vec4(vColor, a);
  }`;

function Stars({ count = 3600 }) {
  const level = useLevel("space", 0.45);
  const { gl } = useThree();
  const [geo, mat] = useMemo(() => {
    const r = rng(7);
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const rnd = new Float32Array(count * 3);
    // Real star colors, weighted toward white and pale blue.
    const temps = ["#9db4ff", "#aabfff", "#cad7ff", "#f8f7ff", "#fff4ea", "#ffd2a1", "#ffcc6f"];
    const c = new THREE.Color();
    for (let i = 0; i < count; i++) {
      const u = r() * 2 - 1;
      const th = r() * Math.PI * 2;
      const rad = 38 + r() * 50;
      const s = Math.sqrt(1 - u * u);
      pos.set([rad * s * Math.cos(th), rad * u * 0.8, rad * s * Math.sin(th)], i * 3);
      c.set(temps[Math.floor(Math.pow(r(), 0.7) * temps.length) % temps.length]).multiplyScalar(0.7 + r() * 0.9);
      col.set([c.r, c.g, c.b], i * 3);
      rnd.set([r(), r(), r()], i * 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("aColor", new THREE.BufferAttribute(col, 3));
    g.setAttribute("aRand", new THREE.BufferAttribute(rnd, 3));
    const m = new THREE.ShaderMaterial({
      vertexShader: STAR_VS,
      fragmentShader: SPRITE_FS,
      uniforms: { uTime: { value: 0 }, uPR: { value: gl.getPixelRatio() }, uLevel: { value: 1 }, uTex: { value: glowTexture() } },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    return [g, m];
  }, [count, gl]);
  useFrame(({ clock }) => {
    mat.uniforms.uTime.value = clock.elapsedTime;
    mat.uniforms.uLevel.value = level.current;
  });
  return <points geometry={geo} material={mat} frustumCulled={false} />;
}

const DUST_VS = /* glsl */ `
  uniform float uTime; uniform float uScale; uniform float uLevel;
  attribute vec3 aRand;
  varying vec3 vColor; varying float vAlpha;
  void main() {
    vec3 p = position;
    p.x += sin(uTime * 0.05 + aRand.x * 40.0) * 0.4;
    p.y += sin(uTime * 0.07 + aRand.y * 40.0) * 0.3;
    p.z += cos(uTime * 0.06 + aRand.z * 40.0) * 0.4;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = 0.035 * (0.4 + aRand.x) * uScale / -mv.z;
    vColor = vec3(0.75, 0.82, 1.0);
    vAlpha = (0.25 + 0.5 * aRand.y) * (0.6 + 0.4 * sin(uTime * 0.8 + aRand.z * 30.0)) * uLevel;
  }`;

/** Faint drifting dust through the whole volume: the potential for anything to form. */
function Dust({ count = 2200 }) {
  const level = useLevel("space", 0.25);
  const [geo, mat] = useMemo(() => {
    const r = rng(11);
    const pos = new Float32Array(count * 3);
    const rnd = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos.set([(r() - 0.5) * 18, (r() - 0.5) * 9, (r() - 0.5) * 12], i * 3);
      rnd.set([r(), r(), r()], i * 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("aRand", new THREE.BufferAttribute(rnd, 3));
    const m = new THREE.ShaderMaterial({
      vertexShader: DUST_VS,
      fragmentShader: SPRITE_FS,
      uniforms: { uTime: { value: 0 }, uScale: { value: 1000 }, uLevel: { value: 1 }, uTex: { value: glowTexture() } },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    return [g, m];
  }, [count]);
  useFrame(({ clock, size, camera }) => {
    mat.uniforms.uTime.value = clock.elapsedTime;
    mat.uniforms.uScale.value = size.height / (2 * Math.tan(THREE.MathUtils.degToRad((camera as THREE.PerspectiveCamera).fov / 2)));
    mat.uniforms.uLevel.value = level.current;
  });
  return <points geometry={geo} material={mat} frustumCulled={false} />;
}

const NEBULAE = [
  { pos: [-14, 5, -34], scale: 46, color: "#2a3f9e", opacity: 0.5, seed: 3, rot: 0.3 },
  { pos: [16, -3, -38], scale: 54, color: "#5b2a8c", opacity: 0.42, seed: 5, rot: -0.5 },
  { pos: [2, 10, -44], scale: 60, color: "#0f5c6b", opacity: 0.3, seed: 9, rot: 1.2 },
  { pos: [-6, -9, -30], scale: 36, color: "#7a2c4a", opacity: 0.22, seed: 13, rot: 2.1 },
] as const;

function Nebulae() {
  const level = useLevel("space", 0.5);
  const mats = useMemo(
    () =>
      NEBULAE.map(
        (n) =>
          new THREE.SpriteMaterial({
            map: nebulaTexture(n.seed),
            color: n.color,
            opacity: n.opacity,
            transparent: true,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
            rotation: n.rot,
          }),
      ),
    [],
  );
  useFrame(() => mats.forEach((m, i) => (m.opacity = NEBULAE[i].opacity * Math.min(1.2, level.current))));
  return (
    <>
      {NEBULAE.map((n, i) => (
        <sprite key={n.seed} material={mats[i]} position={n.pos as unknown as [number, number, number]} scale={[n.scale, n.scale * 0.62, 1]} />
      ))}
    </>
  );
}

/* --------------------------------------------------------------- Energy */

const CLOUD_VS = /* glsl */ `
  uniform float uTime; uniform float uScale; uniform float uSize; uniform float uOpacity;
  uniform vec3 uColor; uniform float uRadius;
  attribute vec4 aRand;
  varying vec3 vColor; varying float vAlpha;
  void main() {
    vec3 p = position;
    float r = length(p.xz);
    float ang = uTime * (0.22 / (0.3 + r)) * (0.6 + aRand.y);
    float c = cos(ang), s = sin(ang);
    p.xz = mat2(c, -s, s, c) * p.xz;
    p += 0.07 * vec3(sin(uTime * 0.7 + aRand.w * 10.0), cos(uTime * 0.5 + aRand.z * 8.0), sin(uTime * 0.4 + aRand.y * 9.0));
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * (0.3 + aRand.x * 1.2) * uScale / -mv.z;
    float d = length(position) / uRadius;
    // Hot, near-white core; the cloud's own color toward the edge.
    vColor = mix(vec3(1.0, 0.97, 0.92), uColor, smoothstep(0.0, 0.55, d)) * (1.25 - 0.5 * d);
    vAlpha = uOpacity * (0.55 + 0.45 * sin(uTime * 1.1 + aRand.w * 20.0)) * (1.0 - smoothstep(0.7, 1.25, d));
  }`;

function EnergyCloud({ index, cluster, count = 1500 }: { index: number; cluster: Cluster; count?: number }) {
  const world = useWorld();
  const level = useLevel("energy", 0.1);
  const light = useRef<THREE.PointLight>(null);
  const core = useRef<THREE.Sprite>(null);
  const [geo, mat, coreMat] = useMemo(() => {
    const r = rng(100 + index);
    const pos = new Float32Array(count * 3);
    const rnd = new Float32Array(count * 4);
    const gauss = () => (r() + r() + r() + r() - 2) / 2; // roughly normal, bounded
    for (let i = 0; i < count; i++) {
      // A flattened, slightly lumpy cloud.
      const lump = 1 + 0.35 * Math.sin(i * 0.37);
      pos.set([gauss() * cluster.radius * 1.15 * lump, gauss() * cluster.radius * 0.7, gauss() * cluster.radius * 1.15 * lump], i * 3);
      rnd.set([r(), r(), r(), r()], i * 4);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("aRand", new THREE.BufferAttribute(rnd, 4));
    const m = new THREE.ShaderMaterial({
      vertexShader: CLOUD_VS,
      fragmentShader: SPRITE_FS,
      uniforms: {
        uTime: { value: 0 },
        uScale: { value: 1000 },
        uSize: { value: 0.16 },
        uOpacity: { value: 0.5 },
        uColor: { value: new THREE.Color(cluster.color) },
        uRadius: { value: cluster.radius },
        uTex: { value: glowTexture() },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const cm = new THREE.SpriteMaterial({ map: glowTexture(), color: cluster.color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.3 });
    return [g, m, cm];
  }, [cluster, count, index]);

  useFrame(({ clock, size, camera }) => {
    const e = world.current.energy[index] ?? cluster.base;
    const lv = level.current;
    mat.uniforms.uTime.value = clock.elapsedTime + index * 7;
    mat.uniforms.uScale.value = size.height / (2 * Math.tan(THREE.MathUtils.degToRad((camera as THREE.PerspectiveCamera).fov / 2)));
    mat.uniforms.uOpacity.value = 0.22 * lv * (0.45 + e * 0.75);
    mat.uniforms.uSize.value = 0.11 + 0.08 * e;
    coreMat.opacity = 0.22 * lv * e;
    if (core.current) core.current.scale.setScalar(cluster.radius * (1.6 + e * 0.9));
    if (light.current) light.current.intensity = 5 * e * Math.max(0.35, Math.min(1.2, lv));
  });

  return (
    <>
      <points geometry={geo} material={mat} frustumCulled={false} />
      <sprite ref={core} material={coreMat} />
      <pointLight ref={light} color={cluster.color} distance={cluster.radius * 4.5} decay={1.6} />
    </>
  );
}

/* ------------------------------------------------------------ Molecules */

type Atom = { p: THREE.Vector3; r: number; kind: number };
type Molecule = { atoms: Atom[]; bonds: [number, number][]; offset: THREE.Vector3; axis: THREE.Vector3; speed: number };

const ATOM_COLORS = ["#30343c", "#f1f1ee", "#e5484d", "#3e63dd", "#d9a441"];

function buildMolecules(seed: number, cluster: Cluster): Molecule[] {
  const r = rng(seed);
  const n = Math.round(4 + cluster.radius * 4);
  const out: Molecule[] = [];
  for (let m = 0; m < n; m++) {
    const size = 3 + Math.floor(r() * 6);
    const atoms: Atom[] = [{ p: new THREE.Vector3(), r: 0.1, kind: 0 }];
    const bonds: [number, number][] = [];
    const degree = [0];
    let guard = 0;
    while (atoms.length < size && guard++ < 200) {
      const from = Math.floor(r() * atoms.length);
      if (degree[from] >= 4) continue;
      const dir = new THREE.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).normalize();
      const kind = r() < 0.45 ? 0 : r() < 0.5 ? 1 : r() < 0.6 ? 2 : r() < 0.7 ? 3 : 4;
      const rad = kind === 1 ? 0.065 : 0.085 + r() * 0.03;
      const p = atoms[from].p.clone().addScaledVector(dir, atoms[from].r + rad + 0.13);
      if (atoms.some((a) => a.p.distanceTo(p) < a.r + rad + 0.06)) continue;
      atoms.push({ p, r: rad, kind });
      degree.push(1);
      degree[from]++;
      bonds.push([from, atoms.length - 1]);
    }
    // Center the molecule on its own middle.
    const c = atoms.reduce((s, a) => s.add(a.p), new THREE.Vector3()).divideScalar(atoms.length);
    atoms.forEach((a) => a.p.sub(c));
    const u = r() * 2 - 1;
    const th = r() * Math.PI * 2;
    const d = Math.cbrt(r()) * cluster.radius * 0.72;
    const s = Math.sqrt(1 - u * u);
    out.push({
      atoms,
      bonds,
      offset: new THREE.Vector3(d * s * Math.cos(th), d * u * 0.6, d * s * Math.sin(th)),
      axis: new THREE.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).normalize(),
      speed: 0.15 + r() * 0.35,
    });
  }
  return out;
}

const SPHERE = new THREE.SphereGeometry(1, 32, 24);
const CYL = new THREE.CylinderGeometry(1, 1, 1, 12, 1);
const UP = new THREE.Vector3(0, 1, 0);

function MoleculeMesh({ mol, atomMats, bondMat }: { mol: Molecule; atomMats: THREE.Material[]; bondMat: THREE.Material }) {
  const ref = useRef<THREE.Group>(null);
  useFrame((_, dt) => ref.current?.rotateOnAxis(mol.axis, dt * mol.speed));
  return (
    <group position={mol.offset}>
      <group ref={ref}>
        {mol.atoms.map((a, i) => (
          <mesh key={i} geometry={SPHERE} material={atomMats[a.kind]} position={a.p} scale={a.r} />
        ))}
        {mol.bonds.map(([x, y], i) => {
          const a = mol.atoms[x].p;
          const b = mol.atoms[y].p;
          const mid = a.clone().add(b).multiplyScalar(0.5);
          const len = a.distanceTo(b);
          const q = new THREE.Quaternion().setFromUnitVectors(UP, b.clone().sub(a).normalize());
          return <mesh key={`b${i}`} geometry={CYL} material={bondMat} position={mid} quaternion={q} scale={[0.022, len, 0.022]} />;
        })}
      </group>
    </group>
  );
}

function Molecules({ index, cluster }: { index: number; cluster: Cluster }) {
  const level = useLevel("molecules", 0.12);
  const spin = useRef<THREE.Group>(null);
  const mols = useMemo(() => buildMolecules(500 + index * 31, cluster), [cluster, index]);
  const [atomMats, bondMat] = useMemo(() => {
    const atoms = ATOM_COLORS.map(
      (c, i) =>
        new THREE.MeshPhysicalMaterial({
          color: c,
          roughness: i === 4 ? 0.22 : 0.3,
          metalness: i === 4 ? 0.85 : 0.02,
          clearcoat: 1,
          clearcoatRoughness: 0.08,
          sheen: 0.4,
          sheenColor: new THREE.Color(cluster.color),
          transparent: true,
        }),
    );
    const bond = new THREE.MeshPhysicalMaterial({ color: "#9aa0aa", roughness: 0.35, metalness: 0.6, clearcoat: 0.6, transparent: true });
    return [atoms, bond];
  }, [cluster]);
  useFrame((_, dt) => {
    const o = Math.min(1, level.current);
    atomMats.forEach((m) => (m.opacity = o));
    bondMat.opacity = o;
    const vis = o > 0.02;
    if (spin.current) {
      spin.current.visible = vis;
      spin.current.rotation.y += dt * 0.05;
    }
  });
  return (
    <group ref={spin}>
      {mols.map((m, i) => (
        <MoleculeMesh key={i} mol={m} atomMats={atomMats} bondMat={bondMat} />
      ))}
    </group>
  );
}

/* -------------------------------------------------------------- Bridges */

const PULSE_VS = /* glsl */ `
  uniform float uScale; uniform float uLevel;
  attribute vec3 aColor; attribute float aSize;
  varying vec3 vColor; varying float vAlpha;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = aSize * uScale / -mv.z;
    vColor = aColor * 1.6;
    vAlpha = uLevel;
  }`;

function Bridges() {
  const level = useLevel("bridges", 0.06);
  const PER = 9;
  const { curves, tubes, halo, pulseGeo, pulseMat, lineMat, haloMat } = useMemo(() => {
    const curves = BRIDGES.map(([i, j]) => {
      const a = new THREE.Vector3(...CLUSTERS[i].pos);
      const b = new THREE.Vector3(...CLUSTERS[j].pos);
      const dir = b.clone().sub(a).normalize();
      const a2 = a.clone().addScaledVector(dir, CLUSTERS[i].radius * 0.55);
      const b2 = b.clone().addScaledVector(dir, -CLUSTERS[j].radius * 0.55);
      const mid = a2.clone().add(b2).multiplyScalar(0.5).add(new THREE.Vector3(0, 0.6 + a2.distanceTo(b2) * 0.12, 0));
      return new THREE.QuadraticBezierCurve3(a2, mid, b2);
    });
    const tubes = curves.map((c) => new THREE.TubeGeometry(c, 80, 0.011, 6, false));
    const halo = curves.map((c) => new THREE.TubeGeometry(c, 80, 0.045, 8, false));
    const n = curves.length * PER;
    const pulseGeo = new THREE.BufferGeometry();
    pulseGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    const col = new Float32Array(n * 3);
    const size = new Float32Array(n);
    const ca = new THREE.Color();
    BRIDGES.forEach(([i, j], k) => {
      for (let p = 0; p < PER; p++) {
        // Pulses alternate direction and carry the color of the group they left.
        ca.set(CLUSTERS[p % 2 ? j : i].color).lerp(new THREE.Color("#ffffff"), 0.35);
        col.set([ca.r, ca.g, ca.b], (k * PER + p) * 3);
        size[k * PER + p] = 0.07 + (p % 3) * 0.025;
      }
    });
    pulseGeo.setAttribute("aColor", new THREE.BufferAttribute(col, 3));
    pulseGeo.setAttribute("aSize", new THREE.BufferAttribute(size, 1));
    const pulseMat = new THREE.ShaderMaterial({
      vertexShader: PULSE_VS,
      fragmentShader: SPRITE_FS,
      uniforms: { uScale: { value: 1000 }, uLevel: { value: 1 }, uTex: { value: glowTexture() } },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const lineMat = new THREE.MeshBasicMaterial({ color: "#cfe0ff", transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
    const haloMat = new THREE.MeshBasicMaterial({ color: "#7f9cff", transparent: true, opacity: 0.06, depthWrite: false, blending: THREE.AdditiveBlending });
    return { curves, tubes, halo, pulseGeo, pulseMat, lineMat, haloMat };
  }, []);

  const tmp = useMemo(() => new THREE.Vector3(), []);
  useFrame(({ clock, size, camera }) => {
    const t = clock.elapsedTime;
    const lv = level.current;
    lineMat.opacity = 0.42 * Math.min(1.3, lv);
    haloMat.opacity = 0.07 * Math.min(1.3, lv);
    pulseMat.uniforms.uLevel.value = Math.min(1.3, lv);
    pulseMat.uniforms.uScale.value = size.height / (2 * Math.tan(THREE.MathUtils.degToRad((camera as THREE.PerspectiveCamera).fov / 2)));
    const pos = pulseGeo.attributes.position as THREE.BufferAttribute;
    curves.forEach((c, k) => {
      for (let p = 0; p < PER; p++) {
        let u = (t * (0.07 + (p % 3) * 0.015) + p / PER + k * 0.13) % 1;
        if (p % 2) u = 1 - u;
        c.getPoint(u, tmp);
        pos.setXYZ(k * PER + p, tmp.x, tmp.y, tmp.z);
      }
    });
    pos.needsUpdate = true;
  });

  return (
    <>
      {tubes.map((g, i) => (
        <mesh key={i} geometry={g} material={lineMat} />
      ))}
      {halo.map((g, i) => (
        <mesh key={`h${i}`} geometry={g} material={haloMat} />
      ))}
      <points geometry={pulseGeo} material={pulseMat} frustumCulled={false} />
    </>
  );
}

/* --------------------------------------------------------------- Control */

function SystemPlane() {
  const world = useWorld();
  const level = useLevel("system", 0.1);
  const markers = useRef<(THREE.Group | null)[]>([]);
  const cur = useRef(CLUSTERS.map((c) => new THREE.Vector2(c.pos[0], c.pos[2])));
  const { ringMat, spokeMat, tetherGeo, tetherMat, dotMats, haloMats } = useMemo(() => {
    const ringMat = new THREE.MeshBasicMaterial({ color: "#8fb0ff", transparent: true, opacity: 0.18, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending });
    const spokeMat = new THREE.MeshBasicMaterial({ color: "#8fb0ff", transparent: true, opacity: 0.06, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending });
    const tetherGeo = new THREE.BufferGeometry();
    tetherGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(CLUSTERS.length * 6), 3));
    const tetherMat = new THREE.LineBasicMaterial({ color: "#a8c2ff", transparent: true, opacity: 0.3, depthWrite: false, blending: THREE.AdditiveBlending });
    const dotMats = CLUSTERS.map((c) => new THREE.MeshBasicMaterial({ color: c.color, transparent: true, depthWrite: false, toneMapped: false, side: THREE.DoubleSide }));
    const haloMats = CLUSTERS.map(
      (c) => new THREE.MeshBasicMaterial({ color: c.color, transparent: true, opacity: 0.4, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }),
    );
    return { ringMat, spokeMat, tetherGeo, tetherMat, dotMats, haloMats };
  }, []);

  useFrame((_, dt) => {
    const lv = Math.min(1.3, level.current);
    const w = world.current;
    ringMat.opacity = 0.16 * lv;
    spokeMat.opacity = 0.05 * lv;
    tetherMat.opacity = 0.28 * lv;
    const pos = tetherGeo.attributes.position as THREE.BufferAttribute;
    CLUSTERS.forEach((c, i) => {
      // Each cloud's marker sits on the ring for its current rank: strongest innermost.
      const ang = Math.atan2(c.pos[2], c.pos[0]);
      const ring = RINGS[w.rank[i] ?? i];
      const target = new THREE.Vector2(Math.cos(ang) * ring, Math.sin(ang) * ring);
      cur.current[i].lerp(target, Math.min(1, dt * 1.2));
      const g = markers.current[i];
      const e = w.energy[i] ?? c.base;
      if (g) {
        g.position.set(cur.current[i].x, PLANE_Y + 0.002, cur.current[i].y);
        g.scale.setScalar(0.6 + e * 0.6);
      }
      dotMats[i].opacity = 0.95 * Math.min(1, lv);
      haloMats[i].opacity = 0.35 * lv * e;
      pos.setXYZ(i * 2, c.pos[0], c.pos[1], c.pos[2]);
      pos.setXYZ(i * 2 + 1, cur.current[i].x, PLANE_Y, cur.current[i].y);
    });
    pos.needsUpdate = true;
  });

  return (
    <group>
      <group position={[0, PLANE_Y, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        {RINGS.map((r) => (
          <mesh key={r} material={ringMat}>
            <ringGeometry args={[r - 0.008, r + 0.008, 160]} />
          </mesh>
        ))}
        {Array.from({ length: 12 }, (_, i) => (
          <mesh key={`s${i}`} material={spokeMat} rotation={[0, 0, (i / 12) * Math.PI * 2]} position={[0, 0, 0]}>
            <planeGeometry args={[12, 0.006]} />
          </mesh>
        ))}
      </group>
      {CLUSTERS.map((c, i) => (
        <group
          key={i}
          ref={(el) => {
            markers.current[i] = el;
          }}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <mesh material={dotMats[i]}>
            <circleGeometry args={[0.07, 32]} />
          </mesh>
          <mesh material={haloMats[i]}>
            <ringGeometry args={[0.13, 0.16, 48]} />
          </mesh>
        </group>
      ))}
      <lineSegments geometry={tetherGeo} material={tetherMat} frustumCulled={false} />
    </group>
  );
}

/* ----------------------------------------------------------------- Rig */

function Rig({ drift }: { drift: boolean }) {
  const ref = useRef<THREE.Group>(null);
  useFrame((_, dt) => {
    if (drift && ref.current) ref.current.rotation.y += dt * 0.025;
  });
  return (
    <group ref={ref}>
      <Dust />
      {CLUSTERS.map((c, i) => (
        <group key={i} position={c.pos}>
          <EnergyCloud index={i} cluster={c} />
          <Molecules index={i} cluster={c} />
        </group>
      ))}
      <Bridges />
      <SystemPlane />
    </group>
  );
}

/** Slides the frame sideways (without moving the scene), so a wide hero leaves room for text on the left. */
function ViewShift({ shift }: { shift: number }) {
  const { camera, size } = useThree();
  useEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    const aspect = size.width / size.height;
    const wide = aspect > 1.25;
    const s = wide ? shift : 0;
    // On narrow and portrait screens, widen the lens so more of the cosmos fits.
    cam.fov = wide ? 40 : aspect > 0.8 ? 50 : 62;
    if (s) cam.setViewOffset(size.width, size.height, -size.width * s, 0, size.width, size.height);
    else cam.clearViewOffset();
    cam.updateProjectionMatrix();
  }, [camera, size, shift]);
  return null;
}

function FocusSync({ focus }: { focus: Layer | null }) {
  const world = useWorld();
  useEffect(() => {
    world.current.focus = focus;
  }, [focus, world]);
  return null;
}

type Vec3 = [number, number, number];
export type CosmosProps = { focus?: Layer | null; className?: string; camera?: Vec3; target?: Vec3; shift?: number };

/** The full cosmos scene. Pauses rendering while off screen. */
export default function CosmosScene({ focus = null, className, camera = [0, 1.9, 10.8], target = [0, -0.4, 0], shift = 0 }: CosmosProps) {
  const world = useRef<World>({ energy: CLUSTERS.map((c) => c.base), rank: CLUSTERS.map((_, i) => i), focus });
  const box = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  const [fine, setFine] = useState(false);
  const [still, setStill] = useState(false);

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: "100px" });
    if (box.current) io.observe(box.current);
    const fineMq = matchMedia("(pointer: fine)");
    const stillMq = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      setFine(fineMq.matches);
      setStill(stillMq.matches);
    };
    sync();
    fineMq.addEventListener("change", sync);
    stillMq.addEventListener("change", sync);
    return () => {
      io.disconnect();
      fineMq.removeEventListener("change", sync);
      stillMq.removeEventListener("change", sync);
    };
  }, []);

  return (
    <div ref={box} className={className}>
      <Canvas
        frameloop={visible ? "always" : "never"}
        dpr={[1, 1.75]}
        camera={{ position: camera, fov: 40, near: 0.1, far: 200 }}
        gl={{ antialias: false, powerPreference: "high-performance" }}
        onCreated={({ gl, camera: cam }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 1.05;
          cam.lookAt(...target);
        }}
      >
        <WorldCtx.Provider value={world}>
          <FocusSync focus={focus} />
          <ViewShift shift={shift} />
          <EnergyDriver />
          <color attach="background" args={["#030409"]} />
          <fog attach="fog" args={["#030409", 16, 60]} />
          <ambientLight intensity={0.08} />
          <directionalLight position={[6, 8, 5]} intensity={0.6} color="#dfe8ff" />
          <Environment resolution={128} environmentIntensity={0.55}>
            <Lightformer form="rect" intensity={2.2} position={[0, 6, 4]} scale={[10, 3, 1]} color="#ffffff" />
            <Lightformer form="rect" intensity={1.2} position={[-6, 1, -2]} rotation-y={Math.PI / 2} scale={[6, 4, 1]} color="#8aa6ff" />
            <Lightformer form="rect" intensity={0.9} position={[6, 0, -3]} rotation-y={-Math.PI / 2} scale={[6, 4, 1]} color="#ffb27a" />
            <Lightformer form="ring" intensity={0.8} position={[0, -5, 0]} rotation-x={Math.PI / 2} scale={4} color="#9b8cff" />
          </Environment>
          <Stars />
          <Nebulae />
          <Rig drift={!still && !fine} />
          {fine && <OrbitControls enableZoom={false} enablePan={false} enableDamping autoRotate={!still} autoRotateSpeed={0.3} minPolarAngle={1.05} maxPolarAngle={1.72} target={target} />}
          <EffectComposer multisampling={0}>
            <Bloom mipmapBlur intensity={1.15} luminanceThreshold={0.18} luminanceSmoothing={0.35} radius={0.78} />
            <Noise premultiply blendFunction={BlendFunction.SCREEN} opacity={0.18} />
            <Vignette offset={0.28} darkness={0.82} />
          </EffectComposer>
        </WorldCtx.Provider>
      </Canvas>
    </div>
  );
}
