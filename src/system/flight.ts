import * as T from "three";
import {
  arc,
  batch,
  flare,
  group,
  mesh,
  radial,
  tau,
  vec,
  type Metals,
} from "./metal";

// The signal is attached to the space between two stations. Its tail samples
// the same bowed path as the moving head, including on backwards journeys.
export function transmission(scene: T.Scene, m: Metals, glow: T.Texture) {
  const root = group(scene),
    head = group(root),
    rotor = group(head);
  const rim = group(head);
  for (let i = 0; i < 6; i++) {
    arc(rotor, m.steel, 0.645, 0.795, 0, 0.106, (i * tau) / 6, 0.91);
    arc(rotor, m.edge, 0.714, 0.726, 0.064, 0.02, (i * tau) / 6, 0.93);
    arc(rotor, m.cyan, 0.587, 0.607, 0.046, 0.03, (i * tau) / 6, 0.67);
    arc(rim, m.blue, 0.886, 0.898, 0, 0.024, (i * tau) / 6, 0.78);
  }
  radial(rim, m.edge, 72, 0.967, 0, 0.055, 0.014, 0.015);
  batch(rotor);
  batch(rim);
  mesh(head, new T.IcosahedronGeometry(0.112, 1), m.white);
  const glowHead = flare(head, glow, 2.4, 0x35daff, 0, 0, 0.125, 0.93);
  const flareLine = flare(head, glow, 1, 0x59ecff, 0, 0, 0.166, 0.8);
  flareLine.scale.set(4, 0.041, 1);
  const lanes = 7,
    points = 44;
  const pos = new T.BufferAttribute(new Float32Array(lanes * points * 3), 3);
  const geometry = new T.BufferGeometry();
  geometry.setAttribute("position", pos);
  const indices: number[] = [],
    rgb: number[] = [];
  for (let j = 0; j < lanes; j++)
    for (let i = 0; i < points; i++) {
      const n = j * points + i;
      if (i) indices.push(n - 1, n);
      const value = Math.pow(1 - i / (points - 1), 1.45);
      rgb.push(value * (j ? 0.05 : 0.42), value * 0.816, value);
    }
  geometry.setIndex(indices);
  geometry.setAttribute("color", new T.Float32BufferAttribute(rgb, 3));
  const ink = new T.LineBasicMaterial({
    vertexColors: true,
    transparent: true,
    blending: T.AdditiveBlending,
    depthWrite: false,
    toneMapped: false,
  });
  const wake = new T.LineSegments(geometry, ink);
  wake.frustumCulled = false;
  root.add(wake);
  const right = vec(),
    up = vec(),
    p = vec(),
    forward = vec();
  function update(
    from: T.Vector3,
    to: T.Vector3,
    q: number,
    camera: T.Camera,
    sign: number,
  ) {
    root.visible = q > 0 && q < 1;
    if (!root.visible) return;
    const height = Math.sin(q * Math.PI);
    const path = (a: number, point: T.Vector3) => {
      const lift = Math.sin(Math.PI * a);
      point.lerpVectors(from, to, a);
      point.z += lift * 3.1;
      point.y += Math.sin(a * tau) * 1.1 * sign;
    };
    path(q, head.position);
    head.quaternion.copy(camera.quaternion);
    rotor.rotation.z = q * 4.9 * sign;
    rim.rotation.z = -q * 2.7 * sign;
    const distance = camera.position.distanceTo(head.position);
    head.scale.setScalar(height * (0.81 + distance * 0.04));
    glowHead.material.opacity = 0.36 + height * 0.53;
    right.setFromMatrixColumn(camera.matrixWorld, 0);
    up.setFromMatrixColumn(camera.matrixWorld, 1);
    forward.subVectors(to, from).normalize();
    ink.opacity = height;
    for (let j = 0; j < lanes; j++)
      for (let i = 0; i < points; i++) {
        const r = i / (points - 1),
          a = Math.max(0, q - r * 0.47);
        path(a, p);
        if (j) {
          const angle = ((j - 1) * tau) / (lanes - 1) + r * 5.4 + q * 3.7;
          const size = Math.sin(r * Math.PI) * height * (0.6 + r * 0.58);
          p.addScaledVector(right, Math.cos(angle) * size);
          p.addScaledVector(up, Math.sin(angle) * size);
          p.addScaledVector(forward, Math.sin(r * 4) * 0.06 * j);
        }
        pos.setXYZ(j * points + i, p.x, p.y, p.z);
      }
    pos.needsUpdate = true;
  }
  return { update };
}
