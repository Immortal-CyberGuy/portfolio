import * as T from "three";
import {
  mesh,
  ring,
  flare,
  place,
  tau,
  filament,
  type Resources,
} from "./craft";

export function vault(
  scene: T.Scene,
  r: Resources,
  chapter: number,
  texture: T.Texture,
) {
  const size = new T.Vector2(),
    offset = new T.Vector2();
  const tint = [
    [1.44, 0.89, 0.56],
    [1.15, 1.02, 0.91],
    [0.63, 1.04, 1.56],
    [0.94, 0.83, 1.58],
    [1.18, 0.64, 1.46],
    [1.42, 1.12, 0.98],
  ][chapter];
  const mat = new T.ShaderMaterial({
    uniforms: {
      sky: { value: texture },
      cloud: { value: r.noise },
      t: r.time,
      size: { value: size },
      offset: { value: offset },
      tint: { value: new T.Vector3(...tint) },
      horizon: { value: chapter === 5 ? 1 : 0 },
    },
    depthWrite: false,
    depthTest: false,
    vertexShader: `varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,1.,1.);}`,
    fragmentShader: `uniform sampler2D sky,cloud;uniform float t,horizon;
 uniform vec3 tint;uniform vec2 size,offset;varying vec2 v;
 void main(){
 vec2 p=(v-.5)*vec2(size.x,1.)/size.y-offset;
 vec2 uv=p*vec2(.51,.91)+.5;
 float m=texture2D(cloud,p*vec2(1.,4.)+.011*t).r;
 vec3 c=texture2D(sky,clamp(uv,.001,.999)).rgb*tint;
 c*=smoothstep(0.,.18,min(uv.x,1.-uv.x))*(.8+.36*m);
 vec2 dir=normalize(vec2(.0,.44)-p);
 float rays=texture2D(cloud,dir*1.5+.01*t).g;
 c+=tint*vec3(.12,.115,.113)*smoothstep(.03,.6,p.y+.2)*(.5+rays)*exp(-abs(p.x)*1.4);
 c+=tint*vec3(.045,.043,.065)+vec3(.07,.086,.17)*m;
 c*=1.-.48*smoothstep(.25,.92,length(p));
 if(horizon>.5){
 vec2 q=p-vec2(.0,.094);
 float d=length(q);vec3 gold=vec3(1.,.6,.25);
 vec3 e=normalize(vec3(q/.247,sqrt(max(.0,1.-dot(q,q)/.061))));
 float cloudfield=texture2D(cloud,e.xy*2.+vec2(.01*t,.02)).r;
 float a=pow(max(0.,dot(e,normalize(vec3(-.26,-.8,-.42)))),1.8);
 vec3 body=vec3(.042,.043,.078)*(.7+cloudfield)+a*vec3(.98,.59,.35)*(.25+cloudfield);
 c=mix(c,body,1.-smoothstep(.245,.247,d));
 c+=vec3(.53,.48,.57)*(.3+a)*exp(-230.*abs(d-.246));
 vec2 plane=q*mat2(.973,.231,-.231,.973);
 float inn=length(plane*vec2(1.,5.7));
 float stripe=.34+.21*sin(inn*178.)+.095*cos(inn*325.);
 float gap=1.-smoothstep(.379,.384,inn)+smoothstep(.395,.398,inn);
 float front=max(1.-step(.0,plane.y),smoothstep(.245,.247,d));
 c+=vec3(.68,.56,.45)*stripe*gap*smoothstep(.276,.294,inn)*(1.-smoothstep(.46,.55,inn))*front;
 float h=p.y+.105;float f=length(vec2(p.x,h));
 c+=gold*(exp(-abs(h)*13.)*.66+.74*exp(-f*7.)+2.*exp(-f*41.));
 c+=vec3(1.,.8,.45)*exp(-abs(h)*300.)*exp(-abs(p.x)*5.);
 if(h<-.004){
 float wave=texture2D(cloud,vec2(p.x*3.,.16/abs(h)+t*.08)).g;
 c=vec3(.05,.062,.09)*(.55+wave)+(.32+wave)*gold*exp(h*4.)*(.14+exp(-abs(p.x+.14*(wave-.5))*13.)*smoothstep(.24,.7,wave)*1.39);
 }
 }
 gl_FragColor=vec4(c,1.);
 }`,
  });
  const plane = mesh(scene, new T.PlaneGeometry(2, 2), mat);
  plane.renderOrder = -999;
  plane.frustumCulled = false;
  return (aspect: number, x: number, y: number, scale: number) => {
    size.set(aspect, scale);
    offset.set(-x * 0.013, -y * 0.009);
  };
}

