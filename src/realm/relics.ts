import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import {
  painted,
  place,
  mesh,
  generator,
  flare,
  tau,
  type Resources,
} from "./craft";

type Node = T.Object3D;
type Finish = T.Material;
type XY = [number, number];
type XYZ = [number, number, number];
type Animate = (time: number, focus: number) => void;
const { sin, cos, PI } = Math;

// Bake all fixed ornaments of one finish into a single draw on each moving part.
function cast(group: T.Group) {
  const parts = new Map<Finish, T.BufferGeometry[]>();
  for (const o of [...group.children]) {
    if (!(o instanceof T.Mesh) || Array.isArray(o.material)) continue;
    o.updateMatrix();
    const g: T.BufferGeometry = o.geometry;
    const piece = g.index ? g.toNonIndexed() : g;
    if (piece !== g) g.dispose();
    piece.applyMatrix4(o.matrix);
    const batch = parts.get(o.material) ?? [];
    batch.push(piece);
    parts.set(o.material, batch);
    group.remove(o);
  }
  for (const [mat, batch] of parts) {
    const merged = mergeGeometries(batch);
    mesh(group, merged, mat);
    batch.forEach((piece) => piece.dispose());
  }
}

function workshop(r: Resources) {
  const gold = r.gold;
  const alloy = (color: number, emissive: number, metalness = 0.38) =>
    new T.MeshStandardMaterial({
      color,
      emissive,
      metalness,
      roughness: 0.35,
      bumpMap: r.noise,
      bumpScale: 0.023,
      side: T.DoubleSide,
    });
  const bronze = alloy(0x9b551e, 0x291008);
  const basalt = alloy(0x201f30, 0x05030c);
  const wine = alloy(0x7a1930, 0x370215, 0.21);
  const cobalt = alloy(0x3d5484, 0x12113d, 0.23);
  const light = new T.MeshBasicMaterial({
    color: 0xffe3a2,
    side: T.DoubleSide,
  });
  const crystal = new T.MeshStandardMaterial({
    color: 0x96cafa,
    emissive: 0x6245b2,
    flatShading: true,
    metalness: 0.18,
    roughness: 0.27,
  });
  function halo(
    p: Node,
    x: number,
    y: number,
    z: number,
    size: number,
    color = 0xffb03e,
  ) {
    return place(p, flare(r.glow, color, size, 0.83), x, y, z);
  }
  function gem(
    p: Node,
    m: Finish,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d = w * 0.76,
  ) {
    const obj = mesh(p, new T.OctahedronGeometry(1), m, x, y, z);
    obj.scale.set(w, h, d);
    return obj;
  }
  function round(
    p: Node,
    m: Finish,
    radius: number,
    width: number,
    y = 0,
    z = 0,
    horizontal = false,
  ) {
    const hoop = mesh(p, new T.TorusGeometry(radius, width, 5, 60), m, 0, y, z);
    if (horizontal) hoop.rotation.x = PI / 2;
    return hoop;
  }
  function revolve(p: Node, m: Finish, profile: XY[], n = 48) {
    return mesh(
      p,
      new T.LatheGeometry(
        profile.map(([x, y]) => new T.Vector2(x, y)),
        n,
      ),
      m,
    );
  }
  function wire(p: Node, m: Finish, width: number, points: XYZ[], n = 20) {
    const curve = new T.CatmullRomCurve3(
      points.map(([x, y, z]) => new T.Vector3(x, y, z)),
    );
    return mesh(p, new T.TubeGeometry(curve, n, width, 5, false), m);
  }
  function emboss(
    p: Node,
    m: Finish,
    contour: XY[],
    depth: number,
    z = 0,
    bevel = 0.016,
  ) {
    const section = new T.Shape(contour.map(([x, y]) => new T.Vector2(x, y)));
    return mesh(
      p,
      new T.ExtrudeGeometry(section, {
        depth,
        bevelThickness: bevel,
        bevelSize: bevel,
        bevelSegments: 1,
      }),
      m,
      0,
      0,
      z - depth * 0.5,
    );
  }
  return {
    gold,
    bronze,
    basalt,
    light,
    wine,
    cobalt,
    crystal,
    gem,
    wire,
    round,
    revolve,
    emboss,
    halo,
  };
}
type Kit = ReturnType<typeof workshop>;

