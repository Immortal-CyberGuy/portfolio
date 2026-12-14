import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
export const tau = Math.PI * 2;
export const vec = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
export function mesh<G extends T.BufferGeometry, M extends T.Material>(
  parent: T.Object3D,
  geo: G,
  mat: M,
  x = 0,
  y = 0,
  z = 0,
) {
  const m = new T.Mesh(geo, mat);
  m.position.set(x, y, z);
  parent.add(m);
  return m;
}
export function group(parent: T.Object3D, x = 0, y = 0, z = 0) {
  const g = new T.Group();
  g.position.set(x, y, z);
  parent.add(g);
  return g;
}
export function painted(
  w: number,
  h: number,
  draw: (c: CanvasRenderingContext2D) => void,
) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  draw(canvas.getContext("2d")!);
  const t = new T.CanvasTexture(canvas);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}
export function studio(scene: T.Scene) {
  // HDR light strips reflected in the lathed and beveled faces.
  const w = 512,
    h = 256,
    pixels = new Float32Array(w * h * 4);
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const u = i / w,
        v = j / h,
        k = 4 * (j * w + i);
      let light = 0.028 + 0.08 * v,
        blue = 0.035;
      for (const [x, y, sx, sy, intensity, cool] of [
        [0.18, 0.68, 0.06, 0.16, 5, 0.36],
        [0.41, 0.58, 0.012, 0.23, 9, 0.18],
        [0.58, 0.84, 0.22, 0.045, 10, 0.08],
        [0.87, 0.6, 0.028, 0.19, 7, -0.17],
        [0.64, 0.32, 0.045, 0.13, 3, 0.42],
        [0.32, 0.25, 0.13, 0.024, 2, 0.15],
        [0.96, 0.48, 0.03, 0.25, 4, 0.5],
        [0.77, 0.485, 0.045, 0.009, 5, 0.1],
      ]) {
        const value =
          intensity * Math.exp(-(((u - x) / sx) ** 4 + ((v - y) / sy) ** 4));
        light += value;
        blue += value * cool;
      }
      pixels.set([light - blue * 0.74, light, light + blue, 1], k);
    }
  const texture = new T.DataTexture(pixels, w, h, T.RGBAFormat, T.FloatType);
  texture.mapping = T.EquirectangularReflectionMapping;
  texture.needsUpdate = true;
  scene.environment = texture;
  scene.environmentIntensity = 0.79;
  const key = new T.DirectionalLight(0xe0edff, 2.15);
  key.position.set(-4, 6, 2);
  scene.add(key);
  const rim = new T.DirectionalLight(0x86ccff, 3.5);
  rim.position.set(4, 3, -4);
  scene.add(rim);
  scene.add(new T.HemisphereLight(0x9bbedf, 0x3d5066, 0.46));
  return texture;
}
let lean = false;
export function materials(fast = false) {
  lean = fast;
  const brush = painted(256, 256, (c) => {
    c.fillStyle = "#dfdfdf";
    c.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 1400; i++) {
      c.fillStyle = i % 3 ? "#ffffff28" : "#19191927";
      c.fillRect(
        Math.random() * 280 - 100,
        Math.random() * 256,
        Math.random() * 200,
        0.58,
      );
    }
  });
  brush.wrapS = brush.wrapT = T.RepeatWrapping;
  brush.repeat.set(5, 1);
  // A pre-lit studio sphere avoids per-fragment IBL filtering on CPU WebGL.
  const cap = painted(256, 256, (c) => {
    const image = c.createImageData(256, 256);
    for (let y = 0; y < 256; y++)
      for (let x = 0; x < 256; x++) {
        const u = x / 128 - 1,
          v = 1 - y / 128,
          z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const a = 2 * u * z,
          b = 2 * v * z;
        const l =
          65 +
          48 * b +
          172 * Math.exp(-((a + 0.62) ** 2) / 0.017) +
          248 * Math.exp(-((b - 0.76) ** 2) / 0.042) +
          188 * Math.exp(-((a - 0.86) ** 2) / 0.005) +
          115 * Math.exp(-((b + 0.67) ** 2) / 0.004) +
          155 * Math.pow(1 - z, 3);
        image.data.set([l * 0.93, l, l * 1.11, 255], 4 * (x + y * 256));
      }
    c.putImageData(image, 0, 0);
  });
  const metal = (color: number, roughness: number, metalness = 0.88) =>
    fast
      ? new T.MeshMatcapMaterial({
          color,
          map: brush,
          matcap: cap,
          toneMapped: false,
        })
      : new T.MeshStandardMaterial({ color, roughness, metalness, map: brush });
  const flat = (color: number) =>
    new T.MeshBasicMaterial({ color, toneMapped: false });
  return {
    silver: metal(0xb9c3cf, 0.32),
    edge: metal(0xe7edf4, 0.19),
    steel: metal(0x5e6c78, 0.36),
    carbon: metal(0x1b232e, 0.44, 0.65),
    black: metal(0x05090e, 0.49, 0.45),
    copper: metal(0xca8051, 0.27),
    gold: metal(0xf5bb55, 0.28),
    cyan: flat(0x8cffff),
    blue: flat(0x008cba),
    ink: flat(0x06090c),
    white: flat(0xedf7ff),
  };
}
export type Metals = ReturnType<typeof materials>;
export function box(
  g: T.Object3D,
  m: T.Material,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
) {
  return mesh(g, new T.BoxGeometry(w, h, d), m, x, y, z);
}
// Axial section of a machined annulus. Each strip has its own normals to keep the tool cuts crisp.
export function arc(
  g: T.Object3D,
  m: T.Material,
  r: number,
  R: number,
  z: number,
  h: number,
  start = 0,
  sweep = tau,
  bevel = 0.011,
) {
  const n = Math.max(2, Math.ceil(sweep * R * (lean ? 7 : h < 0.034 ? 9 : 13))),
    b = Math.min(bevel, (R - r) * 0.35, h * 0.36);
  const p = [
    [r + b, h / 2],
    [R - b, h / 2],
    [R, h / 2 - b],
    [R, b - h / 2],
    [R - b, -h / 2],
    [r + b, -h / 2],
    [r, b - h / 2],
    [r, h / 2 - b],
  ];
  const pos: number[] = [],
    uv: number[] = [],
    ix: number[] = [];
  for (let j = 0; j < 8; j++) {
    if (lean && (j === 3 || j === 5 || j === 7 || (j === 1 && h < 0.045)))
      continue;
    const a = p[j],
      d = p[(j + 1) % 8];
    if (lean) {
      if (j === 2) {
        a[1] = h * 0.5;
        d[1] = -h * 0.5;
      }
      if (j === 4) {
        a[0] = R;
        d[0] = r;
      }
      if (j === 6) {
        a[1] = -h * 0.5;
        d[1] = h * 0.5;
      }
      if (j === 0) {
        a[0] = r;
        if (h < 0.045) d[0] = R;
      }
    }
    for (let i = 0; i <= n; i++) {
      const t = start + (sweep * i) / n,
        k = pos.length / 3;
      for (const [radius, height] of [a, d])
        pos.push(Math.cos(t) * radius, Math.sin(t) * radius, height);
      uv.push(i / n, 0, i / n, 1);
      if (i < n) ix.push(k, k + 1, k + 2, k + 2, k + 1, k + 3);
    }
  }
  if (sweep < tau - 0.0001)
    for (const end of [0, 1]) {
      const t = start + sweep * end,
        k = pos.length / 3;
      for (const [radius, height] of p) {
        pos.push(Math.cos(t) * radius, Math.sin(t) * radius, height);
        uv.push(radius, height);
      }
      for (let i = 1; i < 7; i++) ix.push(k, k + i + end, k + i + 1 - end);
    }
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  geo.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  geo.setIndex(ix);
  geo.computeVertexNormals();
  return mesh(g, geo, m, 0, 0, z);
}
export function radial(
  g: T.Object3D,
  m: T.Material,
  n: number,
  r: number,
  z: number,
  w: number,
  h: number,
  d: number,
  phase = 0,
  slant = 0,
) {
  for (let j = 0; j < n; j++) {
    const t = phase + (j * tau) / n;
    box(g, m, r * Math.cos(t), r * Math.sin(t), z, w, h, d).rotation.z =
      t + slant;
  }
}
export function bolt(
  g: T.Object3D,
  m: Metals,
  r: number,
  t: number,
  z: number,
  s = 0.035,
) {
  const x = r * Math.cos(t),
    y = r * Math.sin(t);
  for (const [radius, depth, mat, sides] of [
    [s * 1.35, 0, m.black, 14],
    [s, 0.004, m.edge, 12],
    [s * 0.66, 0.008, m.ink, 6],
  ] as const)
    mesh(
      g,
      new T.CylinderGeometry(radius, radius, 0.009, sides),
      mat,
      x,
      y,
      z + depth,
    ).rotation.x = Math.PI / 2;
}
// Merge only rigid siblings. Moving parts retain their native pivots and pick targets.
export function batch(g: T.Group) {
  const batches = new Map<T.Material, T.BufferGeometry[]>();
  for (const obj of [...g.children]) {
    if (!(obj instanceof T.Mesh)) continue;
    const mat = obj.material;
    if (!batches.has(mat)) batches.set(mat, []);
    obj.updateMatrix();
    const geo = obj.geometry as T.BufferGeometry;
    geo.applyMatrix4(obj.matrix);
    batches.get(mat)!.push(geo);
    g.remove(obj);
  }
  for (const [mat, list] of batches) {
    const merged = mergeGeometries(list);
    mesh(g, merged, mat);
    for (const geo of list) geo.dispose();
  }
}
export function flare(
  g: T.Object3D,
  map: T.Texture,
  size: number,
  color: number,
  x = 0,
  y = 0,
  z = 0,
  opacity = 1,
) {
  const sp = new T.Sprite(
    new T.SpriteMaterial({
      map,
      color,
      transparent: true,
      opacity,
      blending: T.AdditiveBlending,
      depthWrite: false,
      toneMapped: false,
    }),
  );
  sp.scale.set(size, size, 1);
  sp.position.set(x, y, z);
  g.add(sp);
  return sp;
}
export function glowMap() {
  return painted(128, 128, (c) => {
    const grad = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    for (const [i, o] of [
      [0, 1],
      [0.12, 0.8],
      [0.32, 0.36],
      [0.68, 0.07],
      [1, 0],
    ])
      grad.addColorStop(i, "rgba(255,255,255," + o + ")");
    c.fillStyle = grad;
    c.fillRect(0, 0, 128, 128);
  });
}
