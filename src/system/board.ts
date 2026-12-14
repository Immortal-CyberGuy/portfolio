import * as T from "three";
import {
  arc,
  batch,
  box,
  flare,
  group,
  mesh,
  radial,
  vec,
  type Metals,
} from "./metal";
export function board(
  parent: T.Group,
  m: Metals,
  glow: T.Texture,
  tenant = false,
) {
  const cradle = group(parent);
  cradle.rotation.set(-0.53, 0.11, -0.13);
  const pcb = group(cradle);
  const coords = tenant
    ? [
        [-2.25, 2],
        [2.25, 2],
        [0, 1.84],
        [-2.25, 0.2],
        [0, 0.05],
        [2.25, 0.2],
        [-2.25, -1.6],
        [0, -1.6],
        [2.25, -1.6],
      ]
    : [
        [-2.45, 1.96],
        [0, 1.96],
        [2.45, 1.96],
        [2.45, 0.16],
        [0, 0.16],
        [-2.45, 0.16],
        [-2.45, -1.67],
        [-0.12, -1.67],
        [2.48, -1.08],
        [2.48, -2.47],
      ];
  const positions = coords.map(([x, y]) => vec(x, y, 0.205));
  const edges = tenant
    ? [
        [0, 2],
        [1, 2],
        [2, 4],
        [4, 3],
        [4, 5],
        [3, 6],
        [5, 8],
        [6, 7],
        [8, 7],
        [4, 7],
      ]
    : [
        [0, 1],
        [1, 2],
        [2, 3],
        [2, 6],
        [3, 4],
        [3, 6],
        [4, 5],
        [5, 6],
        [6, 7],
        [7, 8],
        [7, 9],
      ];
  for (let i = 0; i < 3; i++)
    box(
      pcb,
      [m.black, m.steel, m.carbon][i],
      0,
      0,
      -0.19 + i * 0.07,
      7.12 - i * 0.05,
      6.12 - i * 0.06,
      0.056,
    );
  for (let i = -33; i <= 33; i++)
    box(pcb, m.black, i * 0.1, 0, -0.014, 0.006, 5.9, 0.004);
  for (let i = 0; i < 9; i++) {
    const y = ((i % 3) - 1) * 1.83,
      x = (Math.floor(i / 3) - 1) * 2.28;
    for (const d of [-1, 1]) {
      for (let j = 0; j < 4; j++) {
        box(
          pcb,
          m.black,
          x + d * (0.75 + j * 0.054),
          y,
          0.002,
          0.019,
          1.1 - j * 0.1,
          0.018,
        );
        box(
          pcb,
          m.steel,
          x + d * (0.75 + j * 0.054),
          y + 0.55 - j * 0.05,
          0.015,
          0.044,
          0.044,
          0.022,
        );
      }
      box(pcb, m.black, x + d * 0.27, y - 0.69, 0.01, 0.37, 0.105, 0.047);
      for (let j = 0; j < 6; j++)
        box(
          pcb,
          j === 0 ? m.copper : m.steel,
          x + d * 0.27 + (j - 2.5) * 0.053,
          y - 0.69,
          0.04,
          0.021,
          0.063,
          0.019,
        );
    }
  }
  if (tenant)
    for (const sign of [-1, 1])
      for (const x of [1.29, 3.32])
        box(pcb, m.blue, sign * x, 0, 0, 0.016, 5.7, 0.008);
  for (let i = 0; i < 4; i++) {
    const x = i % 2 ? 3.31 : -3.31,
      y = i < 2 ? 2.83 : -2.83;
    box(pcb, m.silver, x, y, 0.004, 0.218, 0.024, 0.014);
    box(pcb, m.silver, x, y, 0.004, 0.024, 0.218, 0.014);
  }
  const lines = edges.map(([a, b]) => {
    const from = positions[a],
      to = positions[b];
    const delta = to.clone().sub(from);
    const mid = from.clone().lerp(to, 0.5);
    const cross = a === 2 && b === 6;
    const path = cross
      ? [
          from,
          vec(1.26, 1.96, 0.21),
          vec(1.26, -0.68, 0.21),
          vec(-2.45, -0.68, 0.21),
          to,
        ]
      : !tenant && a === 3 && b === 6
        ? [from, vec(1.67, -0.64, 0.21), vec(-2.45, -0.64, 0.21), to]
        : [from, vec(mid.x, from.y, 0.21), vec(mid.x, to.y, 0.21), to];
    const spline = new T.CatmullRomCurve3(
      path.filter((p, i) => !i || p.distanceTo(path[i - 1]) > 0.01),
      false,
      "catmullrom",
      0.22,
    );
    const link: T.Mesh = mesh(
      cradle,
      new T.TubeGeometry(spline, 52, 0.014, 5),
      m.steel,
    );
    if (!cross && Math.abs(delta.x * delta.y) < 0.01)
      for (let j = -2; j <= 2; j++)
        box(
          pcb,
          j === 1 ? m.copper : m.steel,
          mid.x + j * 0.06 * (delta.y ? 1 : 0),
          mid.y + j * 0.06 * (delta.x ? 1 : 0),
          0,
          Math.abs(delta.x) || 0.013,
          Math.abs(delta.y) || 0.013,
          0.01,
        );
    return { a, b, spline, link };
  });
  batch(pcb);
  const lamps: T.Mesh[] = [],
    nodes = positions.map((p, i) => {
      const g = group(cradle, p.x, p.y, 0);
      const ring = i === 2 || i === 4 || i === 7;
      box(g, m.black, 0, 0, 0.07, 1.21, 0.98, 0.15);
      for (let j = -6; j <= 6; j++)
        for (const k of [-1, 1])
          box(
            g,
            j % 4 === 0 ? m.copper : m.silver,
            j * 0.084,
            k * 0.545,
            0.077,
            0.042,
            0.129,
            0.06,
          );
      box(g, m.steel, 0, 0, 0.169, 1.105, 0.868, 0.082);
      box(g, m.black, 0, 0, 0.227, 1.04, 0.802, 0.071);
      if (ring) {
        for (let j = 0; j < 3; j++)
          arc(
            g,
            j === 1 ? m.carbon : m.silver,
            0.13,
            0.364 - j * 0.031,
            0.29 + j * 0.098,
            0.094,
          );
        radial(g, m.steel, 20, 0.263, 0.54, 0.111, 0.033, 0.023);
      } else {
        for (let j = 0; j < 3; j++)
          box(
            g,
            j === 1 ? m.black : m.steel,
            0,
            0,
            0.293 + j * 0.059,
            0.82 - j * 0.06,
            0.645 - j * 0.061,
            0.061,
          );
        for (let j = -3; j <= 3; j++)
          box(g, m.black, j * 0.072, 0.025, 0.447, 0.038, 0.32, 0.018);
      }
      batch(g);
      const lamp = ring
        ? arc(g, m.cyan, 0.135, 0.195, 0.548, 0.035)
        : box(g, m.cyan, 0, -0.198, 0.457, 0.49, 0.045, 0.016);
      lamps.push(lamp);
      return g;
    });
  const beacon = flare(cradle, glow, 2.1, 0x22daff),
    pulse = flare(cradle, glow, 0.84, 0x30ffff);
  const activeLight = new T.PointLight(0x29deff, 2.4, 2.25);
  cradle.add(activeLight);
  const dot = mesh(cradle, new T.SphereGeometry(0.06, 12, 10), m.white);
  const trail = new T.InstancedMesh(
    new T.SphereGeometry(0.047, 8, 6),
    m.cyan,
    11,
  );
  trail.frustumCulled = false;
  cradle.add(trail);
  const bead = new T.Object3D();
  const waveMat = new T.MeshBasicMaterial({
    color: 0x5df9ff,
    transparent: true,
    depthWrite: false,
    toneMapped: false,
    side: T.DoubleSide,
  });
  const wave = mesh(cradle, new T.RingGeometry(0.69, 0.72, 64), waveMat);
  const pointer = group(cradle);
  for (let j = 0; j < 4; j++) {
    const angle = (j * Math.PI) / 2;
    arc(pointer, m.cyan, 0.76, 0.79, 0, 0.022, angle + 0.19, 0.32);
  }
  batch(pointer);
  let age = 0,
    prior = -1;
  function update(
    path: number[],
    index: number,
    progress: number,
    blocked: boolean,
    focus: number,
    arrival: number,
    dt: number,
    reduced: boolean,
    time: number,
  ) {
    const active = path[index],
      next = path[index + 1];
    const selected = focus >= 0 ? focus : active;
    const denied = blocked && selected === path.at(-1);
    const tint = denied ? 0xffb646 : 0x4ce5ff;
    age = selected !== prior ? 0 : age + dt;
    prior = selected;
    nodes.forEach((n, i) => {
      const on = i === selected;
      const rise = Math.min(1, Math.max(0, (arrival - i * 0.047) * 2.1));
      const grounded = rise * rise * (3 - 2 * rise);
      n.position.z +=
        ((on ? 0.24 : 0) - n.position.z) *
        (reduced ? 1 : 1 - Math.exp(-dt * 11));
      if (grounded < 1) n.position.z = (1 - grounded) * 1.45;
      n.scale.z = 0.18 + 0.82 * grounded;
      n.rotation.z = (1 - grounded) * 0.37 * (i % 2 ? -1 : 1);
      lamps[i].material = on
        ? blocked && i === path.at(-1)
          ? m.gold
          : m.cyan
        : path.slice(0, index).includes(i)
          ? m.blue
          : m.steel;
    });
    beacon.position.copy(positions[selected]);
    beacon.position.z = 0.83;
    activeLight.position.copy(beacon.position);
    activeLight.position.z = 1.3;
    activeLight.color.set(tint);
    beacon.material.opacity = 0.42 + Math.max(0, 0.41 - age * 0.5);
    beacon.material.color.set(tint);
    pointer.position.copy(positions[selected]);
    pointer.position.z = 0.42;
    pointer.rotation.z = time * 0.71;
    pointer.visible = arrival > 0.85;
    for (const child of pointer.children)
      if (child instanceof T.Mesh) child.material = denied ? m.gold : m.cyan;
    wave.visible = !reduced && age < 1 && arrival > 0.63;
    wave.position.copy(positions[selected]);
    wave.position.z = 0.43;
    waveMat.color.set(tint);
    waveMat.opacity = 0.84 * Math.max(0, 1 - age) ** 2;
    wave.scale.setScalar(0.94 + 1.59 * Math.min(1, age));
    trail.visible = false;
    dot.visible = pulse.visible = false;
    for (const l of lines) {
      const current = l.a === active && l.b === next;
      l.link.material = current
        ? m.cyan
        : path.some((a, j) => j < index && l.a === a && path[j + 1] === l.b)
          ? m.blue
          : m.steel;
      if (current && progress > 0) {
        dot.visible = pulse.visible = true;
        const travel = Math.max(0, Math.min(1, (progress - 0.16) * 1.32));
        trail.visible = travel > 0 && travel < 1;
        for (let k = 0; k <= 11; k++) {
          const step = Math.max(0, travel - k * 0.013);
          const a = step * step * (3 - 2 * step);
          l.spline.getPointAt(a, bead.position);
          bead.position.z += 0.57 + 0.14 * Math.sin(a * Math.PI);
          if (!k) dot.position.copy(bead.position);
          else {
            bead.scale.setScalar((12 - k) / 11);
            bead.updateMatrix();
            trail.setMatrixAt(k - 1, bead.matrix);
          }
        }
        trail.instanceMatrix.needsUpdate = true;
        pulse.position.copy(dot.position);
      }
    }
  }
  return { nodes, update };
}