// Invented strokes rather than names, excerpts or signatures.
function manuscript(page: boolean, seed: number) {
  const rand = generator(seed);
  const map = painted(512, 768, (c) => {
    const wash = c.createLinearGradient(0, 0, 512, 0);
    for (const [i, col] of (page
      ? ["#865130", "#e4b478", "#ffe7ad", "#e6c991", "#a76a31"]
      : ["#090814", "#272743", "#151723", "#323248", "#0c0d13"]
    ).entries())
      wash.addColorStop(i / 4, col);
    c.fillStyle = wash;
    c.fillRect(0, 0, 512, 768);
    for (let i = 0; i < 12000; i++) {
      c.fillStyle = i % 3 ? "#fff3c012" : "#1e020e22";
      c.fillRect(rand() * 512, rand() * 768, rand() * 5, rand() * 3);
    }
    const ink = page ? "#582814" : "#ffcb6f",
      rubric = page ? "#931f1f" : "#fff5ba";
    c.strokeStyle = ink;
    for (const u of [16, 24, 43, 49]) {
      c.lineWidth = u === 24 ? 6 : 2;
      c.strokeRect(u, u, 512 - 2 * u, 768 - 2 * u);
    }
    c.fillStyle = rubric;
    for (let i = 0; i < 22; i++)
      for (const y of [34, 734]) {
        c.beginPath();
        c.moveTo(36 + i * 21, y - 6);
        c.lineTo(41 + i * 21, y);
        c.lineTo(36 + i * 21, y + 6);
        c.lineTo(31 + i * 21, y);
        c.fill();
      }
    c.save();
    c.translate(256, page ? 192 : 354);
    if (!page) c.scale(1.48, 1.48);
    for (const radius of [35, 64, 94, 99, 122, 127]) {
      c.beginPath();
      c.arc(0, 0, radius, 0, tau);
      c.lineWidth = radius === 94 ? 4 : 2;
      c.stroke();
    }
    for (let i = 0; i < 48; i++) {
      c.rotate(tau / 48);
      c.fillRect(-1, 102, 2, i % 4 ? 8 : 19);
      if (i % 6 === 0) {
        c.beginPath();
        c.moveTo(0, 0);
        c.lineTo(-16, 43);
        c.lineTo(0, 92);
        c.lineTo(16, 43);
        c.closePath();
        c.stroke();
        c.fillRect(-3, 68, 6, 10);
      }
    }
    c.restore();
    for (let i = 0; i < (page ? 12 : 6); i++) {
      const y = page ? 359 + i * 30 : i < 2 ? 94 + i * 30 : 505 + i * 35;
      c.strokeStyle = i % 5 === 0 ? rubric : ink;
      c.lineWidth = 4;
      c.lineCap = "round";
      const end = i % 5 === 4 ? 360 : 438;
      for (let x = 76; x < end; x += 12 + rand() * 8) {
        if (rand() < 0.12) continue;
        c.beginPath();
        c.moveTo(x, y - 12 * rand());
        c.lineTo(x + 5, y + 3);
        c.lineTo(x + 8, y - 5);
        c.lineTo(x + 13, y - 18 * rand());
        c.stroke();
        if (rand() < 0.35) c.fillRect(x + 3, y - 14, 4, 3);
      }
    }
  });
  map.colorSpace = T.SRGBColorSpace;
  return new T.MeshBasicMaterial({ map, side: T.DoubleSide });
}

