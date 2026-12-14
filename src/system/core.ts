import * as T from "three";
import {
  arc,
  batch,
  bolt,
  box,
  flare,
  group,
  mesh,
  painted,
  radial,
  tau,
  type Metals,
} from "./metal";
function lettering(
  g: T.Group,
  r: number,
  z: number,
  text: string,
  bright = false,
) {
  const w = 1024,
    mid = w / 2;
  const map = painted(w, w, (ctx) => {
    ctx.translate(mid, mid);
    ctx.fillStyle = bright ? "#e5f5ff" : "#04090f";
    ctx.font = "bold 21px monospace";
    ctx.textAlign = "center";
    for (let i = 0; i < 4; i++) {
      const line = i % 2 ? text : "IMMORTAL   /   SG–01";
      ctx.save();
      ctx.rotate(-line.length * 0.0205);
      for (const letter of line) {
        ctx.fillText(letter, 0, -451);
        ctx.rotate(0.041);
      }
      ctx.restore();
      for (let j = 0; j < 24; j++) {
        ctx.save();
        ctx.rotate(0.52 + j * 0.022);
        ctx.fillRect(-1, -472, j % 4 === 0 ? 4 : 2, j % 4 === 0 ? 25 : 13);
        ctx.restore();
      }
      ctx.rotate(Math.PI / 2);
    }
  });
  mesh(
    g,
    new T.PlaneGeometry(r * 2.2, r * 2.2),
    new T.MeshBasicMaterial({
      map,
      transparent: true,
      depthWrite: false,
      toneMapped: false,
    }),
    0,
    0,
    z,
  );
}
function optic(parent: T.Group) {
  const mat = new T.ShaderMaterial({
    uniforms: { time: { value: 0 } },
    vertexShader:
      "varying vec3 v,n;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;v=-p.xyz;gl_Position=projectionMatrix*p;}",
    fragmentShader:
      "varying vec3 v,n; uniform float time; void main(){vec3 p=normalize(n);float f=1.-max(0.,dot(p,normalize(v)));float t=time*.42;float w=0.;for(int i=1;i<=6;i++){float k=float(i);vec3 a=sin(p.yzx*4.1+t*.7)+cos(p.zxy*5.3-t);p+=.139*a;float d=sin(dot(p,vec3(5.,3.,2.))+2.1*k+t);w+=.010/(.02+abs(d));} vec3 col=mix(vec3(.002,.05,.14),vec3(.025,.79,1.),min(1.,w*1.9+f*.78));col+=vec3(.55,1.,1.)*(pow(f,2.)+smoothstep(.37,.96,w));gl_FragColor=vec4(col,1.);}",
  });
  mesh(parent, new T.SphereGeometry(0.485, 64, 40), mat, 0, 0, 0.45);
  return mat;
}
export function core(parent: T.Group, m: Metals, glow: T.Texture) {
  const main = group(parent);
  const radii = [1.42, 1.84, 2.04, 1.98, 1.73, 1.41];
  const layers = radii.map(() => group(main));
  const speeds = [0.045, -0.062, 0.028, -0.037, 0.071, -0.025];
  // Split shells around a heat exchanger and copper stator.
  for (let i = 0; i < 6; i++) {
    const g = layers[i],
      r = radii[i],
      n = i % 2 ? 12 : 8;
    const inner = i === 0 ? 0.12 : i === 5 ? 0.93 : 1.01;
    arc(g, m.black, inner, r - 0.115, 0, 0.285);
    arc(g, m.steel, r - 0.155, r - 0.092, -0.096, 0.09);
    arc(g, m.edge, r - 0.11, r - 0.083, -0.115, 0.023);
    arc(g, m.carbon, r - 0.28, r - 0.079, 0.121, 0.073);
    arc(g, m.silver, inner, inner + 0.056, 0.145, 0.071);
    arc(g, m.blue, inner + 0.074, inner + 0.088, 0.153, 0.025);
    radial(g, m.steel, 96, r - 0.061, -0.005, 0.075, 0.026, 0.136, 0, 0.26);
    radial(g, m.copper, 48, r - 0.2, 0.165, 0.125, 0.028, 0.04);
    for (let j = 0; j < n; j++) {
      const a = (j * tau) / n,
        span = tau / n;
      arc(
        g,
        m.carbon,
        r - 0.083,
        r + 0.014,
        0.04,
        0.215,
        a + 0.024,
        span * 0.75,
        0.016,
      );
      arc(
        g,
        i === 2 || i === 5 ? m.silver : m.steel,
        r - 0.26,
        r + 0.028,
        0.144,
        0.113,
        a + 0.035,
        span * 0.69,
        0.023,
      );
      arc(
        g,
        m.edge,
        r + 0.018,
        r + 0.042,
        0.122,
        0.023,
        a + 0.041,
        span * 0.63,
      );
      arc(
        g,
        m.black,
        r - 0.004,
        r + 0.022,
        0.032,
        0.038,
        a + 0.055,
        span * 0.54,
      );
      arc(
        g,
        j % 3 === 0 ? m.cyan : m.steel,
        r + 0.017,
        r + 0.026,
        0.032,
        0.018,
        a + 0.07,
        span * 0.19,
      );
      bolt(g, m, r - 0.06, a + 0.083, 0.202, 0.024);
      const t = a + span * 0.87;
      box(
        g,
        m.black,
        r * 0.96 * Math.cos(t),
        r * 0.96 * Math.sin(t),
        0.03,
        0.19,
        0.094,
        0.39,
      ).rotation.z = t;
      box(
        g,
        m.copper,
        r * 0.974 * Math.cos(t),
        r * 0.974 * Math.sin(t),
        0.199,
        0.134,
        0.05,
        0.042,
      ).rotation.z = t;
      for (let k = 0; k < 3; k++) {
        const alpha = t + k * 0.023;
        box(
          g,
          k === 0 ? m.cyan : m.edge,
          (r - 0.035) * Math.cos(alpha),
          (r - 0.035) * Math.sin(alpha),
          0.205,
          0.109,
          0.012,
          0.03,
        ).rotation.z = alpha;
      }
    }
    if (i === 1 || i === 3) {
      for (let k = 0; k < 4; k++)
        arc(g, m.copper, r + 0.02, r + 0.062, -0.133 + k * 0.047, 0.033);
      radial(g, m.black, 16, r + 0.025, -0.064, 0.15, 0.092, 0.238);
      radial(g, m.silver, 16, r + 0.1, -0.064, 0.032, 0.066, 0.228);
    }
    if (i === 2) {
      for (let j = 0; j < 6; j++) {
        const t = (j * tau) / 6 + 0.14;
        arc(g, m.steel, 1.89, 2.104, 0, 0.59, t, 0.56, 0.037);
        arc(g, m.carbon, 2.098, 2.114, 0, 0.32, t + 0.044, 0.47);
        arc(g, m.silver, 2.11, 2.14, 0, 0.269, t + 0.054, 0.45);
        for (let k = 0; k < 7; k++)
          arc(g, m.black, 2.136, 2.146, 0, 0.17, t + 0.11 + 0.029 * k, 0.015);
        arc(g, m.cyan, 2.139, 2.146, -0.084, 0.02, t + 0.35, 0.11);
      }
    }
    if (i === 4) {
      radial(g, m.steel, 80, 1.235, 0.147, 0.35, 0.052, 0.086, 0.02, 0.38);
      radial(g, m.edge, 40, 1.257, 0.195, 0.247, 0.017, 0.016, 0.02, 0.38);
      arc(g, m.cyan, 1.017, 1.052, 0.168, 0.051);
      for (let j = 0; j < 8; j++) {
        const a = (j * tau) / 8;
        arc(g, m.carbon, 1.392, 1.72, 0.224, 0.152, a, 0.397, 0.028);
        arc(g, m.silver, 1.472, 1.687, 0.301, 0.031, a + 0.023, 0.349);
        bolt(g, m, 1.57, a + 0.092, 0.319);
        bolt(g, m, 1.57, a + 0.298, 0.319);
      }
    }
    if (i === 5) {
      arc(g, m.black, 0.91, 1.365, 0.21, 0.18);
      arc(g, m.silver, 1.107, 1.36, 0.292, 0.104, 0, tau, 0.028);
      arc(g, m.edge, 1.355, 1.38, 0.26, 0.086);
      arc(g, m.carbon, 0.86, 1.092, 0.254, 0.18);
      arc(g, m.edge, 1.042, 1.055, 0.342, 0.017);
      arc(g, m.black, 0.89, 1.009, 0.34, 0.038);
      arc(g, m.steel, 0.873, 0.916, 0.36, 0.028);
      radial(g, m.steel, 100, 0.951, 0.368, 0.055, 0.026, 0.021);
      for (let j = 0; j < 8; j++)
        bolt(g, m, 1.317, 0.1 + (j * tau) / 8, 0.345, 0.023);
    }
    if (i <= 3) {
      const low = inner + 0.12,
        high = r - 0.272;
      for (let j = 0; j < 5; j++)
        arc(
          g,
          j === 2 ? m.blue : j % 2 ? m.black : m.steel,
          low + j * 0.023,
          low + j * 0.023 + 0.016,
          0.153,
          0.017,
        );
      if (high > low + 0.12) {
        radial(
          g,
          m.copper,
          72,
          (high + low + 0.12) / 2,
          0.151,
          high - low - 0.12,
          0.011,
          0.01,
          0,
          0.17,
        );
        for (let k = 0; k < 12; k++) {
          const t = (tau * k) / 12,
            at = (low + high + 0.12) / 2;
          arc(g, m.carbon, low + 0.115, high, 0.165, 0.034, t + 0.013, 0.326);
          arc(
            g,
            m.steel,
            low + 0.142,
            high - 0.03,
            0.181,
            0.013,
            t + 0.03,
            0.25,
          );
          arc(g, m.black, at - 0.064, at + 0.064, 0.19, 0.018, t + 0.05, 0.19);
          arc(
            g,
            k % 3 === 0 ? m.cyan : m.copper,
            at - 0.014,
            at + 0.014,
            0.201,
            0.008,
            t + 0.072,
            0.128,
          );
        }
      }
    }
    batch(g);
    if (i === 5) lettering(g, 1.23, 0.347, "INTELLIGENCE    CORE");
  }
  const heart = group(layers[3], 0, 0, 0.111);
  arc(heart, m.black, 0.05, 0.985, 0.16, 0.35);
  arc(heart, m.steel, 0.57, 0.931, 0.347, 0.047);
  arc(heart, m.cyan, 0.526, 0.558, 0.418, 0.032);
  arc(heart, m.cyan, 0.794, 0.819, 0.393, 0.11);
  radial(heart, m.black, 64, 0.706, 0.399, 0.24, 0.051, 0.06, 0, 0.27);
  radial(heart, m.cyan, 32, 0.665, 0.435, 0.127, 0.011, 0.01, 0, 0.27);
  const barrel = group(layers[5]);
  radial(barrel, m.steel, 72, 0.87, -0.075, 0.06, 0.037, 0.691);
  radial(barrel, m.cyan, 24, 0.854, -0.145, 0.051, 0.019, 0.26);
  arc(barrel, m.cyan, 0.835, 0.865, 0.065, 0.026);
  for (let j = 0; j < 6; j++) {
    const a = (j * tau) / 6;
    arc(barrel, m.edge, 0.828, 0.899, -0.04, 0.61, a, 0.096);
    arc(barrel, m.black, 0.825, 0.84, -0.04, 0.57, a + 0.01, 0.076);
    arc(barrel, m.cyan, 0.818, 0.835, 0.036, 0.371, a + 0.024, 0.046);
  }
  batch(barrel);
  batch(heart);
  const plasma = optic(heart);
  const coreLight = new T.PointLight(0x00cfff, 5, 2.9, 1.7);
  heart.add(coreLight);
  coreLight.position.z = 1.18;
  const halo = flare(heart, glow, 3.35, 0x00cfff, 0, 0, 1.15, 0.44);
  const field = group(heart, 0, 0, 0.45);
  for (let i = 0; i < 9; i++) {
    const m1 = mesh(
      field,
      new T.TorusGeometry(0.495 + i * 0.009, 0.003, 4, 96),
      i % 3 ? m.cyan : m.blue,
    );
    m1.rotation.set(0.8 * Math.sin(i * 7), 0.99 * Math.cos(i * 2.9), i);
  }
  batch(field);
  const ray = flare(heart, glow, 1, 0x53efff, 0, 0, 1.17, 0.5);
  ray.scale.set(4.1, 0.047, 1);
  const spin = group(layers[4]);
  for (let i = 0; i < 3; i++) {
    arc(spin, m.cyan, 1.745, 1.755, 0.1, 0.04, (i * tau) / 3, 0.39);
    arc(spin, m.edge, 1.74, 1.77, 0.1, 0.027, (i * tau) / 3 + 0.416, 0.172);
  }
  batch(spin);
  function update(
    time: number,
    e: number,
    x: number,
    y: number,
    drag: number,
    entrance: number,
    hover: number,
  ) {
    main.rotation.set(
      -0.27 - 1.01 * e + y * 0.15,
      0.56 - 0.42 * e + x * 0.24 + drag,
      0.17 + 0.04 * e,
    );
    for (let i = 0; i < 6; i++) {
      const offset = i - 2.5;
      const delay = 0.085 * (2.5 - Math.abs(offset));
      const progress = Math.max(0, Math.min(1, (e - delay) / (1 - delay)));
      const release = progress * progress * (3 - 2 * progress);
      const lock = Math.sin(progress * Math.PI);
      layers[i].position.z =
        offset * (0.414 + 1.03 * release + (1 - entrance) * 0.51);
      layers[i].position.x = lock * (i % 2 ? 1 : -1) * 0.17;
      layers[i].scale.setScalar(
        1 + (hover === i ? 0.03 : 0) * e + 0.025 * lock,
      );
      layers[i].rotation.z =
        speeds[i] * time +
        i * 0.51 +
        (release + 0.36 * lock + 1.4 * (1 - entrance)) * (i % 2 ? 0.62 : -0.74);
    }
    spin.rotation.z = time * 0.56;
    field.rotation.set(0.27 * time, 0.52 * time, 0.13 * time);
    plasma.uniforms.time.value = time;
    const surge = Math.sin(Math.PI * e) + Math.sin(Math.PI * entrance);
    halo.material.opacity = 0.39 + Math.cos(time * 1.67) * 0.048 + 0.22 * surge;
    coreLight.intensity = 5 + 2 * surge;
    ray.scale.x = 4.1 + 2.1 * surge;
  }
  return { layers, update };
}
