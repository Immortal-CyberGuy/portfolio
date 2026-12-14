import * as T from "three";
export const tau = Math.PI * 2;
export function generator(seed = 76434) {
  return () =>
    ((seed = (Math.imul(seed, 1664525) + 1013904223) | 0) >>> 0) / 4294967296;
}
export function painted(
  w: number,
  h: number,
  paint: (c: CanvasRenderingContext2D) => void,
) {
  const el = document.createElement("canvas");
  el.width = w;
  el.height = h;
  paint(el.getContext("2d")!);
  const t = new T.CanvasTexture(el);
  t.anisotropy = 4;
  return t;
}
// Tileable multiscale mineral field, shared between the stone, smoke and fire.
export function mineral() {
  const random = generator();
  const tex = painted(512, 512, (c) => {
    for (let s = 4; s <= 512; s *= 2) {
      const src = document.createElement("canvas");
      src.width = src.height = s;
      const ctx = src.getContext("2d")!;
      const pixels = ctx.createImageData(s, s);
      for (let i = 0; i < pixels.data.length; i += 4) {
        pixels.data[i] = random() * 255;
        pixels.data[i + 1] = random() * 255;
        pixels.data[i + 2] = random() * 255;
        pixels.data[i + 3] = 255;
      }
      ctx.putImageData(pixels, 0, 0);
      c.globalAlpha = s === 4 ? 1 : 0.4 * Math.pow(s / 8, -0.27);
      c.drawImage(src, 0, 0, 512, 512);
    }
  });
  tex.wrapS = tex.wrapT = T.MirroredRepeatWrapping;
  return tex;
}
export function radiant() {
  return painted(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    for (const [n, a] of [
      [0, 1],
      [0.045, 0.91],
      [0.13, 0.53],
      [0.33, 0.2],
      [0.65, 0.045],
      [1, 0],
    ])
      g.addColorStop(n, "rgba(255,255,255," + a + ")");
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  });
}
export function flare(
  map: T.Texture,
  color: number,
  size: number,
  opacity = 1,
) {
  const s = new T.Sprite(
    new T.SpriteMaterial({
      color,
      map,
      opacity,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      fog: false,
    }),
  );
  s.scale.setScalar(size);
  return s;
}
export function place<O extends T.Object3D>(
  parent: T.Object3D,
  o: O,
  x = 0,
  y = 0,
  z = 0,
) {
  o.position.set(x, y, z);
  parent.add(o);
  return o;
}
export function mesh(
  parent: T.Object3D,
  geo: T.BufferGeometry,
  mat: T.Material,
  x = 0,
  y = 0,
  z = 0,
) {
  return place(parent, new T.Mesh(geo, mat), x, y, z);
}
export function filament(
  parent: T.Object3D,
  points: number[][],
  color = 0xffd190,
  opacity = 0.85,
  loop = false,
) {
  const path = new T.BufferGeometry().setFromPoints(
    points.map(([x, y, z]) => new T.Vector3(x, y, z)),
  );
  const mat = new T.LineBasicMaterial({
    color,
    transparent: true,
    opacity,
    depthWrite: false,
  });
  const line = loop ? new T.LineLoop(path, mat) : new T.Line(path, mat);
  parent.add(line);
  return line;
}
export function ring(
  parent: T.Object3D,
  r: number,
  width: number,
  mat: T.Material,
  z = 0,
  arc = tau,
) {
  return mesh(
    parent,
    new T.TorusGeometry(r, width, 6, Math.max(32, Math.floor(40 * arc)), arc),
    mat,
    0,
    0,
    z,
  );
}
export function goldMetal(noise: T.Texture) {
  return new T.MeshStandardMaterial({
    color: 0xeabd77,
    roughness: 0.42,
    metalness: 0.42,
    bumpMap: noise,
    bumpScale: 0.045,
    emissive: 0x66330c,
    emissiveIntensity: 0.52,
  });
}
export type Resources = {
  noise: T.Texture;
  glow: T.Texture;
  time: T.Uniform<number>;
  gate: T.Uniform<number>;
  gold: T.MeshStandardMaterial;
};
export function dust(res: Resources, count: number, spread: number, seed = 28) {
  const rng = generator(seed),
    geo = new T.BufferGeometry(),
    v = new Float32Array(count * 3);
  for (let i = 0; i < v.length; i += 3) {
    const a = tau * rng(),
      r = spread * (0.2 + 0.97 * rng());
    v[i] = r * Math.cos(a);
    v[i + 1] = spread * (rng() * 1.55 - 0.86);
    v[i + 2] = r * Math.sin(a);
  }
  geo.setAttribute("position", new T.BufferAttribute(v, 3));
  const m = new T.ShaderMaterial({
    transparent: true,
    blending: T.AdditiveBlending,
    depthWrite: false,
    uniforms: { t: res.time },
    vertexShader: `uniform float t;varying float a;
 void main(){vec3 p=position;
 float f=fract(sin(p.z*46.12+p.y)*341.36);
 float h=t*.024*(.22+f);p.xz=mat2(cos(h),-sin(h),sin(h),cos(h))*p.xz;
 p.y+=sin(t*.32+p.z)*.42;
 vec4 pos=modelViewMatrix*vec4(p,1.);
 a=(.18+.7*f)*(.68+.32*sin(f*111.+t*1.7))*smoothstep(2.,9.,-pos.z);
 gl_Position=projectionMatrix*pos;gl_PointSize=clamp((20.+80.*pow(f,7.))/max(-pos.z,1.),1.3,12.);
 }`,
    fragmentShader: `varying float a;void main(){float f=length(gl_PointCoord-vec2(.5));gl_FragColor=vec4(1.,.72,.37, a*(1.-smoothstep(.01,.5,f)));}`,
  });
  return new T.Points(geo, m);
}
export function release(scene: T.Object3D) {
  const seen = new Set<T.Material>();
  scene.traverse((o) => {
    if (
      o instanceof T.Mesh ||
      o instanceof T.Points ||
      o instanceof T.Line ||
      o instanceof T.Sprite
    ) {
      if (!(o instanceof T.Sprite)) o.geometry.dispose();
      if (o instanceof T.InstancedMesh) o.dispose();
      for (const m of [o.material].flat() as T.Material[]) {
        if (seen.has(m)) continue;
        seen.add(m);
        for (const x of Object.values(m))
          if (x instanceof T.Texture) x.dispose();
        if (m instanceof T.ShaderMaterial)
          for (const u of Object.values(m.uniforms))
            if (u.value instanceof T.Texture) u.value.dispose();
        m.dispose();
      }
    }
  });
}