function tablets(root: T.Group, k: Kit): Animate {
  const { gold, light, basalt, bronze, gem, halo, round, emboss } = k;
  const plates = [-1, 0, 1].map((side) => {
    const slab = place(root, new T.Group(), 0, 0, side ? -0.24 : 0.34);
    const contour: XY[] = [
      [-0.7, -0.99],
      [-0.7, 0.99],
      [-0.52, 1.17],
      [0, 1.52],
      [0.52, 1.17],
      [0.7, 0.99],
      [0.7, -0.99],
      [0.5, -1.17],
      [0, -1.48],
      [-0.5, -1.17],
    ];
    emboss(slab, bronze, contour, 0.23);
    emboss(
      slab,
      gold,
      contour.map(([x, y]) => [x * 0.97, y * 0.97]),
      0.055,
      0.13,
    );
    emboss(
      slab,
      basalt,
      contour.map(([x, y]) => [x * 0.92, y * 0.92]),
      0.07,
      0.155,
    );
    mesh(
      slab,
      new T.PlaneGeometry(1.18, 1.88),
      manuscript(false, side + 19),
      0,
      0,
      0.21,
    );
    for (const s of [-1, 1]) {
      gem(slab, gold, 0, s * 1.15, 0.22, 0.21, 0.27, 0.067);
      gem(slab, light, 0, s * 1.15, 0.278, 0.075, 0.135, 0.045);
      for (let i = -2; i <= 2; i++)
        gem(slab, gold, s * 0.67, i * 0.38, 0.07, 0.071, 0.105, 0.15);
    }
    gem(slab, gold, 0, 0.077, 0.19, 0.128, 0.306, 0.107);
    gem(slab, light, 0, 0.077, 0.286, 0.071, 0.18, 0.075);
    halo(slab, 0, 0.077, 0.37, 1.04);
    slab.scale.setScalar(side ? 0.7 : 1.055);
    cast(slab);
    return slab;
  });
  const compass = place(root, new T.Group(), 0, 0, -0.63);
  for (const radius of [1.38, 1.56, 1.61])
    round(
      compass,
      radius === 1.56 ? gold : light,
      radius,
      radius === 1.56 ? 0.03 : 0.008,
    );
  for (let i = 0; i < 36; i++) {
    const a = (tau * i) / 36;
    gem(
      compass,
      gold,
      1.57 * sin(a),
      1.57 * cos(a),
      0,
      0.034,
      i % 3 ? 0.07 : 0.22,
      0.038,
    ).rotation.z = -a;
  }
  cast(compass);
  return (t, f) => {
    compass.rotation.z = t * 0.075 + 0.5 * f;
    plates.forEach((slab, i) => {
      const s = i - 1;
      slab.position.x = s * (1.15 + f * 0.21);
      slab.position.y = 0.11 * sin(t * 1.24 + i * 2) + (s ? -0.09 : 0.055);
      slab.rotation.y = -s * (0.57 - f * 0.37 + 0.11 * sin(t * 0.8));
      slab.rotation.z = -s * (0.19 - f * 0.14);
    });
  };
}

function folio(root: T.Group, k: Kit): Animate {
  const { gold, bronze, light, wine, round, wire, halo, gem } = k;
  const book = place(root, new T.Group(), 0, -0.12);
  book.rotation.x = -0.26;
  const paper = new T.MeshStandardMaterial({
    color: 0xf1c78e,
    side: T.DoubleSide,
    roughness: 0.82,
  });
  const leaves = [-1, 1].map((side) => {
    const stack = place(book, new T.Group());
    const page = manuscript(true, 54 + side);
    // Sweep the entire stack out of its binding. The reed-thin upper leaves
    // flex a little farther than the gilt fore-edge.
    for (let n = -1; n < 10; n++) {
      const cover = n < 0,
        w = cover ? 1.73 : 1.64 - n * 0.009,
        h = cover ? 1.26 : 1.2;
      const g = new T.PlaneGeometry(1, 1, 22, 3);
      const pos = g.attributes.position;
      for (let j = 0; j < pos.count; j++) {
        const u = pos.getX(j) + 0.5,
          v = pos.getY(j) * 2;
        pos.setXYZ(
          j,
          side * w * u,
          v * h + 0.13 * sin(u * PI),
          n * 0.033 + 0.03 * u + (0.17 + n * 0.025) * sin(u * PI * 0.98),
        );
        g.attributes.uv.setX(j, side < 0 ? 1 - u : u);
      }
      g.computeVertexNormals();
      mesh(stack, g, cover ? wine : n === 9 ? page : n % 4 ? paper : bronze);
    }
    for (const sy of [-1, 1]) {
      wire(stack, gold, 0.045, [
        [0, 1.27 * sy, -0.04],
        [0.83 * side, 1.27 * sy + 0.13, 0.11],
        [1.74 * side, 1.27 * sy, 0],
      ]);
      gem(stack, gold, 1.65 * side, 1.18 * sy, 0.12, 0.13, 0.145, 0.24);
    }
    wire(
      stack,
      bronze,
      0.056,
      [
        [side * 1.73, -1.26, 0],
        [side * 1.73, 1.26, 0],
      ],
      3,
    );
    cast(stack);
    return stack;
  });
  wire(
    book,
    gold,
    0.049,
    [
      [0, -1.31, 0.32],
      [0, 1.29, 0.32],
    ],
    5,
  );
  for (let i = -2; i <= 2; i++)
    gem(book, bronze, 0, i * 0.58, 0.33, 0.066, 0.14, 0.075);
  for (const s of [-1, 1]) {
    wire(book, wine, 0.065, [
      [s * 0.6, -1, 0.43],
      [s * 0.61, -1.26, 0.4],
      [s * 0.75, -1.58, 0.49],
    ]);
    gem(book, gold, 0.75 * s, -1.57, 0.49, 0.093, 0.12, 0.061);
  }
  const seal = place(root, new T.Group(), 0, 1.24, 0.52);
  round(seal, gold, 0.39, 0.033);
  round(seal, light, 0.32, 0.011);
  gem(seal, wine, 0, 0, 0, 0.175, 0.45, 0.122);
  gem(seal, light, 0, 0, 0.12, 0.056, 0.215, 0.061);
  halo(seal, 0, 0, 0.21, 0.94);
  cast(seal);
  cast(book);
  return (t, f) => {
    seal.position.y = 1.24 + 0.077 * sin(t * 1.7) + 0.17 * f;
    seal.rotation.y = 0.35 * sin(t * 0.87);
    leaves.forEach(
      (s, i) =>
        (s.rotation.y = (1 - i * 2) * (0.29 - 0.19 * f + 0.057 * sin(t * 1.3))),
    );
  };
}