export function dais(parent: T.Group, r: Resources, color: number) {
  const stone = new T.MeshStandardMaterial({
    color: 0x252533,
    metalness: 0.22,
    roughness: 0.52,
    bumpMap: r.noise,
    bumpScale: 0.13,
  });
  const light = new T.MeshBasicMaterial({ color });
  const shape = [
    [0.01, -4.5],
    [1.53, -3.65],
    [1.55, -3.48],
    [1.98, -3.33],
    [2, -3.1],
    [2.28, -2.88],
    [2.3, -2.64],
    [2.25, -2.56],
    [0, -2.56],
  ];
  mesh(
    parent,
    new T.LatheGeometry(
      shape.map(([x, y]) => new T.Vector2(x, y)),
      64,
    ),
    stone,
  );
  for (const [y, rad, w] of [
    [-3.48, 1.55, 0.04],
    [-3.11, 2, 0.024],
    [-2.81, 2.3, 0.024],
    [-2.64, 2.3, 0.044],
    [-2.55, 2.1, 0.012],
    [-2.55, 1.54, 0.01],
    [-2.55, 1.31, 0.016],
  ]) {
    const o = ring(parent, rad, w, w < 0.035 ? light : r.gold);
    o.rotation.x = Math.PI / 2;
    o.position.y = y;
  }
  const points = [];
  for (let j = 0; j < 96; j++) {
    const a = (j / 96) * tau,
      b = a + tau / 96;
    const pt = (p: number, h: number) =>
      new T.Vector3(Math.sin(p) * 2.303, h, Math.cos(p) * 2.303);
    points.push(
      pt(a, -2.67),
      pt(a + 0.026, -2.78),
      pt(a + 0.026, -2.78),
      pt(b, -2.67),
    );
  }
  parent.add(
    new T.LineSegments(
      new T.BufferGeometry().setFromPoints(points),
      new T.LineBasicMaterial({ color: 0xcb8e52 }),
    ),
  );
  const glow = place(parent, flare(r.glow, color, 3, 0.84), 0, -2.44, 0.64);
  glow.scale.x = 5;
  glow.scale.y = 0.8;
}

// Each doorway has an independent iris, rotating engraved dial and a gold keel.
export function doorway(parent: T.Group, r: Resources, side: number) {
  const group = place(parent, new T.Group());
  const rim = place(group, new T.Group());
  rim.scale.x = 0.64;
  const c = side > 0 ? 0xffbf69 : 0xd4baff;
  const inner = side > 0 ? 0xff9344 : 0xa574f5;
  const live = new T.MeshBasicMaterial({ color: c });
  const mat = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      t: r.time,
      smoke: { value: r.noise },
      ink: { value: new T.Color(inner) },
      direction: { value: side },
    },
    vertexShader: `varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `uniform sampler2D smoke;uniform float t,direction;uniform vec3 ink;varying vec2 v;
 void main(){
 vec2 p=(v-.5)*2.;float d=length(p);float f=direction*t*.65-d*5.;
 vec2 q=mat2(cos(f),sin(f),-sin(f),cos(f))*p;
 float n=texture2D(smoke,q*1.43+vec2(0.,t*.14)).r;
 float k=texture2D(smoke,q*.71+vec2(.2,t*-.05)).g;
 float e=abs(d-.79-.069*(n-.5));
 float light=exp(-e*64.)+exp(-e*13.)*.51;
 vec3 c=mix(vec3(.04,.06,.145),ink, .018+n*k*d*d*2.6);
 c+=ink*light*1.32+vec3(1.,.91,.79)*exp(-e*110.)+vec3(.92,.83,1.)*exp(-d*10.);
 c+=ink*.48*exp(-abs(d-.39+.15*n)*18.)*k;
 gl_FragColor=vec4(c,1.-smoothstep(.8,.99,d));
 }`,
  });
  mesh(rim, new T.PlaneGeometry(3.74, 3.74), mat);
  const rotor = place(rim, new T.Group());
  ring(rim, 1.61, 0.052, r.gold);
  ring(rim, 1.48, 0.014, live, 0.015);
  for (let j = 0; j < 4; j++) {
    const a = (j * tau) / 4;
    ring(rotor, 1.75, 0.026, r.gold, 0, 1.29).rotation.z = a;
    const gem = mesh(
      rotor,
      new T.OctahedronGeometry(0.13),
      live,
      1.75 * Math.cos(a),
      1.75 * Math.sin(a),
      0.01,
    );
    gem.scale.set(1.95, 0.52, 1);
    gem.rotation.z = a;
  }
  const ps = [];
  for (let i = 0; i < 108; i++) {
    const a = (tau * i) / 108,
      y = Math.cos(a),
      x = Math.sin(a),
      b = i % 6 ? 1.68 : 1.78;
    ps.push(
      new T.Vector3(x * 1.62, y * 1.62, 0.035),
      new T.Vector3(x * b, y * b, 0.035),
    );
  }
  rotor.add(
    new T.LineSegments(
      new T.BufferGeometry().setFromPoints(ps),
      new T.LineBasicMaterial({ color: c }),
    ),
  );
  for (const s of [-1, 1]) {
    const tip = mesh(
      group,
      new T.OctahedronGeometry(1),
      r.gold,
      0,
      1.86 * s,
      0.05,
    );
    tip.scale.set(0.116, 0.52, 0.13);
    filament(
      group,
      [
        [-0.34, 1.57 * s, 0.11],
        [0, 2.16 * s, 0.1],
        [0.34, 1.57 * s, 0.11],
      ],
      c,
    );
  }
  const halo = place(group, flare(r.glow, inner, 5.2, 0.45), 0, 0, -0.35);
  const hit = mesh(
    group,
    new T.SphereGeometry(1, 12, 10),
    new T.MeshBasicMaterial({ visible: false }),
  );
  hit.scale.set(1.2, 2.1, 0.48);
  return {
    group,
    hit,
    update(t: number, w: number, y: number, s: number, active: number) {
      rotor.rotation.z = side * t * 0.12;
      group.position.set(side * w, y, 6.44);
      group.scale.setScalar(s * (1 + active * 0.12));
      group.rotation.y = -side * 0.32;
      halo.material.opacity = 0.55 + active * 0.42 + 0.07 * Math.sin(t);
    },
  };
}
