import * as T from "three";
import {
  group,
  vec,
  arc,
  bolt,
  batch,
  box,
  radial,
  flare,
  mesh,
  tau,
  painted,
  type Metals,
} from "./metal";
import { neighborhood } from "./data";
import type { View } from "./engine";

export function graph(root: T.Group, m: Metals, glow: T.Texture) {
  const rig = group(root);
  const anchors = Array.from({ length: 15 }, () => group(rig));
  const hub = group(rig);
  for (let i = 0; i < 3; i++) {
    const r = arc(
      hub,
      i === 0 ? m.cyan : m.edge,
      0.47 + i * 0.065,
      0.498 + i * 0.065,
      0,
      0.08,
    );
    r.rotation.set(0.83 * i, 0.62 * i, 0.3 * i);
  }
  const nodes = new T.InstancedMesh(
    new T.OctahedronGeometry(0.21, 1),
    m.silver,
    anchors.length,
  );
  rig.add(nodes);
  const lamps = anchors.map((n, i) =>
    flare(
      n,
      glow,
      i ? 0.95 : 2.24,
      i ? 0x4cccef : 0x22eaff,
      0,
      0,
      0.22,
      i ? 0.46 : 0.8,
    ),
  );
  const lines = anchors.slice(1).map(() => {
    const pts = new T.BufferGeometry().setFromPoints([vec(), vec()]);
    return new T.Line(
      pts,
      new T.LineBasicMaterial({
        color: 0x67cbe8,
        transparent: true,
        opacity: 0.62,
      }),
    );
  });
  rig.add(...lines);
  const temp = new T.Object3D();
  const signals = new T.InstancedMesh(
    new T.IcosahedronGeometry(0.055, 0),
    m.cyan,
    anchors.length,
  );
  signals.frustumCulled = false;
  rig.add(signals);
  let birth = 0;
  // Second-degree relationships use one instanced draw and one line buffer.
  const outer = new T.InstancedMesh(
    new T.OctahedronGeometry(0.075),
    m.blue,
    100,
  );
  const links = new T.BufferGeometry();
  const vectors = new T.BufferAttribute(new Float32Array(600), 3);
  links.setAttribute("position", vectors);
  const spokes = new T.LineSegments(
    links,
    new T.LineBasicMaterial({
      color: 0x4dabbc,
      transparent: true,
      opacity: 0.6,
    }),
  );
  outer.frustumCulled = spokes.frustumCulled = false;
  rig.add(outer, spokes);
  let neighbors: string[][] = [];
  let names: string[] = [],
    last = "";
  function update(v: View, t: number, drag: number, tilt: number, dt: number) {
    if (last !== v.filter) {
      last = v.filter;
      birth = t;
      names = neighborhood(last);
      neighbors = names.map((name) =>
        neighborhood(name).filter((s) => !names.includes(s)),
      );
    }
    let total = 0;
    rig.rotation.set(
      tilt + v.tilt,
      drag + v.turn + Math.sin(t * 0.19) * 0.09,
      0,
    );
    hub.rotation.set(t * 0.34, t * 0.44, 0.19);
    nodes.count = names.length;
    const count = names.length - 1;
    for (let i = 0; i < anchors.length; i++) {
      const a = anchors[i],
        visible = i < names.length;
      a.visible = visible;
      lamps[i].visible = visible;
      if (i) lines[i - 1].visible = visible;
      if (!visible) continue;
      const angle =
        (tau * (i - 1)) / count + (count < 3 ? 0.57 : count % 2 ? 0.37 : 0);
      const goal = i
        ? vec(
            (count < 3 ? 2.67 : 3.04) * Math.cos(angle),
            2.47 * Math.sin(angle),
            1.07 * Math.cos(angle * 3 + 0.6),
          )
        : vec();
      a.position.lerp(goal, v.reduce ? 1 : 1 - Math.exp(-dt * 7));
      temp.position.copy(a.position);
      temp.scale.setScalar(i ? 1 : 1.67);
      temp.rotation.set(t * 0.16, i, 0.4);
      temp.updateMatrix();
      nodes.setMatrixAt(i, temp.matrix);
      if (i) {
        const age = (t - birth) * 0.62 - (i - 1) * 0.065;
        const beat = age <= 0 ? 0 : age % 1;
        const distance = beat * beat * (3 - 2 * beat);
        temp.position.copy(a.position).multiplyScalar(distance);
        temp.scale.setScalar(Math.sin(beat * Math.PI) * 1.24);
        temp.updateMatrix();
        signals.setMatrixAt(i - 1, temp.matrix);
        neighbors[i].forEach((_, j, arr) => {
          if (total >= 100) return;
          const theta = (tau * j) / arr.length + 0.45;
          const radius = count <= 4 ? 1.24 : 0.72;
          temp.position
            .copy(a.position)
            .add(
              vec(
                radius * Math.sin(theta),
                radius * 0.9 * Math.cos(theta),
                0.58 * Math.sin(theta * 2 + 0.1),
              ),
            );
          temp.scale.setScalar(1);
          temp.updateMatrix();
          outer.setMatrixAt(total, temp.matrix);
          vectors.setXYZ(total * 2, a.position.x, a.position.y, a.position.z);
          vectors.setXYZ(
            2 * total + 1,
            temp.position.x,
            temp.position.y,
            temp.position.z,
          );
          total++;
        });
        const attr = lines[i - 1].geometry.attributes.position;
        attr.setXYZ(1, a.position.x, a.position.y, a.position.z);
        attr.needsUpdate = true;
        lines[i - 1].frustumCulled = false;
      }
    }
    nodes.instanceMatrix.needsUpdate = true;
    signals.count = count;
    signals.instanceMatrix.needsUpdate = true;
    signals.visible = !v.reduce;
    nodes.frustumCulled = false;
    outer.count = total;
    outer.instanceMatrix.needsUpdate = true;
    vectors.needsUpdate = true;
    links.setDrawRange(0, 2 * total);
    return anchors.slice(0, names.length);
  }
  return { update };
}
export function vault(root: T.Group, m: Metals, glow: T.Texture) {
  const safe = group(root);
  const shell = group(safe);
  arc(shell, m.black, 0.02, 2.98, -0.59, 0.46);
  arc(shell, m.steel, 2.35, 2.93, -0.33, 0.19);
  arc(shell, m.gold, 2.43, 2.46, -0.217, 0.082);
  arc(shell, m.edge, 2.89, 2.97, -0.25, 0.07);
  radial(shell, m.black, 72, 2.69, -0.208, 0.285, 0.079, 0.074, 0.03, -0.31);
  radial(shell, m.gold, 12, 2.69, -0.161, 0.281, 0.052, 0.072, 0.03, -0.31);
  for (let i = 0; i < 12; i++)
    bolt(shell, m, 2.32, (i * tau) / 12, -0.28, 0.058);
  batch(shell);
  const shutters = Array.from({ length: 6 }, (_, i) => {
    const gate = group(safe);
    gate.rotation.z = (i * tau) / 6;
    arc(gate, m.carbon, 0.073, 2.36, 1.14, 0.212, -0.51, 1.017, 0.053);
    arc(gate, m.steel, 0.37, 2.246, 1.26, 0.106, -0.445, 0.886, 0.043);
    arc(gate, m.gold, 2.03, 2.084, 1.33, 0.048, -0.38, 0.76);
    box(gate, m.black, 1.29, 0, 1.342, 1.16, 0.148, 0.046);
    box(gate, m.gold, 1.29, 0, 1.376, 0.75, 0.033, 0.026);
    bolt(gate, m, 0.61, 0, 1.314, 0.07);
    batch(gate);
    return gate;
  });
  const pieces = Array.from({ length: 6 }, (_, i) => {
    const medal = group(safe);
    const n = [4, 3, 6, 8, 5, 12][i];
    for (let j = 0; j < n; j++) {
      const a = (j * tau) / n;
      arc(medal, m.gold, 1.29, 1.84, 0.08, 0.225, a, tau / n - 0.057, 0.05);
      arc(
        medal,
        m.copper,
        1.42,
        1.706,
        0.209,
        0.032,
        a + 0.05,
        tau / n - 0.153,
      );
      arc(
        medal,
        m.black,
        1.498,
        1.615,
        0.228,
        0.03,
        a + 0.064,
        tau / n - 0.181,
      );
    }
    arc(medal, m.gold, 1.15, 1.25, 0.152, 0.207);
    if (!i)
      for (let j = 0; j < 3; j++)
        box(
          medal,
          j === 1 ? m.silver : m.gold,
          0,
          0.22 - j * 0.36,
          0.195 + j * 0.23,
          1.24,
          0.36,
          0.18,
        ).rotation.z = 0.48;
    if (i === 1)
      for (let j = -6; j <= 6; j++)
        box(
          medal,
          m.gold,
          j * 0.139,
          0,
          0.39,
          0.077,
          1.46 * Math.abs(Math.cos(j * 0.63)) + 0.17,
          0.25,
        );
    if (i === 2)
      for (const s of [-1, 1])
        for (let j = -1; j <= 1; j++)
          box(
            medal,
            j ? m.gold : m.silver,
            j * 0.51,
            s * 0.287,
            0.36,
            0.435,
            0.49,
            0.376,
          );
    if (i === 3 || i === 5)
      for (const s of [-1, 1])
        for (const j of [-1, 1])
          box(
            medal,
            m.gold,
            s * 0.55,
            j * 0.21,
            0.4,
            0.65,
            0.149,
            0.16,
          ).rotation.z = s * j * 0.81;
    if (i === 5)
      box(medal, m.silver, 0, 0, 0.4, 0.16, 1.44, 0.147).rotation.z = -0.22;
    if (i === 4)
      for (let j = -2; j <= 2; j++)
        box(
          medal,
          m.gold,
          j * 0.31,
          -0.16 + 0.104 * j,
          0.4,
          0.188,
          0.93 + 0.208 * j,
          0.17,
        );
    batch(medal);
    const map = painted(512, 512, (c) => {
      c.translate(256, 256);
      c.fillStyle = "#ffdf95";
      c.textAlign = "center";
      c.font = "bold 18px monospace";
      const stamp = [
        "DEVSNAP",
        "LEGALSETU",
        "RAAHI",
        "CODECLASH",
        "ALGOVERSE",
        "1200 +",
      ][i];
      for (let j = 0; j < 4; j++) {
        c.save();
        c.rotate(-stamp.length * 0.036);
        for (const ch of stamp) {
          c.fillText(ch, 0, -208);
          c.rotate(0.081);
        }
        c.restore();
        c.rotate(Math.PI / 2);
      }
    });
    mesh(
      medal,
      new T.PlaneGeometry(3.66, 3.66),
      new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false }),
      0,
      0,
      0.263,
    );
    return medal;
  });
  const interior = flare(safe, glow, 4.8, 0xffae3c, 0, 0, 0.04, 0.33);
  let lock = 0;
  function update(v: View, t: number, dt: number, drag: number) {
    const open = +!!v.phase;
    lock = v.reduce
      ? open
      : Math.max(0, Math.min(1, lock + (open ? 1 : -1) * dt * 0.91));
    const twist = Math.min(1, lock * 3);
    const spread = Math.max(0, (lock - 0.23) / 0.77);
    const slide = spread * spread * (3 - 2 * spread);
    interior.material.opacity = 0.33 + 0.47 * Math.sin(slide * Math.PI);
    safe.rotation.set(-0.15, 0.26 + drag, 0.014);
    shutters.forEach((gate, i) => {
      const a = (i * tau) / 6,
        goal = vec(
          2.81 * Math.cos(a) * slide,
          2.81 * Math.sin(a) * slide,
          -1.75 * slide,
        );
      gate.position.copy(goal);
      gate.rotation.z =
        a + gate.position.z * 0.44 - 0.17 * Math.sin(twist * Math.PI);
    });
    pieces.forEach((p, i) => {
      p.visible = i === v.choice;
      p.position.z = 1.3 * slide * slide;
      p.rotation.z = Math.sin(t * 0.38) * 0.098 - (1 - slide) * 0.88;
    });
    return [...shutters, pieces[v.choice]];
  }
  return { update };
}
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
