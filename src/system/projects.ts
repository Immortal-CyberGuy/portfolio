import * as T from "three";
import { batch, box, group, mesh, painted, type Metals } from "./metal";
import type { View } from "./engine";
import { steps, clauses, specs, accents } from "./data";

type Pen = CanvasRenderingContext2D;
function label(
  c: Pen,
  s: string,
  x: number,
  y: number,
  size = 24,
  color = "#f3faff",
) {
  c.fillStyle = color;
  c.font = "600 " + size + 'px "Inter Variable", Arial, sans-serif';
  c.fillText(s, x, y);
}
function line(
  c: Pen,
  x: number,
  y: number,
  x2: number,
  y2: number,
  color: string,
  w = 2,
) {
  c.strokeStyle = color;
  c.lineWidth = w;
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(x2, y2);
  c.stroke();
}
function artwork(c: Pen, v: View, i: number) {
  const accent = accents[v.variant];
  if (i === 0) {
    c.fillStyle = "#0B1724";
    c.fillRect(0, 0, 640, 440);
    label(c, "STUDIO    /    08", 36, 54, 18);
    label(c, "06:40 UTC", 493, 54, 17);
    for (let j = 0; j < 13; j++)
      line(c, 32, 105 + j * 20, 605, 105 + j * 20, "#1a3040", 1);
  }
  if (i === 1) {
    for (let j = 0; j < 3; j++) {
      c.fillStyle = [accent, "#edf3ff", "#2b4959"][j];
      c.fillRect(36 + j * 39, 360, 31, 31);
    }
  }
  if (i === 2) {
    label(c, "Signal", 32, 220, v.size, accent);
    label(c, "Acoustic study", 36, 268, 23);
  }
  if (i === 3) {
    c.strokeStyle = accent;
    c.lineWidth = 3;
    c.strokeRect(415, 346, 182, 50);
    label(c, "PLAY     ↗", 452, 379, 21, accent);
  }
  if (i === 4) {
    for (let j = 0; j < 54; j++) {
      const amp =
        (0.45 + 0.55 * Math.cos(j * 0.315)) * Math.sin(j * 0.058) * 91 + 6;
      line(c, 302 + 5.5 * j, 210 - amp, 302 + 5.5 * j, 210 + amp, accent, 3);
    }
  }
  if (i === 5) {
    c.fillStyle = "#061016";
    c.fillRect(0, 0, 640, 440);
    label(c, "STYLE EXPORT    /    CSS", 38, 60, 20, accent);
    specs(accent, v.size)
      .split("\n")
      .forEach((s, j) => label(c, s, 42, 130 + 41 * j, 25));
  }
}
function documentPage(c: Pen, v: View, i: number) {
  const ink = "#1a2635",
    accent = "#00647d",
    term = clauses[v.variant % 2];
  c.fillStyle = i === 1 ? "#c2f6fc" : "#edf0eb";
  c.fillRect(0, 0, 640, 824);
  label(
    c,
    ["SAMPLE   /   01", "REVIEW   /   02", "FIELD   /   03"][i],
    50,
    71,
    21,
    accent,
  );
  label(
    c,
    [
      "Rental agreement",
      v.phase >= 2 ? "किराये का अनुबंध" : "Notice period",
      "Form preview",
    ][i],
    48,
    160,
    49,
    ink,
  );
  line(c, 48, 208, 585, 208, ink);
  if (i === 0) {
    for (let j = 0; j < 10; j++)
      line(c, 50, 267 + j * 39, j % 3 ? 566 : 399, 267 + j * 39, "#bac3ca", 11);
    c.fillStyle = "#a1dfeb";
    c.fillRect(38, 406, 566, 115);
    label(c, "Written notice is required", 49, 450, 30, ink);
    label(c, term + " in advance.", 49, 490, 30, ink);
  } else if (i === 1) {
    label(
      c,
      v.phase >= 2 ? "सूचना की अवधि" : "Written notice",
      48,
      328,
      32,
      ink,
    );
    label(
      c,
      v.phase >= 2 ? term.split(" ")[0] + " दिन" : term,
      45,
      465,
      88,
      accent,
    );
    label(c, "Source     § 04", 49, 626, 26, ink);
  } else {
    label(c, "Notice period", 50, 302, 25, ink);
    c.strokeStyle = accent;
    c.lineWidth = 3;
    c.strokeRect(50, 340, 532, 113);
    label(c, v.phase >= 3 ? term : "—", 76, 411, 45, accent);
    if (v.phase === 4) {
      label(c, "AdvoTalk     /     DRAFT", 50, 565, 23, accent);
      label(c, "Can we review this clause?", 50, 632, 29, ink);
    }
  }
  label(c, "ILLUSTRATIVE  •  LOCAL", 50, 765, 17, accent);
}
function dart(g: T.Group, m: Metals) {
  const white = new T.MeshStandardMaterial({
    color: 0xb0ccdf,
    metalness: 0.12,
    roughness: 0.55,
    side: T.DoubleSide,
  });
  const cyan = new T.MeshStandardMaterial({
    color: 0x53bbc8,
    metalness: 0.32,
    roughness: 0.6,
    side: T.DoubleSide,
  });
  const leaf = (points: number[][], mat: T.Material) => {
    const shape = new T.Shape(points.map(([x, y]) => new T.Vector2(x, y)));
    return mesh(g, new T.ShapeGeometry(shape), mat);
  };
  leaf(
    [
      [-1.85, -2.55],
      [1.85, -2.55],
      [1.85, 0.7],
      [0, 2.55],
      [-1.85, 0.7],
    ],
    white,
  );
  box(g, m.steel, 0, 0, 0.008, 0.012, 5.1, 0.016);
  return [-1, 1].map((sign) => {
    const wing = leaf(
      [
        [0, 0],
        [sign * 1.85, 0],
        [sign * 1.85, -1.85],
      ],
      cyan,
    );
    wing.position.set(0, 2.55, 0.024);
    return wing;
  });
}
export function projects(parent: T.Group, m: Metals) {
  const rigs = steps.map(() => group(parent));
  const wings = dart(rigs[2], m);
  const trays = rigs.slice(0, 2).map((g, index) =>
    Array.from({ length: index ? 3 : 6 }, () => {
      const tray = group(g),
        w = index ? 3.4 : 4.92,
        h = index ? 4.378 : 3.38;
      const frame = group(tray);
      for (const s of [-1, 1]) {
        box(frame, m.steel, 0, s * h * 0.5, -0.045, w + 0.096, 0.048, 0.093);
        box(frame, m.silver, s * w * 0.5, 0, -0.045, 0.048, h, 0.093);
        for (const k of [-1, 1])
          box(
            frame,
            m.cyan,
            s * (w * 0.5 - 0.17),
            k * h * 0.5,
            0.004,
            0.24,
            0.024,
            0.024,
          );
      }
      batch(frame);
      const map = painted(640, index ? 824 : 440, () => {});
      const face = mesh(
        tray,
        new T.PlaneGeometry(w, h),
        new T.MeshBasicMaterial({
          map,
          transparent: true,
          alphaTest: 0.04,
          toneMapped: false,
          side: T.DoubleSide,
        }),
      );
      return { tray, map, face };
    }),
  );
  let last = "";
  let separationProgress = 0;
  function update(v: View, t: number, dt: number, drag: number, tilt: number) {
    const id = v.choice,
      phase = v.phase,
      changed = [v.variant, id, phase, v.size].join();
    rigs.forEach((g, i) => (g.visible = i === id));
    const ease = v.reduce ? 1 : 1 - Math.exp(-dt * 6);
    const rig = rigs[id];
    rig.rotation.set(
      -0.13 + tilt,
      -0.27 + Math.sin(t * 0.3) * 0.082 + drag,
      0.057,
    );
    if (id === 2) {
      wings.forEach((wing, i) => {
        const angle = phase > i ? Math.PI - 0.065 : 0;
        wing.quaternion.slerp(
          new T.Quaternion().setFromAxisAngle(
            new T.Vector3(i ? 1 : -1, -1, 0).normalize(),
            i ? angle : -angle,
          ),
          ease,
        );
      });
      return [rig, ...wings];
    }
    const active = id ? (phase === 0 ? 0 : phase <= 2 ? 1 : 2) : phase;
    const list = trays[id];
    separationProgress = v.reduce
      ? +!!phase
      : Math.max(
          0,
          Math.min(1, separationProgress + (phase ? 1 : -1) * dt * 1.22),
        );
    list.forEach(({ tray, map, face }, i) => {
      if (changed !== last) {
        const c = (map.image as HTMLCanvasElement).getContext("2d")!;
        c.clearRect(0, 0, 640, 824);
        if (id) documentPage(c, v, i);
        else artwork(c, v, i);
        map.needsUpdate = true;
      }
      const separation = id ? 1.69 : 0.655;
      const distance = i - (id ? 1 : 2.5);
      const u = Math.min(
        1,
        Math.max(0, (separationProgress - i * 0.051) / 0.745),
      );
      const fan = u * u * (3 - 2 * u);
      const x = fan * distance * separation;
      const y =
        (!id && phase ? distance * 0.49 - 0.22 : 0) +
        (i === active && phase ? 0.26 : 0);
      const z = phase
        ? i === active
          ? 1.58
          : distance * 0.27
        : i * (id ? -0.076 : 0.019);
      tray.position.lerp(new T.Vector3(x, y, z), ease);
      tray.visible = !!id || i !== 5 || phase === 5;
      tray.rotation.y =
        fan * (0.2 + (id ? -distance * 0.16 : 0)) +
        Math.sin(u * Math.PI) * distance * 0.16;
      face.material.opacity = phase && i !== active ? (id ? 0.74 : 0.59) : 1;
      face.renderOrder = i === active && phase ? 10 : i;
    });
    last = changed;
    return list.map((x) => x.tray);
  }
  return { update };
}
