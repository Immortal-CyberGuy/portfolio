import * as T from "three";
import { flare, generator, place, tau, type Resources } from "./craft";

type V = [number, number, number];
type Faces = { pos: number[]; rgb: number[]; uv: number[] };

/** Per-room geometry is baked into three surfaces, including the chains,
 * the hand-cut voussoirs, and the small metal fittings on the shelves. */
export function architecture(parent: T.Group, r: Resources, chapter: number) {
  const rng = generator(8347 + chapter);
  const rand = (lo: number, hi: number) => lo + (hi - lo) * rng();
  const obj = new T.Group();
  obj.name = "Vault";
  parent.add(obj);
  const bucket = (): Faces => ({ pos: [], rgb: [], uv: [] });
  const solid = bucket(),
    metal = bucket(),
    light = bucket();
  const slate = 0x323343,
    black = 0x15151f,
    ash = 0x585261,
    gold = 0xbd8647,
    bronze = 0x815136;
  const lit = [0xff9944, 0xffcb72, 0xa8c8ff, 0xffdc8b, 0xc7a3ff, 0xffeca1][
    chapter
  ];
  const rgb = new T.Color();
  function tri(a: V, b: V, c: V, color: number, gloss = 1) {
    const buf =
      color === lit
        ? light
        : color === gold || color === bronze
          ? metal
          : solid;
    rgb.setHex(color).multiplyScalar(gloss);
    for (const p of [a, b, c]) {
      buf.pos.push(...p);
      buf.rgb.push(rgb.r, rgb.g, rgb.b);
      buf.uv.push((p[0] + 0.635 * p[2]) * 0.45, p[1] * 0.32 + 0.173 * p[2]);
    }
  }
  function q(a: V, b: V, c: V, d: V, color: number, f = 1) {
    tri(a, b, c, color, f);
    tri(c, d, a, color, f);
  }
  function join(a: V[], b: V[], color: number, texture = 0.09) {
    for (let i = 0; i < a.length; i++) {
      const j = (i + 1) % a.length;
      q(a[i], a[j], b[j], b[i], color, 1 + rand(-texture, texture));
    }
  }
  const circle = (
    x: number,
    y: number,
    z: number,
    d: number,
    n: number,
    theta = 0,
  ): V[] =>
    Array.from({ length: n }, (_, j) => {
      const a = (j * tau) / n + theta;
      return [x + d * Math.sin(a), y, z + d * Math.cos(a)];
    });
  function drum(
    x: number,
    y: number,
    z: number,
    d: number,
    h: number,
    top: number,
    c: number,
    n = 12,
  ) {
    const a = circle(x, y, z, d, n),
      b = circle(x, y + h, z, top, n);
    join(a, b, c);
    for (let i = 1; i < n - 1; i++) {
      tri(a[0], a[i], a[i + 1], c, 0.65);
      tri(b[0], b[i + 1], b[i], c, 1.07);
    }
  }
  function beam(a: V, b: V, width: number, c: number) {
    const cross = (p: V): V[] => [
      [p[0] + width, p[1], p[2] + width],
      [p[0], p[1] + width, p[2] - width],
      [p[0] - width, p[1], p[2] + width],
      [p[0], p[1] - width, p[2] - width],
    ];
    join(cross(a), cross(b), c);
  }
  function lozenge(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    c: number,
  ) {
    const p: V[] = [
      [x - w, y, z],
      [x, y + h, z],
      [x + w, y, z],
      [x, y - h, z],
    ];
    for (let j = 0; j < 4; j++)
      tri(p[j], p[(j + 1) % 4], [x, y, z + w * 0.39], c, 1 + j * 0.18);
  }
  function crag(x: number, y: number, z: number, w: number, h: number, n = 7) {
    const bias = rand(-0.42, 0.42),
      tilt = rand(-0.17, 0.17);
    let prev: V[] = [];
    for (const [k, d] of [
      [0, 0.03],
      [0.36, 0.7],
      [0.72, 1],
      [0.94, 0.67],
      [1, 0.03],
    ]) {
      const row = circle(0, 0, 0, w * d, n).map(([a, , b]): V => [
        x + a * rand(0.73, 1.15) + (1 - k) * w * bias,
        y + h * (k - 1 + (tilt * a) / w + rand(-0.05, 0.05)),
        z + b * rand(0.73, 1.1),
      ]);
      if (prev.length) join(prev, row, k > 0.94 ? ash : slate, 0.53);
      prev = row;
    }
  }
  function halo(
    x: number,
    y: number,
    z: number,
    w: number,
    tint = lit,
    opacity = 0.8,
  ) {
    place(obj, flare(r.glow, tint, w, opacity), x, y, z);
  }
  // The winding streams glow and pulse in the lava shader below.
  function chain(a: V, b: V, w: number) {
    const n = Math.ceil(Math.hypot(...a.map((p, i) => p - b[i])) / (w * 2.76));
    for (let k = 0; k < n; k++) {
      const t = (k + 0.5) / n;
      const x = a[0] + (b[0] - a[0]) * t,
        y = a[1] + (b[1] - a[1]) * t,
        z = a[2] + (b[2] - a[2]) * t;
      let prev: V = [0, 0, 0];
      for (let i = 0; i <= 10; i++) {
        const th = (tau * i) / 10,
          u = Math.sin(th) * w;
        const p: V = [
          x + u * (k % 2 ? 0.32 : 1),
          y + Math.cos(th) * w * 1.84,
          z + u * (k % 2 ? 1 : 0.2),
        ];
        if (i) beam(prev, p, w * 0.235, k % 5 ? slate : bronze);
        prev = p;
      }
    }
  }
  function furnace(x: number, y: number, z: number, s: number) {
    function cuff(h: number, a: number, d: number, b: number, c: number) {
      drum(x, y + s * h, z, s * a, s * d, s * b, c, 24);
    }
    cuff(-0.53, 0.21, 0.09, 0.44, gold);
    cuff(-0.44, 0.44, 0.39, 0.96, black);
    cuff(-0.06, 1.01, 0.09, 1.04, bronze);
    cuff(0.03, 0.93, 0.56, 1.11, lit);
    cuff(0.54, 1.14, 0.14, 1.12, black);
    cuff(0.63, 1.16, 0.045, 1.16, gold);
    cuff(0.69, 1.11, 0.1, 1.09, slate);
    cuff(0.81, 0.985, 0.01, 0.985, lit);
    for (let i = 0; i < 24; i++) {
      const a = (tau * i) / 24;
      function point(angle: number, radius: number, h: number): V {
        return [
          x + Math.sin(angle) * s * radius,
          y + s * h,
          z + Math.cos(angle) * s * radius,
        ];
      }
      const u = a - 0.106,
        v = a + 0.106;
      q(
        point(u, 0.942, 0),
        point(v, 0.942, 0),
        point(v, 1.134, 0.58),
        point(u, 1.134, 0.58),
        slate,
      );
      beam(point(a, 0.41, -0.42), point(a, 0.96, 0), 0.025 * s, bronze);
      if (i % 3 === 0)
        beam(point(a, 0.89, -0.15), point(a, 1.31, 0.89), s * 0.05, gold);
      if (i % 6 === 0)
        chain(point(a, 1.24, 0.77), point(a, 2.73, 8), 0.078 * s);
    }
    for (let j = -2; j <= 2; j++) {
      const dx = j * 0.082 * s;
      beam(
        [x + dx, y - 0.49 * s, z],
        [x + dx * 1.57, -5.4, z],
        0.013 * s * (j === 0 ? 4 : 1),
        lit,
      );
    }
    halo(x, y - 0.58 * s, z + 0.29 * s, 3 * s, 0xff6e13);
    halo(x, y + 0.81 * s, z + s, 4 * s, 0xff4e09, 0.56);
    halo(x, -4.16, z + 0.4, 5 * s, 0xff4800);
  }
  function forge(side: number) {
    for (let i = 0; i < 80; i++) {
      const z = rand(-32, 3.8),
        x = side * (14 - z) * rand(0.56, 0.95);
      const roof = i % 5 === 0;
      crag(
        x,
        roof ? 11 : rand(-5, 4.3),
        z,
        rand(0.38, 1.89),
        roof ? rand(4, 6.5) : rand(9, 17),
      );
    }
    furnace(side * 8.55, side === -1 ? 3.85 : 2.85, -6.6, 1.36);
    furnace(side * 11.66, side === 1 ? 5.6 : 2.06, -23, 1.83);
    chain([side * 6.87, 6.4, 4.1], [side * 5.45, -5.8, 4.7], 0.147);
    for (let j = 0; j < 9; j++) {
      let x = 3.6 + rand(0, 5);
      for (let k = 0; k < 28; k++) {
        const next = x + rand(-0.63, 0.61);
        beam(
          [side * x, -4.45, 6 - k],
          [side * next, -4.45, 5 - k],
          j === 0 ? 0.132 : 0.027,
          lit,
        );
        x = Math.max(2.52, next);
      }
    }
  }
  function shaft(x: number, z: number, h: number, radius: number) {
    const profile = (y: number, a: number, d: number, b: number, c: number) =>
      drum(x, y - 5, z, radius * a, d, radius * b, c);
    profile(0, 1.46, 0.69, 1.4, black);
    profile(0.69, 1.46, 0.099, 1.48, gold);
    profile(0.79, 1.38, 0.67, 1, slate);
    profile(1.39, 0.96, h - 2.61, 0.82, black);
    for (const [a, , b] of circle(0, 0, 0, 0.85 * radius, 14)) {
      drum(x + a, -3.6, z + b, 0.15 * radius, h - 2.53, 0.1 * radius, ash, 6);
      if (b > 0.03)
        beam(
          [x + a, -3.42, z + b + 0.15 * radius],
          [x + a, h - 6.42, z + b + 0.12 * radius],
          radius * 0.018,
          gold,
        );
    }
    for (const y of [1.52, 1.74, h - 1.65, h - 1.2])
      profile(y, 1.07, 0.08, 1.07, gold);
    profile(h - 1.12, 1, 0.62, 1.56, slate);
    profile(h - 0.52, 1.58, 0.13, 1.59, gold);
    profile(h - 0.39, 1.43, 0.39, 1.37, black);
    lozenge(x, h - 7.8, z + radius, 0.26 * radius, 0.84, gold);
  }
  function arch(x: number, y: number, z: number, radius: number, side: number) {
    const curve = (j: number, d: number, depth: number): V => {
      const th = (j * 0.5 * Math.PI) / 29;
      return [
        x + side * ((radius + d) * Math.cos(th) - radius),
        y + (radius + d) * Math.sin(th),
        z + depth,
      ];
    };
    for (let i = 0; i < 29; i++) {
      const piece = (k: number): V[] => [
        curve(k, 0, -0.47),
        curve(k, 0.72, -0.47),
        curve(k, 0.72, 0.47),
        curve(k, 0, 0.47),
      ];
      join(piece(i), piece(i + 0.984), i % 3 ? slate : ash);
      for (const d of [0.06, 0.19, 0.66])
        beam(
          curve(i, d, 0.48),
          curve(i + 1, d, 0.48),
          d === 0.06 ? 0.047 : 0.019,
          gold,
        );
      if (i % 3 === 0)
        beam(curve(i, 0, 0.53), curve(i, 0.74, 0.53), 0.021, bronze);
    }
  }
  function standard(x: number, y: number, z: number, w: number, h: number) {
    const warp = (u: number, v: number): V => [
      x + u * w + 0.13 * Math.sin(v * 6),
      y - (h + 0.63 * (1 - Math.abs(u))) * v,
      z + 0.12 * Math.cos(9 * u + v * 4) + 0.26 * Math.sin(-7 * v + u),
    ];
    beam([x - w - 0.24, y, z], [x + w + 0.24, y, z], 0.056, gold);
    for (let j = 0; j < 15; j++) {
      for (let i = 0; i < 20; i++) {
        const a = i / 10 - 1,
          b = j / 15;
        const c = i === 1 || i === 18 || j === 14 ? gold : 0x541b26;
        q(
          warp(a, b),
          warp(a + 0.1, b),
          warp(a + 0.1, b + 1 / 15),
          warp(a, b + 1 / 15),
          c,
        );
      }
    }
    const p = warp(0, 0.38);
    lozenge(x, p[1], z + 0.44, 0.48 * w, h * 0.239, gold);
    lozenge(x, p[1], z + 0.54, 0.28 * w, h * 0.16, black);
    lozenge(x, p[1], z + 0.6, 0.1 * w, h * 0.09, lit);
  }
  function chamber(side: number) {
    for (let i = 0; i < 6; i++) {
      const x = side * 9.55,
        z = 1.52 - i * 5.5;
      shaft(x, z, 8.97, 1.014);
      arch(x, 3.97, z, 9.55, side);
      if (i !== 0 && i < 4) standard(side * 7.86, 6.05, z, 0.838, 4.64);
      if (i < 4) {
        drum(side * 8.34, -4.8, z + 1, 0.243, 5, 0.16, bronze);
        drum(side * 8.34, 0.2, z + 1, 0.14, 0.288, 0.535, gold);
        lozenge(side * 8.34, 0.88, z + 1, 0.14, 0.41, lit);
        halo(side * 8.34, 0.88, z + 1, 3.2);
      }
    }
  }
  function nexus(side: number) {
    for (let k = 0; k < 3; k++) {
      const z = -2 - k * 8,
        x = side * (8.91 + k * 2.62),
        y = (k === 1 ? -2.91 : 2.66) + side * 0.76;
      shaft(x, z, y + 5.43, 0.5);
      for (let j = 0; j < 34; j++) {
        if ((j + k) % 11 === 9) continue;
        function slab(a: number): V[] {
          const t = a * 0.115,
            z1 = z - Math.sin(t) * 2.74,
            y1 = y + (a - 9) * 0.129 * (k === 2 ? -1 : 1);
          const x1 = x + Math.cos(t) * side * 2.74;
          return [
            [x1 - 0.65, y1, z1],
            [x1 + 0.65, y1, z1],
            [x1 + 0.65, y1 - 0.24, z1],
            [x1 - 0.65, y1 - 0.24, z1],
          ];
        }
        const a = slab(j),
          b = slab(j + 0.96);
        join(a, b, slate);
        q(...(a as [V, V, V, V]), black);
        beam(a[side === 1 ? 0 : 1], b[side === 1 ? 0 : 1], 0.023, lit);
        if (j % 4 === 0)
          drum(
            a[0][0],
            a[0][1],
            a[0][2],
            0.13,
            -rand(0.71, 1.82),
            0.014,
            bronze,
            5,
          );
      }
      arch(x, y, z, 3.95, side);
    }
  }
  function codex(side: number) {
    // A rotunda viewed end-on, with repeated open-air galleries.
    for (let k = 0; k < 6; k++) {
      const y = -5 + k * 2.36;
      const at = (a: number, dy: number, offset = 0): V => [
        side * (12.25 - Math.cos(a) * 5.2 + offset * 0.59),
        y + dy,
        -8.3 + Math.sin(a) * 10.04,
      ];
      for (let j = 0; j < 42; j++) {
        const a = (j - 21) * 0.058,
          b = a + 0.058;
        for (const [lo, hi, c] of [
          [0, 0.36, slate],
          [0.36, 0.438, gold],
          [0.438, 1.27, black],
          [1.27, 1.33, bronze],
        ]) {
          q(at(a, lo), at(a, hi), at(b, hi), at(b, lo), c);
        }
        for (let n = 0; n < 4; n++) {
          const t = a + n * 0.0145,
            h = rand(0.88, 1.26);
          q(
            at(t, 0.438, -0.1),
            at(t, h, -0.1),
            at(t + 0.012, h, -0.1),
            at(t + 0.012, 0.438, -0.1),
            [slate, ash, bronze, 0x4b2727][n],
          );
        }
        if (j % 6 === 0) {
          const [x, y, z] = at(a, 0, -0.38);
          drum(x, y, z, 0.13, 2.36, 0.13, bronze, 6);
          lozenge(x - side * 0.22, y + 1.75, z, 0.05, 0.19, lit);
        }
        beam(at(a, 0.19, -0.44), at(b, 0.19, -0.44), 0.061, gold);
      }
    }
  }
  function grotto(side: number) {
    for (let i = 0; i < 58; i++) {
      const z = rand(-24, 4),
        x = side * rand(0.41, 0.87) * (14 - z);
      crag(x, rand(-4, 2), z, rand(0.8, 1.85), rand(6, 12));
    }
    for (let j = 0; j < 32; j++) {
      const z = rand(-21, -2),
        x = side * rand(0.24, 0.56) * (14 - z),
        end = rand(2.33, 8.94),
        w = rand(0.055, 0.25);
      beam([x, end, z], [x, 15, z], 0.012, bronze);
      drum(x, end, z, w * 0.1, -0.44, w, ash, 5);
      drum(x, end - 0.44, z, w, -w * 5, 0.002, 0x8848ac, 5);
      lozenge(x, end - 0.44, z + w, w * 0.27, 0.24, lit);
      if (j % 10 === 0) halo(x, end - 0.61, z + w, 2.7);
    }
  }
  function horizon(side: number) {
    for (let j = 0; j < 34; j++) {
      const z = rand(-34, -4),
        x = side * rand(0.19, 0.87) * (14 - z);
      crag(x, rand(-6, -1), z, rand(1, 4), rand(6, 10));
    }
  }
  for (const side of [-1, 1])
    [forge, chamber, nexus, codex, grotto, horizon][chapter](side);
  function build(bucket: Faces, material: T.Material) {
    if (!bucket.pos.length) {
      material.dispose();
      return;
    }
    const geo = new T.BufferGeometry();
    for (const [key, array, n] of [
      ["position", bucket.pos, 3],
      ["color", bucket.rgb, 3],
      ["uv", bucket.uv, 2],
    ] as const)
      geo.setAttribute(key, new T.Float32BufferAttribute(array, n));
    geo.computeVertexNormals();
    // Both library wings turn on their own axes, retaining one shared batch
    // per surface. Freezing the world clock also freezes the galleries.
    if (chapter === 3) {
      material.onBeforeCompile = (shader) => {
        shader.uniforms.galleryClock = r.time;
        shader.vertexShader =
          "uniform float galleryClock;\n" +
          shader.vertexShader.replace(
            "#include <begin_vertex>",
            `#include <begin_vertex>
            float wing=sign(position.x);
            float turn=wing*.115*sin(galleryClock*.23);
            vec2 axle=vec2(wing*12.25,-8.3);
            transformed.xz=axle+mat2(cos(turn),sin(turn),-sin(turn),cos(turn))*(transformed.xz-axle);`,
          );
      };
    }
    obj.add(new T.Mesh(geo, material));
  }
  const surface = {
    vertexColors: true,
    side: T.DoubleSide,
    bumpMap: r.noise,
    bumpScale: 0.065,
  } as const;
  build(
    solid,
    new T.MeshStandardMaterial({ ...surface, roughness: 0.74, map: r.noise }),
  );
  build(
    metal,
    new T.MeshStandardMaterial({
      ...surface,
      roughness: 0.4,
      metalness: 0.47,
      emissive: 0x331703,
    }),
  );
  const ember = new T.MeshBasicMaterial({
    vertexColors: true,
    side: T.DoubleSide,
  });
  if (chapter === 0)
    ember.onBeforeCompile = (shader) => {
      shader.uniforms.tick = r.time;
      shader.uniforms.lava = { value: r.noise };
      shader.vertexShader =
        "varying vec3 melt;\n" +
        shader.vertexShader.replace(
          "#include <begin_vertex>",
          "#include <begin_vertex>\nmelt=position;",
        );
      shader.fragmentShader =
        "uniform sampler2D lava;uniform float tick; varying vec3 melt;\n" +
        shader.fragmentShader.replace(
          "#include <color_fragment>",
          `#include <color_fragment>
    vec2 f=vec2(melt.x*3.4+melt.z*.36,melt.y*1.3+melt.z*.7+tick*.65);
    float n=smoothstep(.29,.63,texture2D(lava,f).r);
    diffuseColor.rgb=mix(vec3(.76,.042,.002),vec3(1.,.71,.22),n);`,
        );
    };
  build(light, ember);
}
