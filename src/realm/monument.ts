import * as T from "three";
import {
  painted,
  mesh,
  place,
  flare,
  ring,
  tau,
  generator,
  filament,
  type Resources,
} from "./craft";
import { portal } from "./sky";

// The inlay is drawn once at high resolution. Coordinates are in the local XY
// plane, so the engraving follows the facets when the stone separates.
function engraving() {
  return painted(768, 2048, (c) => {
    c.translate(384, 1024);
    c.scale(220, 220);
    c.strokeStyle = "white";
    c.fillStyle = "white";
    c.lineJoin = "miter";
    function stroke(points: number[][], w = 0.012) {
      c.beginPath();
      for (const [x, y] of points) c.lineTo(x, y);
      c.lineWidth = w;
      c.stroke();
    }
    function circle(r: number, w = 0.009, a = 0, b = tau) {
      c.beginPath();
      c.arc(0, 0, r, a, b);
      c.lineWidth = w;
      c.stroke();
    }
    for (const r of [0.45, 0.51, 0.7, 0.745, 1.09, 1.15])
      circle(r, r === 0.7 ? 0.023 : 0.009);
    for (let n = 0; n < 80; n++) {
      c.rotate(tau / 80);
      stroke(
        [
          [0, 0.53],
          [0, n % 5 ? 0.59 : 0.68],
        ],
        n % 5 ? 0.011 : 0.024,
      );
    }
    for (let k = 0; k < 2; k++) {
      for (const [x, y] of [
        [1.15, 3.7],
        [0.99, 3.39],
        [0.39, 2.1],
        [0.29, 1.63],
        [0.18, 1.18],
      ])
        stroke(
          [
            [-x, 0],
            [0, -y],
            [x, 0],
          ],
          x === 0.99 ? 0.026 : 0.011,
        );
      for (const s of [1, -1]) {
        stroke(
          [
            [0.075 * s, -3.97],
            [0.075 * s, -1.77],
            [0.14 * s, -1.66],
            [0.14 * s, -0.58],
            [0.22 * s, -0.48],
            [0.22 * s, -0.35],
            [0, 0],
          ],
          0.016,
        );
        stroke(
          [
            [0.37 * s, -2.06],
            [0.37 * s, -1.54],
            [0.8 * s, -0.78],
            [0.8 * s, -0.21],
            [1.2 * s, 0],
          ],
          0.012,
        );
        stroke(
          [
            [1.21 * s, -1.89],
            [1.21 * s, -1.28],
            [1.3 * s, -1.2],
            [1.3 * s, 0],
          ],
          0.017,
        );
        for (let n = 0; n < 8; n++)
          stroke(
            [
              [s * 0.96, -0.96 + n * 0.112],
              [s * 1.08, -1.03 + n * 0.112],
            ],
            0.018,
          );
      }
      stroke(
        [
          [0, -1.34],
          [0.235, 0],
          [0, 1.34],
          [-0.235, 0],
          [0, -1.34],
        ],
        0.032,
      );
      stroke(
        [
          [-1, 0],
          [0, -0.32],
          [1, 0],
        ],
        0.014,
      );
      c.rotate(Math.PI);
    }
    c.shadowColor = "#fff";
    c.shadowBlur = 5;
    circle(0.71, 0.013);
  });
}
function material(r: Resources) {
  return new T.ShaderMaterial({
    side: T.DoubleSide,
    uniforms: {
      t: r.time,
      gate: r.gate,
      grain: { value: r.noise },
      etch: { value: engraving() },
    },
    vertexShader: `varying vec3 p,n; void main(){p=position;n=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec3 p,n; uniform sampler2D grain,etch;uniform float t,gate;
 void main(){
 vec2 st=(p.xy+p.z*vec2(.52,.13))*vec2(.55,.28);
 vec3 a=texture2D(grain,st).rgb;
 vec3 b=texture2D(grain,st*5.+.25*a.gb).rgb;
 vec3 g=texture2D(grain,st*26.).rgb;
 float v=abs(a.g-.51+(b.b-.5)*.35);
 float vein=1.-smoothstep(.0,.017,v);
 vec3 N=normalize(n+.14*(a-.5)+.18*(g-.5));
 float rough=(.16+.95*a.r+.82*b.g)*(.44+g.r);
 vec3 c=vec3(.041,.06,.099)*rough;
 float rim=pow(1.-abs(N.z),2.5);
 float light=pow(max(dot(N,normalize(vec3(-.36,.34,.87))),0.),18.);
 c+=vec3(.10,.13,.18)*light*rough;
 c+=vec3(.22,.26,.33)*vein*smoothstep(.46,.82,b.g);
 c+=vec3(1.,.59,.23)*(.1+.97*rough)*rim;
 c+=vec3(.98,.63,.34)*pow(max(0.,dot(N,normalize(vec3(.76,-.05,.64)))),60.)*rough*.66;
 float glyph=texture2D(etch,p.xy*vec2(220./768.,220./2048.)+.5).r*step(.01,p.z);
 float pulse=exp(-4.*abs(abs(p.y)-mod(t*.72,5.)));
 float wake=smoothstep(-1.4,.8,t*.98-length(p.xy)*.43);
 vec3 gold=vec3(1.,.67,.26);
 c+=gold*glyph*(.52+.55*wake+.48*pulse+gate*2.)*(.54+.65*g.b);
 c+=vec3(1.,.68,.36)*exp(-abs(p.x)*17.)*(.4+.6*wake+gate*3.);
 c+=vec3(1.,.76,.46)*pow(max(0.,1.-abs(p.x)*3.8-abs(p.y)*.6),2.);
 c+=gold*vein*max(0.,b.r-.64)*1.6*(.19+gate*6.);
 gl_FragColor=vec4(c,1.);}`,
  });
}
// Vary the shoulder and taper profiles, then loft six bevels per cross section.
function shard(w: number, h: number, d: number, s: number) {
  const verts: number[] = [];
  const slices = [
    [-1, 0.002],
    [-0.69, 0.49],
    [-0.47, 0.76],
    [-0.33, 0.8],
    [-0.24, 0.98],
    [0.28, 1],
    [0.41, 0.77],
    [0.56, 0.7],
    [0.88, 0.193],
    [1, 0.003],
  ];
  const rows = slices.map(([y, f]) =>
    [
      [0, 0.86],
      [0.13, 1],
      [0.65, 0.77],
      [0.81, 0.65],
      [0.84, 0.46],
      [0.97, 0.28],
      [1, -0.19],
      [0.65, -0.85],
      [0, -0.94],
    ].map(([x, z]) => [x * s * w * f, y * h, d * z * f]),
  );
  const tri = (a: number[], b: number[], c: number[]) =>
    verts.push(...(s === 1 ? [...a, ...b, ...c] : [...a, ...c, ...b]));
  for (let y = 1; y < rows.length; y++) {
    const prev = rows[y - 1],
      next = rows[y];
    for (let i = 0; i < prev.length; i++) {
      const j = (i + 1) % prev.length;
      tri(prev[i], prev[j], next[i]);
      tri(prev[j], next[j], next[i]);
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(verts, 3));
  geo.computeVertexNormals();
  return geo;
}
function astrolabe() {
  return painted(2048, 2048, (c) => {
    c.translate(1024, 1024);
    c.strokeStyle = "#f7c27a";
    c.fillStyle = "#ffdb97";
    for (const rad of [818, 823, 835, 872, 904, 968, 984]) {
      c.beginPath();
      c.arc(0, 0, rad, 0, tau);
      c.lineWidth = rad === 872 ? 3 : 1.8;
      c.stroke();
    }
    for (let i = 0; i < 240; i++) {
      c.rotate(tau / 240);
      c.fillRect(-1, 872, 2, i % 5 ? 10 : 29);
      if (i % 10 === 0) {
        c.beginPath();
        c.moveTo(0, 966);
        c.lineTo(-8, 939);
        c.lineTo(0, 911);
        c.lineTo(8, 939);
        c.closePath();
        c.stroke();
        c.fillRect(-2, 936, 4, 7);
      }
      if (i % 30 === 0) {
        c.beginPath();
        c.moveTo(-14, 900);
        c.lineTo(0, 811);
        c.lineTo(14, 900);
        c.closePath();
        c.fill();
      }
    }
  });
}
export function monument(scene: T.Scene, r: Resources) {
  const root = place(scene, new T.Group(), 0, 2.36, 0);
  const stone = material(r);
  const flint = new T.MeshStandardMaterial({
    color: 0x363440,
    metalness: 0.49,
    roughness: 0.46,
    side: T.DoubleSide,
    flatShading: true,
  });
  const sun = place(root, portal(r), 0, 0, -0.48);
  const thin = new T.MeshBasicMaterial({ color: 0xffcd80, fog: false });
  const wings = [-1, 1].map((s) => {
    const door = place(root, new T.Group());
    mesh(door, shard(1.46, 4.46, 1.06, s), stone);
    // Exterior flying pinnacles and their gilded outlines
    for (let i = 0; i < 3; i++) {
      const rib = mesh(
        door,
        shard(0.27 - i * 0.041, 3.5 - i * 0.65, 0.7 - i * 0.09, s),
        flint,
        s * (1.06 + i * 0.4),
        0.1 - i * 0.18,
        -0.05 - i * 0.18,
      );
      filament(
        rib,
        [
          [0, 3.43 - i * 0.65, 0.05],
          [0.17 * s, 1, 0.46],
          [0.17 * s, -1, 0.43],
          [0, -3.43 + i * 0.65, 0.05],
        ],
        0xffb74e,
        0.89,
      );
      rib.rotation.z = -s * (0.088 + i * 0.091);
      rib.rotation.y = 0.15 * s;
    }
    const strip = new T.MeshBasicMaterial({ color: 0xffc965 });
    filament(
      door,
      [
        [s * 0.017, 4.28, 0.05],
        [s * 0.022, 0, 1.02],
        [s * 0.017, -4.25, 0.05],
      ],
      0xffe1a0,
    );
    for (let j = 0; j < 2; j++) {
      const geo = new T.OctahedronGeometry(0.09);
      const gem = mesh(
        door,
        geo,
        strip,
        s * 1.52,
        j === 0 ? 0.19 : -0.19,
        0.56,
      );
      gem.scale.set(0.58, 1.25, 1);
    }
    return door;
  });
  const crown = place(root, new T.Group(), 0, 0, -1.35);
  const dial = mesh(
    crown,
    new T.PlaneGeometry(8.75, 8.75),
    new T.MeshBasicMaterial({
      map: astrolabe(),
      transparent: true,
      opacity: 0.82,
      blending: T.AdditiveBlending,
      depthWrite: false,
      fog: false,
      side: T.DoubleSide,
    }),
  );
  const metal = r.gold;
  const hoop = place(root, new T.Group(), 0, 0, -0.42);
  hoop.rotation.x = 0.24;
  for (let j = 0; j < 8; j++) {
    const arc = ring(hoop, 3.49, 0.054, metal, 0, 0.56);
    arc.rotation.z = (j * tau) / 8 + 0.1;
    const wire = ring(hoop, 3.43, 0.012, thin, 0, 0.46);
    wire.rotation.z = arc.rotation.z + 0.05;
  }
  const orbit = place(root, new T.Group(), 0, 0, 0);
  orbit.rotation.order = "ZXY";
  orbit.rotation.x = 1.27;
  orbit.rotation.z = 0.31;
  const trail = new T.MeshBasicMaterial({
    color: 0xffc169,
    transparent: true,
    opacity: 0.66,
    depthWrite: false,
  });
  ring(orbit, 4.87, 0.012, trail);
  ring(orbit, 4.98, 0.006, trail);
  const rng = generator(529);
  const fragments = place(orbit, new T.Group());
  const rocks = new T.InstancedMesh(
    new T.DodecahedronGeometry(1),
    new T.MeshStandardMaterial({
      color: 0x312826,
      flatShading: true,
      roughness: 0.63,
    }),
    72,
  );
  const tmp = new T.Object3D();
  for (let i = 0; i < 72; i++) {
    const a = tau * rng(),
      rad = 4.2 + 1.58 * rng();
    tmp.position.set(
      rad * Math.cos(a),
      rad * Math.sin(a),
      (rng() - 0.5) * 1.24,
    );
    tmp.rotation.set(rng() * 2, rng(), a);
    const w = 0.02 + 0.17 * rng() ** 4;
    tmp.scale.set(w * 0.8, w * (0.5 + rng()), w * (0.8 + rng()));
    tmp.updateMatrix();
    rocks.setMatrixAt(i, tmp.matrix);
  }
  fragments.add(rocks);
  for (let n = 0; n < 6; n++) {
    const ang = (tau * n) / 6;
    const gem = mesh(
      fragments,
      new T.OctahedronGeometry(0.092),
      thin,
      4.87 * Math.cos(ang),
      4.87 * Math.sin(ang),
      0,
    );
    gem.scale.y = 1.92;
    gem.rotation.z = ang;
    place(gem, flare(r.glow, 0xffa642, 1.36, 0.68));
  }
  const jewel = mesh(
    root,
    new T.OctahedronGeometry(0.225),
    new T.MeshBasicMaterial({ color: 0xffedb2 }),
    0,
    0.02,
    1.27,
  );
  jewel.scale.set(0.75, 2.45, 1);
  const glow = place(root, flare(r.glow, 0xffac45, 3.6, 0.83), 0, 0, 1.55);
  const line = place(root, flare(r.glow, 0xffca72, 5, 0.62), 0, 0, 1.57);
  line.scale.y = 0.079;
  const pillar = place(root, flare(r.glow, 0xff9d41, 1, 0.65), 0, 0, 1.53);
  pillar.scale.set(0.28, 11, 1);
  const shards = place(root, new T.Group());
  for (let i = 0; i < 14; i++) {
    const side = i % 2 ? -1 : 1;
    const pebble = mesh(
      shards,
      shard(0.11 + rng() * 0.2, 0.15 + rng() * 0.55, 0.33, side),
      flint,
      side * (5.5 + rng() * 5),
      rng() * 8 - 4.6,
      rng() * 8 - 5,
    );
    pebble.rotation.set(rng() - 0.4, rng() * 2, side * (rng() * 0.95 - 0.56));
  }
  const pick = mesh(
    root,
    new T.SphereGeometry(2.65),
    new T.MeshBasicMaterial({ visible: false }),
    0,
    0,
    0,
  );
  pick.scale.set(0.87, 1.63, 0.85);
  return {
    root,
    pick,
    update(t: number, g: number, hover: number) {
      root.position.y = 2.52 + 0.085 * Math.sin(t * 0.69);
      root.rotation.y = Math.sin(t * 0.26) * 0.08;
      wings.forEach((door, i) => {
        const s = i * 2 - 1;
        door.position.x = s * (0.009 + g * 3.82 + 0.06 * hover);
        door.position.z = -g * 0.82;
        door.rotation.y = -s * g * 1.28;
        door.rotation.z = g * s * 0.21;
      });
      jewel.rotation.y = t * 0.68;
      jewel.scale.y = 2.38 + hover + g * 4;
      jewel.position.y = g * 4.2;
      line.material.opacity = 0.47 + hover * 0.39 + g * 0.48;
      pillar.scale.x = 0.26 + 0.31 * hover + g * 3;
      glow.material.opacity = 0.79 + 0.09 * Math.sin(t * 2) + hover * 0.12;
      dial.rotation.z = -t * 0.024 - g * 0.7;
      hoop.rotation.z = t * 0.045 + g * 1.8;
      hoop.rotation.x = 0.23 + 0.08 * Math.sin(t * 0.3) + g * 0.55;
      fragments.rotation.z = t * 0.082 + g * 0.89;
      orbit.rotation.z = 0.29 + 0.12 * Math.sin(t * 0.31) - g * 0.84;
      orbit.rotation.x = 1.32 + 0.068 * Math.sin(t * 0.22) + g * 0.61;
      orbit.scale.setScalar(1 + 0.4 * g);
      shards.rotation.z = Math.sin(0.09 * t) * 0.27;
      sun.visible = g > 0.001;
    },
  };
}