function loom(root: T.Group, k: Kit): Animate {
  const { gold, light, cobalt, wine, bronze, round, wire, gem, halo } = k;
  const wheel = place(root, new T.Group(), 0, 0, -0.25);
  round(wheel, bronze, 1.55, 0.091);
  for (const rad of [1.38, 1.48, 1.63]) round(wheel, gold, rad, 0.029);
  for (let i = 0; i < 32; i++) {
    const a = (i * tau) / 32;
    gem(
      wheel,
      i % 4 ? gold : light,
      1.55 * sin(a),
      1.55 * cos(a),
      0.09,
      0.055,
      i % 4 ? 0.105 : 0.32,
      0.065,
    ).rotation.z = -a;
  }
  cast(wheel);
  for (let i = -9; i <= 9; i++) {
    const x = 0.123 * i,
      y = Math.sqrt(1.52 ** 2 - x * x);
    wire(
      root,
      i % 3 ? gold : light,
      0.013,
      [
        [x, -y, -0.22],
        [x, -0.34, 0.07],
        [x, 0.34, 0.07],
        [x, y, -0.22],
      ],
      12,
    );
    for (const s of [-1, 1]) gem(root, bronze, x, s * y, -0.17, 0.04, 0.078);
  }
  // Warp and weft curve around one another. The two hoops hold their tension.
  for (let i = -5; i <= 5; i++) {
    const points: XYZ[] = [];
    for (let n = -10; n <= 10; n++)
      points.push([
        n * 0.123,
        i * 0.104 + 0.34 * cos(n * 0.34),
        0.082 + 0.072 * cos((n + i) * PI),
      ]);
    wire(root, i % 3 === 0 ? gold : i < 0 ? wine : cobalt, 0.053, points, 52);
  }
  const shuttle = place(root, new T.Group(), 0, 0.54, 0.28);
  gem(shuttle, gold, 0, 0, 0, 0.7, 0.13, 0.13);
  gem(shuttle, wine, 0, 0, 0.106, 0.39, 0.074, 0.062);
  gem(shuttle, light, 0, 0, 0.166, 0.22, 0.044, 0.031);
  halo(shuttle, 0, 0, 0.23, 0.82);
  cast(shuttle);
  cast(root);
  return (t, f) => {
    const a = t * 0.77 + f * 1.67;
    shuttle.position.x = 0.78 * sin(a);
    shuttle.position.y = 0.69 + 0.34 * cos(shuttle.position.x * 2.7);
    shuttle.rotation.z = -0.54 * sin(shuttle.position.x * 2.7);
    wheel.rotation.z = t * 0.052 + 0.24 * f;
  };
}

