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
import type { View } from "./engine";

type Ink = CanvasRenderingContext2D;
const inscriptions = [
  ["ADOBE EXPRESS", "DEVSNAP", "CATEGORY WINNER", "2026"],
  ["IIT DELHI", "LEGALSETU", "FIRST PLACE", "2025"],
  ["DELHI IDEATHON", "RAAHI", "SECOND RUNNER-UP", "2025"],
  ["CODECLASH", "LEGALSETU", "SPECIAL JURY AWARD", "2025"],
  ["ALGOVERSE", "TOP FIVE", "FIFTH PLACE", "2025"],
  ["ALGORITHMS", "1,200+", "PROBLEMS SOLVED", "DSA"],
];
function curved(c: Ink, txt: string, r: number, step: number, bottom = false) {
  for (let i = 0; i < txt.length; i++) {
    c.save();
    c.rotate((i - (txt.length - 1) / 2) * (bottom ? -step : step));
    c.fillText(txt[i], 0, (bottom ? 1 : -1) * r);
    c.restore();
  }
}
function gild(c: Ink) {
  const g = c.createLinearGradient(-245, -282, 167, 360);
  for (const [p, v] of [
    [0, "#b27b33"],
    [0.19, "#fff6cc"],
    [0.35, "#e0a550"],
    [0.48, "#fff1b6"],
    [0.6, "#bc7934"],
    [0.82, "#ffe2a1"],
    [1, "#e1a251"],
  ] as const)
    g.addColorStop(p, v);
  return g;
}
function emblem(c: Ink, id: number) {
  const metal = gild(c);
  function relief(path: Path2D) {
    c.save();
    c.translate(0, 8);
    c.fillStyle = "#70401d";
    c.fill(path);
    c.restore();
    c.fillStyle = metal;
    c.fill(path);
    c.lineWidth = 2;
    c.strokeStyle = "#fff8db";
    c.stroke(path);
  }
  if (id === 0) {
    for (let i = 2; i >= 0; i--) {
      const y = -112 + i * 78;
      relief(
        new Path2D(
          i
            ? "M-183 " + y + " l46 -23 137 69 137 -69 46 23 -183 96 Z"
            : "M0 -209 L183 -112 0 -18 -183 -112 Z",
        ),
      );
    }
  } else if (id === 1) {
    for (let j = -5; j <= 5; j++) {
      const h = [45, 93, 164, 116, 205, 287, 161, 223, 133, 88, 44][j + 5];
      const p = new Path2D();
      p.roundRect(j * 34 - 10, -56 - h / 2, 20, h, 10);
      relief(p);
    }
  } else if (id === 2) {
    relief(
      new Path2D("M-187 -160 H60 V-4 H-187 Z M79 -124 H140 L199 -53 V-4 H79 Z"),
    );
    for (const x of [-113, 134]) {
      const p = new Path2D();
      p.arc(x, 28, 37, 0, tau);
      relief(p);
    }
    c.lineWidth = 11;
    c.strokeStyle = "#211e1a";
    c.stroke(new Path2D("M-146 -84 H15 M-26 -118 L12 -84 -26 -50"));
  } else if (id === 3) {
    relief(
      new Path2D(
        "M-94 -152 L-202 -52 -94 45 -68 16 -148 -52 -68 -121 Z M94 -152 L202 -52 94 45 68 16 148 -52 68 -121 Z M23 -191 L63 -191 -24 78 -64 78 Z",
      ),
    );
  } else if (id === 4) {
    const star = new Path2D();
    for (let j = 0; j < 10; j++) {
      const a = (j * tau) / 10,
        r = j % 2 ? 76 : 175;
      star.lineTo(Math.sin(a) * r, -Math.cos(a) * r - 55);
    }
    star.closePath();
    relief(star);
  } else {
    c.font = "bold 165px Arial";
    c.fillStyle = metal;
    c.fillText("1,200+", 0, -31, 498);
  }
}
// Original medallions, with event and placement typeset around the rim.
function face(id: number) {
  return painted(1024, 1024, (c) => {
    c.translate(512, 512);
    const [event, title, result, year] = inscriptions[id];
    const bg = c.createRadialGradient(-105, -213, 10, 0, 0, 592);
    bg.addColorStop(
      0,
      ["#304763", "#433955", "#234e4a", "#223f5f", "#503547", "#3c454f"][id],
    );
    bg.addColorStop(0.6, "#0d1722");
    bg.addColorStop(1, "#03080e");
    c.fillStyle = bg;
    c.fillRect(-512, -512, 1024, 1024);
    c.textAlign = "center";
    c.textBaseline = "middle";
    for (let i = 0; i < 360; i++) {
      c.rotate(tau / 360);
      c.fillStyle = i % 5 ? "#ffe8b013" : "#ffd88329";
      c.fillRect(0, 7, 0.78, 353);
    }
    c.strokeStyle = gild(c);
    for (const r of [361, 370, 487, 496]) {
      c.beginPath();
      c.arc(0, 0, r, 0, tau);
      c.lineWidth = r % 2 ? 2 : 5;
      c.stroke();
    }
    for (let i = 0; i < 120; i++) {
      c.rotate(tau / 120);
      c.fillStyle = i % 5 ? "#eab253" : "#fff1b6";
      c.fillRect(-1, 470, 2, i % 5 ? 5 : 12);
    }
    c.fillStyle = "#ffe0a1";
    c.font = "bold 53px Arial";
    curved(c, event, 423, 0.112);
    c.font = "bold 46px Arial";
    curved(c, result, 422, 0.094, true);
    for (const side of [-1, 1]) {
      c.save();
      c.scale(side, 1);
      for (let j = -1; j <= 1; j++) {
        c.fillStyle = j ? "#c49850" : "#fff1cb";
        c.beginPath();
        c.arc(421, j * 55, j ? 6 : 12, 0, tau);
        c.fill();
      }
      for (let i = 0; i < 12; i++) {
        c.save();
        c.rotate(-0.87 + i * 0.133);
        for (const sign of [-1, 1]) {
          c.beginPath();
          c.fillStyle = gild(c);
          c.ellipse(303 + sign * 16, 0, 8, 28, sign * 0.69, 0, tau);
          c.fill();
        }
        c.restore();
      }
      c.restore();
    }
    c.shadowColor = "#000";
    c.shadowBlur = 16;
    c.shadowOffsetY = 6;
    c.save();
    if (id === 0) {
      c.translate(0, -23);
      c.scale(0.89, 0.89);
    }
    emblem(c, id);
    c.restore();
    c.shadowBlur = 0;
    c.shadowOffsetY = 0;
    c.font = "bold 65px Arial";
    c.fillStyle = "#fff1ce";
    c.fillText(id === 5 ? "DSA" : title, 0, 152, 432);
    c.font = "bold 40px monospace";
    c.fillStyle = "#e4bc72";
    c.fillText(id === 5 ? "PRACTICE" : year, 0, 221);
    if (id !== 5) {
      c.fillRect(-125, 220, 48, 3);
      c.fillRect(77, 220, 48, 3);
    }
  });
}
function dialMap() {
  return painted(1024, 1024, (c) => {
    c.translate(512, 512);
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillStyle = "#0a141e";
    c.fillRect(-512, -512, 1024, 1024);
    for (let i = 0; i < 6; i++) {
      c.font = "bold 33px monospace";
      c.fillStyle = "#f8dfab";
      c.fillText("0" + (i + 1), 0, -477);
      c.save();
      for (let j = 0; j < 24; j++) {
        if (j >= 2 && j <= 22) {
          c.fillStyle = j % 4 ? "#87939c" : "#ffe5ae";
          c.fillRect(-1.6, -493, 3.2, j % 4 ? 11 : 26);
        }
        c.rotate(tau / 144);
      }
      c.restore();
      c.rotate(tau / 6);
    }
  });
}
// A single deformable strip mesh keeps the twelve curved shutter leaves
// inside the housing. The radial extent and lead angle share one aperture.
function iris(parent: T.Group) {
  const segments = 22,
    n = 12;
  const geo = new T.BufferGeometry();
  const pos = new T.BufferAttribute(
    new Float32Array(n * (segments + 1) * 6),
    3,
  );
  const uv: number[] = [],
    faces: number[] = [];
  for (let i = 0; i < n; i++)
    for (let j = 0; j <= segments; j++) {
      const k = uv.length / 2;
      uv.push(0, j / segments, 1, j / segments);
      if (j < segments) faces.push(k, k + 2, k + 1, k + 1, k + 2, k + 3);
    }
  geo.setIndex(faces);
  geo.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  geo.setAttribute("position", pos);
  const map = painted(256, 512, (c) => {
    const g = c.createLinearGradient(0, 0, 256, 0);
    g.addColorStop(0, "#43586e");
    g.addColorStop(0.055, "#243143");
    g.addColorStop(0.78, "#0d1623");
    g.addColorStop(1, "#060b12");
    c.fillStyle = g;
    c.fillRect(0, 0, 256, 512);
    c.fillStyle = "#b3bbc3";
    c.fillRect(3, 0, 2, 512);
    c.fillStyle = "#ba8c51";
    c.fillRect(17, 36, 4, 262);
    c.fillStyle = "#e8c98d";
    c.fillRect(17, 96, 6, 58);
    for (let j = 0; j < 52; j++) {
      c.fillStyle = "#d5deea0b";
      c.fillRect(j * 5, 0, 2, 512);
    }
  });
  const blades = mesh(
    parent,
    geo,
    new T.MeshBasicMaterial({ map, toneMapped: false, side: T.DoubleSide }),
  );
  blades.frustumCulled = false;
  let last = -1;
  return (open: number) => {
    if (last === open) return;
    last = open;
    blades.visible = open < 0.9999;
    if (!blades.visible) return;
    let k = 0;
    for (let i = 0; i < n; i++)
      for (let j = 0; j <= segments; j++) {
        const f = j / segments,
          r = 0.001 + 2.24 * (open + (1 - open) * f);
        const a = (i * tau) / n + (0.72 * r) / 2.24 - 0.9 * open;
        for (const side of [0, 1]) {
          const theta = a + side * (tau / n + 0.001);
          pos.setXYZ(k++, r * Math.cos(theta), r * Math.sin(theta), 0.318);
        }
      }
    pos.needsUpdate = true;
  };
}
function indexRing(g: T.Group, m: Metals) {
  const dial = group(g);
  arc(dial, m.steel, 2.198, 2.74, 0.19, 0.39, 0, tau, 0.046);
  arc(dial, m.gold, 2.185, 2.251, 0.37, 0.11);
  arc(dial, m.edge, 2.68, 2.734, 0.38, 0.084);
  batch(dial);
  mesh(
    dial,
    new T.RingGeometry(2.284, 2.66, 156),
    new T.MeshBasicMaterial({ map: dialMap(), toneMapped: false }),
    0,
    0,
    0.402,
  );
  return dial;
}
export function vault(root: T.Group, m: Metals, glow: T.Texture) {
  const safe = group(root),
    casework = group(safe);
  arc(casework, m.black, 0.001, 3.04, -0.41, 0.74, 0, tau, 0.068);
  arc(casework, m.silver, 2.69, 3.09, -0.052, 0.42, 0, tau, 0.064);
  arc(casework, m.black, 2.736, 3.044, 0.173, 0.192);
  arc(casework, m.edge, 3.01, 3.064, 0.227, 0.064);
  arc(casework, m.gold, 2.67, 2.739, 0.274, 0.126);
  radial(casework, m.gold, 132, 2.89, 0.255, 0.192, 0.037, 0.05);
  radial(casework, m.steel, 156, 3.076, -0.265, 0.089, 0.069, 0.29);
  for (let i = 0; i < 6; i++) {
    const a = (i * tau) / 6;
    arc(casework, m.steel, 2.77, 3.13, 0.284, 0.14, a - 0.284, 0.568, 0.026);
    arc(casework, m.carbon, 2.849, 3.065, 0.366, 0.049, a - 0.183, 0.366);
    for (let j = -3; j <= 3; j++) {
      const b = a + j * 0.039;
      box(
        casework,
        m.silver,
        2.953 * Math.cos(b),
        2.953 * Math.sin(b),
        0.403,
        0.115,
        0.023,
        0.044,
      ).rotation.z = b;
    }
    for (const s of [-1, 1])
      bolt(casework, m, 2.94, a + s * 0.229, 0.36, 0.054);
  }
  arc(casework, m.carbon, 1.74, 2.237, -0.01, 0.18);
  arc(casework, m.copper, 1.937, 2.12, 0.084, 0.111);
  radial(casework, m.gold, 108, 2.036, 0.135, 0.114, 0.012, 0.042);
  arc(casework, m.edge, 2.142, 2.178, 0.145, 0.09);
  batch(casework);
  const dial = indexRing(safe, m);
  // Raycast just above the numbered bezel so each engraved index is selectable.
  const hit = new T.MeshBasicMaterial({ visible: false, side: T.DoubleSide });
  const sectors = inscriptions.map((_, i) =>
    mesh(
      dial,
      new T.RingGeometry(
        2.2,
        2.75,
        18,
        1,
        tau / 4 - ((i + 0.5) * tau) / 6,
        tau / 6,
      ),
      hit,
      0,
      0,
      0.43,
    ),
  );
  const index = new T.Shape([
    new T.Vector2(-0.155, 3.128),
    new T.Vector2(0.155, 3.128),
    new T.Vector2(0, 2.714),
  ]);
  mesh(
    safe,
    new T.ExtrudeGeometry(index, { depth: 0.058, bevelEnabled: false }),
    new T.MeshBasicMaterial({ color: 0xffdc91, toneMapped: false }),
    0,
    0,
    0.452,
  );
  const light = flare(safe, glow, 1.16, 0xff9f35, 0, 2.92, 0.55, 0.4);
  const open = iris(safe);
  const coin = group(safe);
  const medallion = group(coin);
  arc(medallion, m.copper, 0.001, 1.94, 0, 0.29, 0, tau, 0.05);
  radial(medallion, m.gold, 144, 1.942, 0.015, 0.031, 0.036, 0.213);
  arc(medallion, m.gold, 1.748, 1.949, 0.17, 0.17, 0, tau, 0.038);
  arc(medallion, m.ink, 1.838, 1.864, 0.248, 0.032);
  arc(medallion, m.edge, 1.74, 1.771, 0.239, 0.04);
  batch(medallion);
  const faces = inscriptions.map((_, i) =>
    mesh(
      coin,
      new T.CircleGeometry(1.762, 128),
      new T.MeshBasicMaterial({ map: face(i), toneMapped: false }),
      0,
      0,
      0.226,
    ),
  );
  const amber = flare(coin, glow, 5.5, 0xef9625, 0, 0, -0.16, 0.32);
  const smooth = (x: number, a: number, b: number) =>
    T.MathUtils.smoothstep(x, a, b);
  let shown = 0,
    travel = 0,
    angle = 0,
    goal = 0,
    rotation = 0.31,
    first = true;
  function update(
    v: View,
    t: number,
    dt: number,
    drag: number,
    arrival: number,
    x: number,
    y: number,
  ) {
    if (arrival === 0) first = true;
    if (first) {
      shown = v.choice;
      travel = 0;
      goal = (shown * tau) / 6;
      angle = goal + 0.34;
      first = false;
    }
    // Stop at the closed position before swapping the die. Reversing mid-stroke
    // or clicking several awards fast always resolves to the last selection.
    if (v.reduce) {
      travel = +!!v.phase;
      shown = v.choice;
      angle = goal = (shown * tau) / 6;
    } else {
      if (shown !== v.choice) travel = Math.max(0, travel - dt / 0.58);
      else if (v.phase && arrival > 0.44)
        travel = Math.min(1, travel + dt / 1.12);
      else travel = Math.max(0, travel - dt / 0.96);
      if (travel === 0 && shown !== v.choice) {
        shown = v.choice;
        const diff = (shown * tau) / 6 - goal;
        goal += Math.atan2(Math.sin(diff), Math.cos(diff));
      }
      angle += (goal - angle) * (1 - Math.exp(-dt * 8));
    }
    const slide = smooth(travel, 0.035, 0.71),
      lift = smooth(travel, 0.57, 1);
    dial.rotation.z = angle + 0.092 * Math.sin(travel * Math.PI);
    light.material.opacity = 0.39 + 0.42 * Math.sin(travel * Math.PI);
    open(slide);
    coin.visible = travel > 0.038;
    coin.position.z = -0.035 + 1.03 * lift;
    coin.rotation.set(0.02 * lift, -0.06 * lift, -0.28 * (1 - lift));
    amber.material.opacity = 0.27 + 0.24 * Math.sin(travel * Math.PI);
    faces.forEach((f, i) => (f.visible = shown === i));
    const turn =
      0.17 +
      T.MathUtils.clamp(drag, -0.72, 0.6) +
      (v.reduce ? 0 : x * 0.11 + 0.063 * Math.sin(t * 0.6));
    rotation += (turn - rotation) * (v.reduce ? 1 : 1 - Math.exp(-dt * 7));
    safe.rotation.set(-0.115 + (v.reduce ? 0 : y * 0.09), rotation, 0);
    return [...sectors, safe];
  }
  return { update };
}
