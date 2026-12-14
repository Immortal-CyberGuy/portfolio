import * as T from "three";
import type { View } from "./engine";
import {
  group,
  mesh,
  box,
  painted,
  batch,
  bolt,
  vec,
  type Metals,
} from "./metal";
import { bank, projectFor, bankSize } from "./skills";

// Mill the plates from chamfered outlines. Copper leads and the substrate
// have independent depths so the contacts remain visible at oblique angles.
function plate(
  parent: T.Group,
  mat: T.Material,
  w: number,
  h: number,
  z: number,
  depth: number,
  corner: number,
  bevel = 0.018,
) {
  const x = w / 2,
    y = h / 2,
    k = corner;
  const shape = new T.Shape(
    [
      [-x + k, -y],
      [x - k, -y],
      [x, -y + k],
      [x, y - k],
      [x - k, y],
      [-x + k, y],
      [-x, y - k],
      [-x, -y + k],
    ].map(([x, y]) => new T.Vector2(x, y)),
  );
  const geo = new T.ExtrudeGeometry(shape, {
    depth,
    bevelSize: bevel,
    bevelThickness: bevel,
    bevelSegments: 2,
  });
  return mesh(parent, geo, mat, 0, 0, z);
}
function laminate() {
  const map = painted(1536, 960, (c) => {
    const grad = c.createLinearGradient(0, 0, 1240, 960);
    grad.addColorStop(0, "#1e303e");
    grad.addColorStop(0.5, "#101c28");
    grad.addColorStop(1, "#1a2733");
    c.fillStyle = grad;
    c.fillRect(0, 0, 1536, 960);
    for (let y = 4; y < 960; y += 16)
      for (let x = 8; x < 1536; x += 16) {
        c.fillStyle = x % 64 === 8 && y % 64 === 4 ? "#61798a" : "#35424f";
        c.fillRect(x, y, 1.8, 1.8);
      }
    for (const sign of [-1, 1])
      for (const vertical of [-1, 1]) {
        c.save();
        c.translate(768, 480);
        c.scale(sign, vertical);
        for (let j = 0; j < 14; j++) {
          c.beginPath();
          c.moveTo(72 + j * 10, 0);
          c.lineTo(72 + j * 10, 285 - j * 6);
          c.lineTo(177 + j * 10, 390 - j * 6);
          c.lineTo(582 + j * 7, 390 - j * 6);
          c.lineTo(648 + j * 7, 324 - j * 6);
          c.lineTo(648 + j * 7, 60);
          c.lineWidth = 2;
          c.strokeStyle = j % 4 ? "#263b4b" : "#3c4e5b";
          c.stroke();
          c.fillStyle = "#61717a";
          c.fillRect(645 + j * 7, 55, 6, 6);
        }
        for (let i = 0; i < 74; i++) {
          c.fillStyle = i % 10 ? "#567080" : "#95a6a9";
          c.fillRect(i * 9, 453, 2, i % 5 ? 7 : 14);
        }
        c.restore();
      }
    c.textAlign = "center";
    c.font = "600 22px monospace";
    c.fillStyle = "#8499a7";
    c.fillText("SG  /  SYSTEM MAP", 768, 78);
    c.font = "500 19px monospace";
    c.fillText("PROJECT × TECHNOLOGY", 768, 901);
  });
  const mat = new T.MeshBasicMaterial({ map, toneMapped: false });
  return mat;
}
function processor(parent: T.Group, m: Metals, hero: boolean) {
  const pack = group(parent);
  const w = hero ? 2.28 : 2.02,
    h = hero ? 2.2 : 1.08;
  const edge = new T.MeshBasicMaterial({ color: 0x8cf5ff, toneMapped: false });
  const glass = new T.MeshBasicMaterial({ color: 0x132832, toneMapped: false });
  plate(pack, m.black, w + 0.12, h + 0.12, -0.06, 0.09, 0.13);
  plate(pack, m.silver, w, h, 0.045, 0.19, 0.14, 0.032);
  plate(pack, m.carbon, w - 0.065, h - 0.065, 0.25, 0.038, 0.11);
  plate(pack, edge, w - 0.19, h - 0.19, 0.294, 0.028, 0.1, 0.009);
  plate(pack, glass, w - 0.24, h - 0.24, 0.327, 0.03, 0.085, 0.009);
  const leads = group(pack);
  for (const d of [-1, 1]) {
    for (let j = -6; j <= 6; j++) {
      const x = 0.119 * j;
      box(leads, m.copper, x, d * (h / 2 + 0.058), 0.089, 0.057, 0.185, 0.08);
      box(leads, m.edge, x, d * (h / 2 + 0.14), 0.049, 0.061, 0.074, 0.05);
    }
    const rows = hero ? 6 : 2;
    for (let j = -rows; j <= rows; j++) {
      box(
        leads,
        m.copper,
        d * (w / 2 + 0.074),
        0.124 * j,
        0.09,
        0.21,
        0.065,
        0.079,
      );
      box(
        leads,
        m.edge,
        d * (w / 2 + 0.165),
        0.124 * j,
        0.054,
        0.075,
        0.064,
        0.055,
      );
    }
  }
  batch(leads);
  const sockets = group(pack);
  for (const i of [-1, 1])
    for (const j of [-1, 1]) {
      box(
        sockets,
        m.edge,
        i * (w * 0.5 - 0.09),
        j * (h * 0.5 - 0.087),
        0.315,
        0.06,
        0.028,
        0.025,
      ).rotation.z = (-i * j * Math.PI) / 4;
    }
  batch(sockets);
  return { pack, edge, glass };
}
function layouts(count: number) {
  const slots = [vec(count === 1 ? -1.83 : 0, 0, 0)];
  if (count === 1) return [...slots, vec(1.83, 0, 0)];
  for (const d of [-1, 1]) {
    const rows = d === -1 ? Math.ceil(count / 2) : Math.floor(count / 2);
    for (let j = 0; j < rows; j++)
      slots.push(
        vec(d * 2.91, ((rows - 1) / 2 - j) * (rows === 2 ? 2.19 : 1.61), 0),
      );
  }
  return slots;
}
// One set of tracks per possible fan-out. Only the selected routing is drawn.
function pathsFor(root: T.Group, count: number, m: Metals, signal: T.Material) {
  const g = group(root),
    slots = layouts(count);
  const lines = slots.slice(1).map((p) => {
    const a = slots[0],
      sign = Math.sign(p.x - a.x);
    const sx = a.x + sign * 0.96,
      ex = p.x - sign * 1.06,
      y = p.y;
    const pts = [
      vec(sx, y * 0.41, 0.027),
      vec(sx + sign * 0.35, y * 0.41, 0.027),
      vec(ex - sign * 0.24, y, 0.027),
      vec(ex, y, 0.027),
    ];
    const path = new T.CatmullRomCurve3(pts, false, "centripetal");
    for (const delta of [-0.078, 0, 0.078]) {
      const track = mesh(
        g,
        new T.TubeGeometry(path, 20, delta ? 0.011 : 0.026, 6, false),
        delta ? m.copper : signal,
      );
      track.position.y = delta;
    }
    return path;
  });
  batch(g);
  return { g, lines, slots };
}
export function graph(root: T.Group, m: Metals) {
  const board = group(root),
    frame = group(board);
  plate(frame, m.black, 8.84, 5.54, -0.51, 0.27, 0.44);
  plate(frame, m.steel, 8.85, 5.56, -0.31, 0.16, 0.41, 0.048);
  plate(frame, m.silver, 8.79, 5.51, -0.145, 0.03, 0.395);
  plate(frame, m.carbon, 8.68, 5.42, -0.11, 0.061, 0.36);
  const base = plate(
    frame,
    laminate(),
    8.58,
    5.35,
    -0.046,
    0.028,
    0.345,
    0.004,
  );
  const uv = base.geometry.attributes.uv,
    pos = base.geometry.attributes.position;
  for (let i = 0; i < uv.count; i++)
    uv.setXY(i, pos.getX(i) / 8.6 + 0.5, pos.getY(i) / 5.36 + 0.5);
  const parts = group(frame);
  for (const sx of [-1, 1])
    for (const sy of [-1, 1]) {
      const x = sx * 3.95,
        y = sy * 2.31;
      bolt(parts, m, Math.hypot(x, y), Math.atan2(y, x), 0.005, 0.093);
      for (let i = 0; i < 8; i++)
        box(
          parts,
          m.steel,
          sx * (0.96 + 0.126 * i),
          sy * 2.26,
          0.01,
          0.063,
          0.36,
          0.084,
        );
      for (let i = 0; i < 4; i++)
        box(
          parts,
          i === 0 ? m.cyan : m.steel,
          sx * (3.26 + i * 0.128),
          sy * 2.37,
          0.028,
          0.072,
          0.044,
          0.031,
        );
      for (let i = 0; i < 11; i++)
        box(
          parts,
          m.black,
          sx * 4.293,
          sy * (0.135 + i * 0.174),
          -0.089,
          0.23,
          0.082,
          0.078,
        );
    }
  batch(parts);
  const signal = new T.MeshBasicMaterial({
    color: 0x5fa9ba,
    toneMapped: false,
  });
  const routes = Array.from({ length: bankSize }, (_, i) =>
    pathsFor(board, i + 1, m, signal),
  );
  const chips = Array.from({ length: bankSize + 1 }, (_, i) =>
    processor(board, m, i === 0),
  );
  const packets = new T.InstancedMesh(
    new T.SphereGeometry(0.045, 8, 6),
    m.white,
    bankSize * 4,
  );
  packets.frustumCulled = false;
  board.add(packets);
  const particle = new T.Object3D();
  let key = "",
    birth = 0,
    turn = -0.12,
    pitch = -0.32;
  let names: string[] = [];
  function update(
    v: View,
    t: number,
    drag: number,
    tilt: number,
    dt: number,
    hover: number,
    mobile: boolean,
  ) {
    const next = v.filter + "/" + v.page;
    if (next !== key) {
      key = next;
      birth = t;
      names = bank(v.filter, v.page);
      for (const r of routes) r.g.visible = r === routes[names.length - 2];
      signal.color.setHex(projectFor(names[0]) ? 0x9283da : 0x4acde6);
    }
    const route = routes[names.length - 2];
    const ease = v.reduce ? 1 : 1 - Math.exp(-dt * 8);
    turn +=
      (T.MathUtils.clamp(drag + v.turn, -0.55, 0.55) - 0.095 - turn) * ease;
    pitch +=
      (T.MathUtils.clamp(tilt + v.tilt, -0.25, 0.43) -
        (mobile ? 0.18 : 0.31) -
        pitch) *
      ease;
    board.rotation.set(pitch, turn, 0);
    const age = v.reduce ? 2 : t - birth;
    for (let i = 0; i < chips.length; i++) {
      const { pack, edge, glass } = chips[i],
        p = route.slots[i];
      pack.visible = !!p;
      if (!p) continue;
      const project = !!projectFor(names[i]);
      edge.color.setHex(hover === i ? 0xffffff : project ? 0x69e8ff : 0xb9a2ff);
      glass.color.setHex(
        project
          ? hover === i
            ? 0x245363
            : 0x0c2936
          : hover === i
            ? 0x3d345b
            : 0x201e39,
      );
      const a = T.MathUtils.smoothstep(age - i * 0.046, 0, 0.55);
      if (Math.abs(p.x - pack.position.x) > 0.2) pack.position.copy(p);
      else pack.position.lerp(p, ease);
      pack.position.z =
        0.004 +
        (1 - a) * (i ? 0.64 : 1.1) +
        (i ? 0 : 0.13) +
        (hover === i ? 0.085 : 0);
      pack.scale.setScalar(0.84 + 0.16 * a);
    }
    let n = 0;
    if (!v.reduce)
      route.lines.forEach((line, j) => {
        for (let k = 0; k < 4; k++) {
          const f = (t * 0.57 + j * 0.26 - k * 0.037 + 1) % 1;
          line.getPoint(f, particle.position);
          particle.position.z = 0.06;
          particle.scale.setScalar(1.25 - k * 0.24);
          particle.updateMatrix();
          packets.setMatrixAt(n++, particle.matrix);
        }
      });
    packets.count = n;
    packets.instanceMatrix.needsUpdate = true;
    return chips.slice(0, names.length).map((c) => c.pack);
  }
  return { update };
}