function crown(root: T.Group, k: Kit): Animate {
  const {
    gold,
    bronze,
    crystal,
    wine,
    light,
    round,
    revolve,
    emboss,
    gem,
    halo,
  } = k;
  const circlet = place(root, new T.Group(), 0, -0.21, 0);
  circlet.rotation.x = 0.17;
  revolve(circlet, bronze, [
    [1.15, -0.85],
    [1.24, -0.82],
    [1.24, -0.76],
    [1.19, -0.72],
    [1.2, -0.31],
    [1.27, -0.26],
    [1.28, -0.18],
    [1.17, -0.18],
    [1.12, -0.84],
    [1.15, -0.85],
  ]);
  revolve(circlet, wine, [
    [1.21, -0.7],
    [1.225, -0.54],
    [1.212, -0.33],
  ]);
  for (const y of [-0.82, -0.69, -0.37, -0.24])
    round(circlet, gold, 1.245, y === -0.69 ? 0.023 : 0.05, y, 0, true);
  const arch: XY[] = [
    [-0.36, -0.25],
    [-0.43, 0.12],
    [-0.29, 0.04],
    [-0.15, 0.32],
    [-0.18, 0.62],
    [0, 1.14],
    [0.18, 0.62],
    [0.15, 0.32],
    [0.29, 0.04],
    [0.43, 0.12],
    [0.36, -0.25],
  ];
  for (let i = 0; i < 10; i++) {
    const a = (i * tau) / 10;
    const vertex = place(
      circlet,
      new T.Group(),
      1.18 * sin(a),
      0,
      1.18 * cos(a),
    );
    vertex.rotation.y = a;
    vertex.rotateX(0.245);
    const tooth = emboss(vertex, gold, arch, 0.12);
    tooth.scale.y = i % 2 ? 0.8 : 1.18;
    const inlay = emboss(
      vertex,
      bronze,
      arch.map(([x, y]) => [x * 0.7, y * 0.83]),
      0.04,
      0.073,
    );
    inlay.scale.y = tooth.scale.y;
    gem(
      vertex,
      i % 2 ? wine : crystal,
      0,
      0.46 * tooth.scale.y,
      0.126,
      0.088,
      0.236,
      0.108,
    );
    gem(vertex, light, 0, 1.14 * tooth.scale.y, 0, 0.048, 0.113, 0.046);
    gem(vertex, gold, 0, -0.52, 0.206, 0.21, 0.172, 0.078);
    gem(vertex, i % 2 ? wine : crystal, 0, -0.52, 0.265, 0.136, 0.105, 0.091);
    for (const o of [...vertex.children]) circlet.attach(o);
    circlet.remove(vertex);
  }
  cast(circlet);
  const stone = place(root, new T.Group(), 0, 1.21, 0);
  gem(stone, crystal, 0, 0, 0, 0.26, 0.49, 0.26);
  round(stone, light, 0.35, 0.012);
  halo(stone, 0, 0, 0.28, 1.15, 0xd2b9ff);
  return (t, f) => {
    circlet.rotation.y = t * 0.136 + f * 0.45;
    stone.position.y = 1.23 + 0.11 * sin(t * 1.35) + 0.14 * f;
    stone.rotation.y = t * 0.63;
  };
}

function chalice(root: T.Group, k: Kit): Animate {
  const { gold, bronze, wine, light, gem, round, revolve, halo, emboss } = k;
  const body = place(root, new T.Group());
  body.rotation.x = 0.135;
  revolve(body, gold, [
    [0.01, -1.53],
    [0.65, -1.53],
    [0.685, -1.47],
    [0.623, -1.39],
    [0.53, -1.35],
    [0.22, -1.19],
    [0.12, -0.86],
    [0.22, -0.67],
    [0.24, -0.53],
    [0.15, -0.41],
    [0.18, -0.28],
    [0.48, -0.21],
    [0.786, 0.05],
    [0.903, 0.47],
    [0.874, 0.64],
    [0.957, 0.76],
    [0.948, 0.85],
    [0.844, 0.85],
    [0.766, 0.16],
    [0.32, -0.1],
    [0.01, -0.15],
  ]);
  for (const [radius, y] of [
    [0.65, -1.46],
    [0.27, -0.61],
    [0.893, 0.48],
    [0.89, 0.6],
    [0.957, 0.82],
  ])
    round(body, bronze, radius, 0.033, y, 0, true);
  for (let i = 0; i < 20; i++) {
    const a = (i * tau) / 20;
    const stone = gem(
      body,
      i % 2 ? bronze : wine,
      0.86 * sin(a),
      0.24,
      0.86 * cos(a),
      0.09,
      0.225,
      0.093,
    );
    stone.rotation.y = a;
    stone.rotateX(0.34);
  }
  cast(body);
  const wings = [-1, 1].map((s) => {
    const wing = place(root, new T.Group(), s * 0.71, 0.02, 0);
    wing.scale.x = s;
    for (let n = 0; n < 8; n++) {
      const l = 1.43 - n * 0.167;
      const w = 1.09 - 0.057 * n;
      const blade = emboss(
        wing,
        n % 3 === 1 ? bronze : gold,
        [
          [0, -0.13],
          [w * 0.46, l * 0.26],
          [w * 0.81, l * 0.66],
          [w, l],
          [w * 0.915, l * 0.56],
          [w * 0.65, l * 0.16],
          [w * 0.24, -0.055],
        ],
        0.048,
        0.012 * n,
        0.013,
      );
      blade.position.y = -0.068 * n;
    }
    gem(wing, gold, 0.14, -0.15, 0.16, 0.15, 0.38, 0.125);
    gem(wing, wine, 0.14, -0.15, 0.27, 0.079, 0.158, 0.066);
    cast(wing);
    return wing;
  });
  const star = place(root, new T.Group(), 0, 1.19, 0);
  gem(star, light, 0, 0, 0, 0.12, 0.32, 0.11);
  halo(star, 0, 0, 0.1, 1.75);
  return (t, f) => {
    star.position.y = 1.19 + 0.115 * sin(t * 1.35) + 0.18 * f;
    star.rotation.y = t * 1.43;
    wings.forEach(
      (w, i) =>
        (w.rotation.z = (i * 2 - 1) * (0.049 * sin(t * 1.44) + 0.095 * f)),
    );
  };
}

