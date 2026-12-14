import * as T from "three";
import {
  group,
  mesh,
  arc,
  tau,
  flare,
  radial,
  batch,
  type Metals,
} from "./metal";
export function insignia(root: T.Group, m: Metals, glow: T.Texture) {
  const rig = group(root);
  const strips = [
    [
      [11, 2],
      [43, 2],
      [38, 9],
      [15, 9],
    ],
    [
      [11, 2],
      [15, 9],
      [11, 15],
      [0, 22],
    ],
    [
      [0, 22],
      [11, 15],
      [28, 15],
      [23, 22],
    ],
  ];
  const shapes = [
    ...strips,
    ...strips.map((row) => row.map(([x, y]) => [48 - x, 40 - y])),
  ];
  const blades = shapes.map((pts, i) => {
    const shape = new T.Shape(
      pts.map(([x, y]) => new T.Vector2((x - 24) / 8, (20 - y) / 8)),
    );
    const geo = new T.ExtrudeGeometry(shape, {
      depth: 0.34,
      bevelThickness: 0.048,
      bevelSize: 0.029,
      bevelSegments: 3,
    });
    const blade = mesh(rig, geo, i % 3 === 1 ? m.edge : m.silver);
    return blade;
  });
  const ring = group(rig);
  for (let i = 0; i < 12; i++)
    arc(
      ring,
      i % 3 ? m.steel : m.cyan,
      3.15,
      3.17,
      -0.43,
      0.05,
      (tau * i) / 12,
      0.39,
    );
  radial(ring, m.steel, 180, 3.31, -0.42, 0.087, 0.015, 0.04);
  batch(ring);
  flare(rig, glow, 6.9, 0x13caff, 0, 0, -0.2, 0.45);
  let joined = 0;
  return (
    t: number,
    dt: number,
    reduced: boolean,
    drag: number,
    entering: boolean,
  ) => {
    joined = entering ? 0 : reduced ? 1 : Math.min(1, joined + dt * 0.84);
    blades.forEach((b, i) => {
      const u = Math.min(1, Math.max(0, (joined - (i % 3) * 0.112) / 0.776));
      const spread = 1 - u * u * (3 - 2 * u);
      b.position.set(
        Math.cos((i * tau) / 6) * spread * 4,
        Math.sin((i * tau) / 6) * spread * 4,
        spread * i * 0.56,
      );
      b.rotation.z = spread * (i % 2 ? 2 : -2);
      b.rotation.x = Math.sin(u * Math.PI) * (i % 2 ? 0.58 : -0.58);
    });
    rig.rotation.y = 0.18 + drag + 0.16 * Math.sin(t * 0.58);
    ring.rotation.z = t * 0.095;
    return blades;
  };
}
