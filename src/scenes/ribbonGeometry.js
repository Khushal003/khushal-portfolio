import * as THREE from "three";

/**
 * Sweeps a flattened elliptical cross-section along a closed parametric
 * curve. The cross-section twists as it travels and its width breathes, which
 * is what turns a plain tube into a sculptural, ribbon-like surface.
 *
 * - `fn(t)`  : t in [0, 2π] -> [x, y, z]
 * - `twist`  : half-turns of twist over the whole loop (integer keeps it seamless)
 * - `waves`  : integer number of width pulses over the loop
 */
export function buildRibbonGeometry({
  fn,
  segments = 200,
  radial = 12,
  width = 0.25,
  thickness = 0.035,
  widthMod = 0.4,
  waves = 3,
  twist = 4,
  phase = 0,
}) {
  const controlCount = 96;
  const pts = [];
  for (let i = 0; i < controlCount; i++) {
    const t = (i / controlCount) * Math.PI * 2;
    pts.push(new THREE.Vector3(...fn(t)));
  }
  const curve = new THREE.CatmullRomCurve3(pts, true, "centripetal");
  const frames = curve.computeFrenetFrames(segments, true);

  const positions = new Float32Array(segments * radial * 3);
  const p = new THREE.Vector3();
  const n = new THREE.Vector3();
  const b = new THREE.Vector3();

  for (let i = 0; i < segments; i++) {
    const u = i / segments;
    curve.getPoint(u, p);
    const theta = twist * Math.PI * u + phase;
    const c = Math.cos(theta);
    const s = Math.sin(theta);
    n.copy(frames.normals[i]).multiplyScalar(c).addScaledVector(frames.binormals[i], s);
    b.copy(frames.binormals[i]).multiplyScalar(c).addScaledVector(frames.normals[i], -s);
    const w = width * (1 + widthMod * Math.sin(u * Math.PI * 2 * waves + phase));

    for (let j = 0; j < radial; j++) {
      const a = (j / radial) * Math.PI * 2;
      const ca = Math.cos(a) * w;
      const sa = Math.sin(a) * thickness;
      const o = (i * radial + j) * 3;
      positions[o] = p.x + n.x * ca + b.x * sa;
      positions[o + 1] = p.y + n.y * ca + b.y * sa;
      positions[o + 2] = p.z + n.z * ca + b.z * sa;
    }
  }

  const index = [];
  for (let i = 0; i < segments; i++) {
    const i1 = (i + 1) % segments;
    for (let j = 0; j < radial; j++) {
      const j1 = (j + 1) % radial;
      const a = i * radial + j;
      const bb = i1 * radial + j;
      const cc = i1 * radial + j1;
      const d = i * radial + j1;
      index.push(a, bb, d, bb, cc, d);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();
  return geometry;
}

// Three interlocking loops, each with its own character.
export const RIBBONS = [
  {
    // Trefoil: the main, widest ribbon
    fn: (t) => [
      (Math.sin(t) + 2 * Math.sin(2 * t)) * 0.6,
      (Math.cos(t) - 2 * Math.cos(2 * t)) * 0.6,
      -Math.sin(3 * t) * 0.6,
    ],
    width: 0.3, thickness: 0.04, widthMod: 0.35, waves: 3, twist: 6, phase: 0,
    material: { color: "#eef2f6", roughness: 0.1, clearcoat: 0.6 },
  },
  {
    // (2,3) torus-knot loop, tilted
    fn: (t) => {
      const r = 1.5 + 0.7 * Math.cos(3 * t);
      return [r * Math.cos(2 * t) * 0.9, r * Math.sin(2 * t) * 0.9, 0.7 * Math.sin(3 * t) * 0.9];
    },
    width: 0.2, thickness: 0.03, widthMod: 0.5, waves: 5, twist: 4, phase: 1.2,
    rotation: [1.1, 0.4, 0],
    material: { color: "#9fb6c8", roughness: 0.2, clearcoat: 0.3 },
  },
  {
    // Small inner Lissajous loop
    fn: (t) => [
      1.0 * Math.sin(2 * t + 0.4),
      1.2 * Math.cos(3 * t + 0.2),
      0.9 * Math.sin(t + 1),
    ],
    width: 0.13, thickness: 0.025, widthMod: 0.4, waves: 4, twist: 8, phase: 2.1,
    material: { color: "#cdd8e0", roughness: 0.06, clearcoat: 1 },
  },
];