function wreath(root: T.Group, k: Kit): Animate {
  const {
    gold,
    bronze,
    basalt,
    crystal,
    light,
    gem,
    wire,
    round,
    halo,
    emboss,
  } = k;
  const cog = place(root, new T.Group(), 0, 0.07);
  round(cog, bronze, 1.01, 0.134);
  round(cog, gold, 0.94, 0.064, 0, 0.117);
  round(cog, light, 0.84, 0.013, 0, 0.123);
  for (let i = 0; i < 16; i++) {
    const a = (i * tau) / 16;
    const tooth = emboss(
      cog,
      gold,
      [
        [-0.156, 1.01],
        [-0.083, 1.255],
        [0.083, 1.255],
        [0.156, 1.01],
      ],
      0.164,
    );
    tooth.rotation.z = a;
    if (!(i % 2)) {
      const rib = gem(
        cog,
        bronze,
        0.62 * sin(a),
        0.62 * cos(a),
        0.005,
        0.1,
        0.45,
        0.09,
      );
      rib.rotation.z = -a;
    }
    gem(cog, light, 0.96 * sin(a), 0.96 * cos(a), 0.181, 0.047, 0.055, 0.044);
  }
  cast(cog);
  const jewel = mesh(
    place(root, new T.Group()),
    new T.DodecahedronGeometry(0.46),
    basalt,
    0,
    0.07,
    0.04,
  );
  gem(root, crystal, 0, 0.07, 0.42, 0.241, 0.36, 0.142);
  halo(root, 0, 0.07, 0.61, 1.08, 0xb2baff);
  for (const s of [-1, 1]) {
    const point = (a: number): XYZ => [s * 1.49 * sin(a), -1.56 * cos(a), 0.07];
    wire(
      root,
      gold,
      0.033,
      [point(-0.23), point(0.46), point(1.22), point(2.08), point(2.78)],
      32,
    );
    for (let i = 0; i < 19; i++) {
      const a = 0.12 + i * 0.141;
      const [x, y] = point(a);
      const theta = a - PI / 2 + (i % 2 ? 0.49 : -0.93);
      const leaf = gem(
        root,
        i % 3 ? gold : bronze,
        x - s * 0.184 * sin(theta),
        y + 0.184 * cos(theta),
        0.11,
        0.082,
        0.25,
        0.065,
      );
      leaf.rotation.z = theta * s;
    }
  }
  gem(root, gold, 0, -1.59, 0.255, 0.178, 0.32, 0.092);
  gem(root, crystal, 0, -1.59, 0.34, 0.064, 0.177, 0.042);
  cast(root);
  return (t, f) => {
    cog.rotation.z = 0.135 * t + 0.7 * f;
    jewel.rotation.y = 0.26 * t;
  };
}

export function relic(
  parent: T.Group,
  r: Resources,
  chapter: number,
  index: number,
): Animate {
  const body = place(parent, new T.Group());
  const forge =
    chapter === 0 ? [tablets, folio, loom] : [crown, chalice, wreath];
  return forge[index](body, workshop(r));
}
