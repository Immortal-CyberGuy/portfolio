import * as THREE from "three";

type Point = [number, number, number];
type Batch = { positions: number[]; colors: number[] };

// Build the broken observatory directly in world space. One draw per finish,
// including all the small sympathetic fragments of the flying buttresses.
export function makeRuins(): THREE.Group {
  const ruins = new THREE.Group();
  ruins.name = "The broken observatory";
  let seed = 3581;
  const random = () =>
    ((seed = Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const rand = (a: number, b: number) => a + random() * (b - a);
  const batch = (): Batch => ({ positions: [], colors: [] });
  const basalt = batch(),
    gilt = batch(),
    fire = batch();
  const stone = 0x323541,
    raised = 0x55535a,
    recess = 0x151721;
  const gold = 0xd29955,
    sun = 0xffca71;
  let ox = 0,
    oy = 0,
    oz = 0,
    scale = 1,
    side = 1;
  // Local units are tenths of the opening vertical field at the given depth.
  function place(hand: number, x: number, y: number, z: number) {
    side = hand;
    scale = ((22 - z) * Math.tan(THREE.MathUtils.degToRad(23))) / 5;
    ox = hand * x * scale;
    oy = y * scale;
    oz = z;
  }
  const color = new THREE.Color();
  function tri(a: Point, b: Point, c: Point, tint: number, light = 1) {
    const out = tint === sun ? fire : tint === gold ? gilt : basalt;
    color.setHex(tint).multiplyScalar(light);
    for (const p of [a, b, c]) {
      out.positions.push(
        ox + side * scale * p[0],
        oy + scale * p[1],
        oz + scale * p[2],
      );
      out.colors.push(color.r, color.g, color.b);
    }
  }
  function quad(
    a: Point,
    b: Point,
    c: Point,
    d: Point,
    tint: number,
    light = 1,
  ) {
    tri(a, b, c, tint, light);
    tri(c, d, a, tint, light);
  }
  function join(a: Point[], b: Point[], tint: number, rough = 0) {
    a.forEach((p, i) => {
      const next = (i + 1) % a.length;
      quad(p, a[next], b[next], b[i], tint, 1 + rand(-rough, rough));
    });
  }
  function ring(
    x: number,
    y: number,
    z: number,
    r: number,
    n: number,
  ): Point[] {
    return Array.from({ length: n }, (_, i) => {
      const a = ((2 * i + 1) * Math.PI) / n;
      return [x + Math.sin(a) * r, y, z + Math.cos(a) * r];
    });
  }
  function taper(
    x: number,
    y: number,
    z: number,
    r: number,
    h: number,
    end: number,
    tint: number,
    n = 8,
  ) {
    const a = ring(x, y, z, r, n),
      b = ring(x, y + h, z, end, n);
    join(a, b, tint, 0.12);
    for (let i = 1; i < n - 1; i++) {
      tri(a[0], a[i], a[i + 1], tint, 0.45);
      tri(b[0], b[i + 1], b[i], tint, 1.3);
    }
  }

  // Uneven layers of columnar basalt. Shear and fracture planes differ
  // across the mass so the underside reads as broken foundations.
  function rock(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    n = 7,
  ) {
    const tilt = rand(-0.31, 0.31),
      lean = rand(-0.28, 0.28);
    let prev: Point[] = [];
    const radii = Array.from({ length: n }, () => rand(0.69, 1.18));
    for (const [v, k] of [
      [0, 0.06],
      [0.26, 0.69],
      [0.79, 1],
      [0.98, 0.68],
      [1, 0.07],
    ]) {
      const row = ring(0, 0, 0, k, n).map(([a, , b], i): Point => {
        const cut = rand(0.85, 1.14) * radii[i];
        return [
          x + w * (a * cut + tilt * (1 - v)),
          y + h * (v - 0.98 + rand(-0.075, 0.075) + lean * a * 0.22),
          z + d * b * cut,
        ];
      });
      if (prev.length) join(prev, row, v > 0.95 ? raised : stone, 0.62);
      prev = row;
    }
  }
  function island(size: number, depth: number, shards: number) {
    rock(0, 0, 0, size, depth, size * 0.67, 13);
    for (let j = 0; j < shards; j++) {
      const angle = j * 2.4,
        r = rand(0.42, 1.13);
      const w = rand(0.085, 0.39) * size;
      rock(
        Math.sin(angle) * r * size,
        rand(-0.27, 0.125) * size,
        Math.cos(angle) * size * r * 0.54,
        w,
        depth * rand(0.16, 0.97) * (1.25 - 0.56 * r),
        w * 0.75,
      );
    }
    for (let j = 0; j < shards; j++) {
      const w = rand(0.009, 0.052) * size;
      rock(
        rand(-1.45, 1.45) * size,
        -rand(0.14, 1.36) * depth,
        rand(-0.8, 0.8) * size,
        w,
        w * rand(1, 4),
        w * 0.74,
        4,
      );
    }
  }
  function needle(
    x: number,
    y: number,
    z: number,
    r: number,
    h: number,
    detail = true,
  ) {
    const cut = (v: number, a: number, t: number, b: number, c: number) =>
      taper(x, y + v * h, z, a * r, t * h, b * r, c, 6);
    cut(0, 1, 0.64, 0.72, stone);
    cut(0.63, 0.91, 0.05, 0.88, raised);
    cut(0.68, 0.83, 0.32, 0.008, stone);
    if (!detail) return;
    cut(0.02, 1.42, 0.085, 1.05, raised);
    cut(0.15, 1.04, 0.009, 1.04, gold);
    cut(0.67, 0.92, 0.012, 0.92, gold);
    cut(0.93, 0.19, 0.07, 0.003, gold);
    const off = 0.88 * r;
    tri(
      [x, y + h * 0.78, z + off * 0.7],
      [x - r * 0.13, y + h * 0.29, z + off],
      [x + r * 0.13, y + h * 0.29, z + off],
      gold,
    );
  }
  function pillar(x: number, z: number, r: number, h: number, spire: boolean) {
    const part = (y: number, a: number, t: number, b: number, c: number) =>
      taper(x, y * h, z, a * r, t * h, b * r, c);
    part(-0.05, 1.53, 0.12, 1.43, recess);
    part(0.064, 1.46, 0.025, 1.45, raised);
    part(0.089, 1.38, 0.048, 1.11, stone);
    part(0.12, 1.05, 0.72, 0.81, recess);
    // Fluted ribs stand proud of the central shaft, with gold in the cuts.
    for (const [a, , b] of ring(0, 0, 0, 0.87 * r, 8)) {
      taper(x + a, 0.124 * h, z + b, 0.187 * r, 0.691 * h, 0.108 * r, stone, 5);
      if (b > 0)
        taper(
          x + a,
          0.15 * h,
          z + b + 0.15 * r,
          0.019 * r,
          0.48 * h,
          0.008 * r,
          gold,
          4,
        );
    }
    part(0.13, 1.13, 0.013, 1.13, gold);
    part(0.158, 1.17, 0.02, 1.04, raised);
    part(0.742, 1.02, 0.04, 1.27, stone);
    part(0.782, 1.29, 0.012, 1.29, gold);
    part(0.794, 1.31, 0.032, 1.31, raised);
    part(0.826, 1.1, 0.083, 1.04, stone);
    part(0.909, 1.18, 0.022, 1.29, raised);
    part(0.931, 1.33, 0.013, 1.33, gold);
    part(0.944, 1.32, 0.056, 1.14, stone);
    for (let i = 0; i < 3; i++) {
      const w = r * (0.37 - i * 0.123),
        dy = h * (0.126 - i * 0.038);
      const face = z + r * (0.984 + 0.014 * i),
        mid = 0.615 * h;
      quad(
        [x, mid + dy, face],
        [x - w, mid, face],
        [x, mid - dy, face],
        [x + w, mid, face],
        [gold, recess, sun][i],
      );
    }
    if (spire) {
      needle(x, h, z, r * 0.93, h * 0.59);
      for (const [a, , b] of ring(0, 0, 0, 0.995 * r, 6))
        needle(x + a, h, z + b, 0.19 * r, h * rand(0.12, 0.29), false);
    }
  }

  // Each arch is laid from wedge-shaped voussoirs about the same spring.
  function buttress(h: number, radius: number, end: number) {
    function block(
      a: number,
      b: number,
      ri: number,
      ro: number,
      z: number,
      depth: number,
      tint: number,
    ) {
      const plane = (t: number): Point[] => {
        const point = (r: number, v: number): Point => [
          -radius + r * Math.cos(t),
          h + r * Math.sin(t),
          v,
        ];
        return [
          point(ri, z - depth),
          point(ro, z - depth),
          point(ro, z + depth),
          point(ri, z + depth),
        ];
      };
      const p = plane(a),
        q = plane(b);
      join(p, q, tint, 0.13);
      quad(p[0], p[1], p[2], p[3], tint, 0.6);
      quad(q[0], q[1], q[2], q[3], tint, 0.8);
    }
    const n = 17,
      step = end / n;
    for (let j = 0; j < n; j++) {
      const a = j * step,
        b = a + step * 0.983,
        k = radius;
      block(a, b, k * 0.91, k * 1.08, 0, 0.176, stone);
      block(a, b, k * 0.9, k * 0.953, 0, 0.226, raised);
      block(a, b, k * 0.94, k * 0.949, 0.231, 0.012, gold);
      block(a, b, k * 1.065, k * 1.093, 0, 0.211, raised);
      block(a, b, k * 0.985, k * 0.995, 0.179, 0.008, gold);
      if (j % 3 === 0) {
        block(a, b, k * 0.865, k * 1.135, 0, 0.233, stone);
        block(a + 0.018, b - 0.018, k * 0.885, k * 1.108, 0.23, 0.013, raised);
      }
      const t = (a + b) / 2;
      if (j % 3 === 0)
        needle(
          -radius + k * 1.112 * Math.cos(t),
          h + k * 1.112 * Math.sin(t),
          0,
          0.071,
          rand(0.24, 0.72),
          false,
        );
    }
    for (let j = 0; j < 13; j++) {
      const a = end + rand(0, 0.094),
        r = rand(0.91, 1.08) * radius;
      const w = rand(0.024, 0.109);
      rock(
        -radius + r * Math.cos(a),
        h + r * Math.sin(a),
        rand(-0.11, 0.11),
        w,
        w * rand(1.3, 3.2),
        w * 0.68,
        5,
      );
    }
  }
  place(-1, 6.66, -2.45, 2.2);
  island(1.17, 3.23, 49);
  pillar(0, 0, 0.371, 3.74, false);
  buttress(3.74, 2.41, 1.357);
  needle(0.61, -0.09, 0.13, 0.14, 4.8);
  needle(-0.65, -0.23, 0.39, 0.16, 1.96);
  needle(-0.89, -0.15, 0.29, 0.076, 1.33);
  place(1, 6.41, -2.78, -2.7);
  island(1.03, 2.66, 44);
  pillar(0, 0, 0.337, 3.48, true);
  buttress(3.46, 2.03, 0.61);
  needle(-0.58, -0.12, 0.18, 0.123, 2.12);
  needle(0.64, 0, 0.14, 0.147, 3.95);
  needle(0.95, -0.18, 0.06, 0.114, 2.7);
  for (const hand of [-1, 1]) {
    // Sparse monuments seen through intervening layers of mist.
    for (const [x, y, z, r] of [
      [4.86, -1.61, -29, 0.37],
      [5.4, -2.55, -11, 0.47],
      [8.47, -1.82, -15, 0.86],
      [9.87, -0.97, -19, 0.72],
    ]) {
      place(hand, x, y + rand(-0.55, 0.51), z);
      island(r, r * 2.23, 15);
      needle(0, 0, 0, r * 0.42, r * rand(3.3, 5.8));
      needle(r * 0.55, -0.11, 0.12, r * 0.16, r * 2.48);
      needle(-r * 0.61, -0.06, 0.03, r * 0.16, r * 1.84, false);
    }
    place(hand, 8.32, -3.85, 8);
    island(1.57, 2.14, 35);
    pillar(0, 0, 0.43, hand === 1 ? 2.67 : 1.68, true);
    needle(-0.93, -0.39, 0.14, 0.215, 1.56);
    place(hand, 6.14, -5.13, 11);
    island(1.21, 1.6, 19);
    needle(0.38, 0, 0.23, 0.146, rand(1, 1.85));
  }
  function mesh(data: Batch, material: THREE.Material) {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(data.positions, 3),
    );
    geo.setAttribute("color", new THREE.Float32BufferAttribute(data.colors, 3));
    geo.computeVertexNormals();
    ruins.add(new THREE.Mesh(geo, material));
  }
  const blackGlass = new THREE.MeshStandardMaterial({
    vertexColors: true,
    side: THREE.DoubleSide,
    roughness: 0.68,
    metalness: 0.19,
  });
  blackGlass.onBeforeCompile = (shader) => {
    shader.vertexShader =
      "varying vec3 vCliff;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\nvCliff=position;",
      );
    shader.fragmentShader =
      `varying vec3 vCliff;
      float fracture(vec3 p) {
        p=fract(p*vec3(.1031,.1030,.0973));
        p+=dot(p,p.yxz+33.33);
        return fract((p.x+p.y)*p.z);
      }
      float strata(vec3 p){
        vec3 f=fract(p),i=floor(p);
        f=f*f*(3.-2.*f);
        return mix(mix(fracture(i),fracture(i+vec3(1,0,0)),f.x),
          mix(fracture(i+vec3(0,1,0)),fracture(i+vec3(1,1,0)),f.x),f.y);
      }
    ` +
      shader.fragmentShader.replace(
        "#include <color_fragment>",
        `#include <color_fragment>
      vec3 p=vec3(vCliff.x+.56*vCliff.z+.18*vCliff.y,vCliff.y+.31*vCliff.z,0.);
      float f=strata(p*vec3(12.,2.,1.))*.48+strata(p*33.)*.38+fracture(p*100.)*.14;
      diffuseColor.rgb*=.45+1.02*f;
      diffuseColor.rgb+=vec3(.082,.052,.029)*smoothstep(.69,.82,f);
    `,
      );
  };
  mesh(basalt, blackGlass);
  mesh(
    gilt,
    new THREE.MeshStandardMaterial({
      vertexColors: true,
      side: THREE.DoubleSide,
      emissive: 0x452400,
      roughness: 0.48,
      metalness: 0.46,
    }),
  );
  mesh(
    fire,
    new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }),
  );
  return ruins;
}
