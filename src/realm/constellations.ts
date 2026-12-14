import * as T from "three";
import {
  mesh,
  flare,
  ring,
  tau,
  place,
  filament,
  type Resources,
} from "./craft";

export function astrolabe(parent: T.Group, r: Resources) {
  const gold = r.gold,
    blue = new T.MeshBasicMaterial({ color: 0xe5d2ff });
  const shell = new T.MeshStandardMaterial({
    color: 0x302047,
    metalness: 0.47,
    roughness: 0.25,
    bumpMap: r.noise,
    bumpScale: 0.05,
  });
  const wheel = place(parent, new T.Group());
  const slow = place(parent, new T.Group());
  ring(parent, 1.91, 0.016, blue);
  ring(wheel, 2.01, 0.043, gold);
  ring(wheel, 1.57, 0.067, gold);
  ring(slow, 2.19, 0.025, gold);
  for (let i = 0; i < 8; i++) {
    const a = (i * tau) / 8;
    ring(wheel, 1.7, 0.026, blue, 0.02, 0.53).rotation.z = a;
    const shape = [];
    for (const [offset, rad] of [
      [-0.39, 1.87],
      [0, 2.27],
      [0.39, 1.87],
      [0, 1.63],
    ]) {
      shape.push([
        Math.cos(a + offset) * rad,
        Math.sin(a + offset) * rad,
        0.04,
      ]);
    }
    filament(wheel, shape, 0xffc275, 1, true);
    const facet = mesh(
      slow,
      new T.OctahedronGeometry(1),
      gold,
      Math.sin(a) * 2.23,
      Math.cos(a) * 2.23,
      0.06,
    );
    facet.scale.set(0.133, 0.42, 0.12);
    facet.rotation.z = -a;
    place(
      slow,
      flare(r.glow, 0xfabe67, 1, 0.69),
      Math.sin(a) * 2.23,
      Math.cos(a) * 2.23,
      0.2,
    );
  }
  const dial = [];
  for (let i = 0; i < 192; i++) {
    const a = (tau * i) / 192;
    for (const rad of [1.77, i % 6 === 0 ? 1.97 : 1.83])
      dial.push(new T.Vector3(rad * Math.sin(a), rad * Math.cos(a), 0.061));
  }
  wheel.add(
    new T.LineSegments(
      new T.BufferGeometry().setFromPoints(dial),
      new T.LineBasicMaterial({ color: 0xf8d8a7 }),
    ),
  );
  for (const side of [-1, 1]) {
    const eye = place(parent, new T.Group(), 0, 0, 1.23);
    eye.scale.y = 0.51;
    const lid = ring(eye, 1.59, 0.045, gold, 0, Math.PI);
    lid.rotation.z = side > 0 ? 0 : Math.PI;
    const orbit = ring(parent, 1.72, 0.048, gold);
    orbit.rotation.x = side * 1.09;
    orbit.rotation.y = 0.39;
  }
  mesh(parent, new T.SphereGeometry(1.39, 64, 36), shell);
  const core = mesh(
    parent,
    new T.SphereGeometry(1.41, 64, 40),
    new T.ShaderMaterial({
      uniforms: { noiseMap: { value: r.noise }, t: r.time },
      vertexShader: `varying vec3 n;void main(){n=normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `uniform float t;uniform sampler2D noiseMap;varying vec3 n;
 void main(){
 vec2 p=normalize(n).xy;float d=length(p);
 float a=t*.32+3.*d;
 vec2 q=mat2(cos(a),-sin(a),sin(a),cos(a))*p;
 float f=texture2D(noiseMap,q*1.7+t*.03).r;
 float b=texture2D(noiseMap,.46*q+vec2(t*.03,.2)).g;
 float iris=exp(-abs(d-.35+.05*(f-.5))*26.);
 float pupil=smoothstep(.086,.11,length(vec2(p.x*2.2,p.y*.45)));
 vec3 c=mix(vec3(.034,.025,.093),vec3(.51,.29,.92),smoothstep(.17,.72,b*f)*1.4);
 c+=vec3(.58,.32,1.)*(.58*exp((d-1.)*23.)+exp(-3.*d)*1.35);
 c+=vec3(1.,.84,.51)*iris*(.8+.49*b);
 c+=vec3(.45,.54,1.)*pow(f*1.24,5.)*exp(-abs(d-.55)*3.);
 gl_FragColor=vec4(c*pupil+vec3(.022,.012,.061),1.);
 }`,
    }),
  );
  place(parent, flare(r.glow, 0x995aff, 8, 0.57), 0, 0, -0.75);
  return (t: number, f: number) => {
    wheel.rotation.z = t * 0.063 + f * 0.7;
    slow.rotation.z = -t * 0.09;
    core.rotation.y = 0.075 * Math.sin(t * 0.5);
  };
}

export function constellation(parent: T.Group, r: Resources, codex: boolean) {
  const path = codex
    ? [
        [0, 2.6, -1.4],
        [-3.65, 1.44, -2],
        [-2.9, -1.24, 0.31],
        [0, -2.23, -0.9],
        [3.4, -1.12, -1.4],
        [3.38, 1.5, 0.37],
        [0, 0.16, 1.6],
      ]
    : [
        [-3.9, 0.42, -0.6],
        [-1.52, 2.27, -1.3],
        [-1.54, -1.45, 0.66],
        [0.86, 0.41, 0.32],
        [3.55, 1.96, -1.01],
        [3.46, -1.62, -0.34],
      ];
  const nodes = path.map(([x, y, z]) => place(parent, new T.Group(), x, y, z));
  const edges = codex
    ? [
        [0, 1],
        [1, 2],
        [2, 3],
        [3, 4],
        [4, 5],
        [5, 0],
        [1, 6],
        [4, 6],
        [3, 6],
        [0, 6],
        [5, 6],
      ]
    : [
        [0, 1],
        [0, 2],
        [1, 3],
        [2, 3],
        [3, 4],
        [4, 5],
        [2, 4],
      ];
  const sparks = edges.map(([a, b], i) => {
    const p = nodes[a].position,
      q = nodes[b].position;
    const mid = p.clone().lerp(q, 0.5);
    if (!codex)
      mid.add(
        new T.Vector3(
          0,
          i === 6 ? -2.7 : 0.47 * (i % 2 ? -1 : 1),
          i === 6 ? -4 : 1,
        ),
      );
    const curve = new T.QuadraticBezierCurve3(p, mid, q);
    const color = codex ? 0xf2cc8e : i % 2 ? 0x88cfff : 0xae9aff;
    const samples = curve.getPoints(42);
    filament(
      parent,
      samples.map((p) => p.toArray()),
      color,
      0.8,
    );
    if (!codex)
      for (const sign of [-1, 1]) {
        filament(
          parent,
          samples.map((p, k) => [
            p.x,
            p.y + sign * 0.147 * Math.sin((k / 42) * Math.PI),
            p.z + sign * 0.05,
          ]),
          color,
          0.48,
        );
      }
    const spark = place(
      parent,
      flare(r.glow, color, codex ? 0.48 : 1.24, 0.97),
    );
    if (!codex)
      mesh(
        parent,
        new T.TubeGeometry(curve, 40, 0.026, 5),
        new T.MeshBasicMaterial({ color, transparent: true, opacity: 0.47 }),
      );
    return (t: number) =>
      curve.getPoint((t * 0.21 + i * 0.338) % 1, spark.position);
  });
  const wheels = nodes.map((node, i) => {
    const color = codex ? 0xffdf93 : i % 2 ? 0xb6dfff : 0xcebfff;
    const rotor = place(node, new T.Group());
    const light = new T.MeshBasicMaterial({ color });
    const halo = place(
      node,
      flare(r.glow, color, codex ? 2.9 : 2.25),
      0,
      0,
      0.34,
    );
    if (codex) {
      for (let j = 0; j < 4; j++) {
        const gem = mesh(
          rotor,
          new T.OctahedronGeometry(1),
          j % 2 ? r.gold : light,
        );
        gem.scale.set(0.047, j % 2 ? 0.297 : 0.514, 0.041);
        gem.rotation.z = (j * Math.PI) / 4;
      }
      ring(rotor, 0.296, 0.011, r.gold);
      ring(rotor, 0.47, 0.009, r.gold, 0, 1.9);
      ring(rotor, 0.47, 0.009, r.gold, 0, 1.9).rotation.z = Math.PI;
      mesh(node, new T.IcosahedronGeometry(0.087), light, 0, 0, 0.08);
    } else {
      const globe = mesh(
        rotor,
        new T.IcosahedronGeometry(0.329, 1),
        new T.MeshStandardMaterial({
          color: 0x424673,
          roughness: 0.28,
          metalness: 0.41,
          flatShading: true,
          emissive: 0x251643,
        }),
      );
      const lace = new T.LineSegments(
        new T.EdgesGeometry(globe.geometry),
        new T.LineBasicMaterial({ color, opacity: 0.74, transparent: true }),
      );
      rotor.add(lace);
      for (let j = 0; j < 3; j++) {
        const orbit = ring(
          rotor,
          0.438 + j * 0.08,
          0.019,
          j === 0 ? light : r.gold,
        );
        orbit.rotation.x = j * 1.03;
        orbit.rotation.y = 0.5 + i * 0.56;
      }
      ring(node, 0.527, 0.011, light);
      mesh(node, new T.OctahedronGeometry(0.11), light, 0, 0, 0.345);
    }
    const lock = place(node, new T.Group());
    ring(lock, 0.694, 0.014, r.gold);
    for (let k = 0; k < 4; k++) {
      const a = (tau * k) / 4;
      const blade = mesh(
        lock,
        new T.OctahedronGeometry(1),
        r.gold,
        0.694 * Math.cos(a),
        0.694 * Math.sin(a),
        0.01,
      );
      blade.scale.set(0.166, 0.064, 0.03);
      blade.rotation.z = a;
    }
    return (t: number, f: number) => {
      rotor.rotation.z = t * (codex ? 0.12 : 0.28) + i * 0.32;
      if (!codex) rotor.rotation.x = t * 0.59 + i;
      lock.visible = f > 0.3;
      lock.rotation.z = t * 0.26;
      halo.material.opacity = 0.72 + 0.16 * Math.sin(t * 2 + i) + 0.22 * f;
    };
  });
  return {
    nodes,
    wheels,
    flow(t: number) {
      sparks.forEach((fn) => fn(t));
    },
  };
}
