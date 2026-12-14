import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

type Paint = CanvasRenderingContext2D;
const square = (
  ctx: Paint,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) => {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
};
function texture(draw: (c: Paint) => void, size = 1024) {
  const image = document.createElement("canvas");
  image.width = image.height = size;
  draw(image.getContext("2d")!);
  const map = new T.CanvasTexture(image);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}
function face(id: number, level: number) {
  return texture((c) => {
    const top = level === 0,
      mid = level === 1;
    const g = c.createLinearGradient(100, 100, 800, 1000);
    const colors = top
      ? ["#ffffff", "#eeeFEB", "#d1d2cf"]
      : mid
        ? ["#ffac51", "#ff6017", "#ff4305"]
        : ["#363739", "#171719", "#515256"];
    colors.forEach((v, i) => g.addColorStop(i * 0.5, v));
    c.fillStyle = g;
    c.fillRect(0, 0, 1024, 1024);
    // Silkscreen, engraved scale and a faint brushed grain.
    for (let j = 0; j < 1024; j++) {
      c.fillStyle = "rgba(38,20,5," + 0.012 * (1 + Math.sin(j * 473.81)) + ")";
      c.fillRect(0, j, 1024, 1);
    }
    c.strokeStyle = top ? "#b7b7b2" : "rgba(255,245,216,.52)";
    c.lineWidth = 2;
    c.beginPath();
    c.roundRect(51, 51, 922, 922, 42);
    c.stroke();
    c.fillStyle = top ? "#343638" : "#ffdfb1";
    for (let j = 0; j <= 70; j++)
      c.fillRect(162 + 10 * j, 74, 2, j % 5 ? 9 : 22);
    for (let j = 0; j <= 35; j++)
      c.fillRect(76, 174 + j * 19, j % 5 ? 8 : 20, 2);
    if (top) {
      c.fillStyle = "#191a1c";
      c.font = "bold 59px Arial";
      c.fillText(["DevSnap", "LegalSetu", "GydeXP"][id], 132, 902);
      c.font = "bold 28px monospace";
      c.fillText("SG  /  0" + (id + 1), 705, 900);
      for (let i = 0; i < 40; i++)
        c.fillRect(709 + i * 4, 818, 1 + (i % 3), 40);
      c.fillStyle = "#ff4c0a";
      square(c, 137, 140, 32, 32, 2);
      c.fillStyle = "#424348";
      c.font = "bold 22px monospace";
      c.fillText(["DESIGN SYSTEMS", "DOCUMENTS", "OPERATIONS"][id], 188, 165);
    } else {
      for (let r = 0; r < 4; r++) {
        c.save();
        c.translate(512, 512);
        c.rotate((Math.PI * r) / 2);
        for (let n = 0; n < 19; n++) {
          const x = n * 27 - 248;
          c.beginPath();
          c.moveTo(x, 160);
          c.lineTo(x, 290 + (n % 5) * 20);
          c.lineTo(x + 32, 335 + (n % 5) * 20);
          c.lineTo(x + 32, 408);
          c.stroke();
          c.fillRect(x + 27, 406, 10, 10);
        }
        c.restore();
      }
      const shade = c.createRadialGradient(540, 470, 160, 512, 512, 564);
      shade.addColorStop(0, mid ? "#9d2300" : "#050505");
      shade.addColorStop(1, "rgba(60,9,0,0)");
      c.fillStyle = shade;
      c.fillRect(0, 0, 1024, 1024);
    }
  });
}
export function mountScene(
  canvas: HTMLCanvasElement,
  index: number,
  select: (i: number) => void,
  fail: () => void,
  highlight?: (i: number) => void,
) {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: "low-power",
  });
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-3, 3, 3, -3, 0.1, 50);
  camera.position.set(5, 5.25, 7.3);
  camera.lookAt(0, 0, 0);
  const rig = new T.Group();
  scene.add(rig);
  const hemi = new T.HemisphereLight(0xfffcf6, 0xeee6e1, 1.55);
  scene.add(hemi);
  function light(
    x: number,
    y: number,
    z: number,
    power: number,
    color: number,
  ) {
    const l = new T.DirectionalLight(color, power);
    l.position.set(x, y, z);
    scene.add(l);
  }
  light(-4, 7, 4, 1.94, 0xfffbef);
  light(3, 3, -5, 2.18, 0xe6efff);
  light(5, 1, 1, 0.68, 0xffe6ce);
  const mat = (color: number, metalness = 0.35, roughness = 0.38) =>
    new T.MeshStandardMaterial({ color, metalness, roughness });
  const silver = mat(0xbcbec1, 0.64),
    ivory = mat(0xe0e0df, 0.38),
    black = mat(0x222225, 0.32),
    rubber = mat(0x101113, 0.1),
    brass = mat(0xe3b085, 0.66),
    orange = mat(0xff4c00, 0.1);
  orange.emissive.set(0xf43a00);
  orange.emissiveIntensity = 0.32;
  const led = new T.MeshBasicMaterial({ color: 0xff661e });
  const layers = [0, 1, 2].map((i) => {
    const group = new T.Group();
    group.userData.layer = i;
    rig.add(group);
    return group;
  });
  function put(
    parent: T.Object3D,
    geo: T.BufferGeometry,
    material: T.Material | T.Material[],
    x: number,
    y: number,
    z: number,
  ) {
    const mesh = new T.Mesh(geo, material);
    mesh.position.set(x, y, z);
    parent.add(mesh);
    return mesh;
  }
  function box(
    parent: T.Object3D,
    w: number,
    h: number,
    d: number,
    material: T.Material,
    x: number,
    y: number,
    z: number,
    r = 0.015,
  ) {
    return put(
      parent,
      r ? new RoundedBoxGeometry(w, h, d, 2, r) : new T.BoxGeometry(w, h, d),
      material,
      x,
      y,
      z,
    );
  }
  // A bevel around a rounded rectangle keeps the corner radius independent of thickness.
  function plate(
    parent: T.Group,
    w: number,
    h: number,
    y: number,
    m: T.Material,
    level?: number,
  ) {
    const s = new T.Shape(),
      a = w / 2 - 0.024,
      r = 0.21;
    s.moveTo(-a + r, -a);
    s.lineTo(a - r, -a);
    s.quadraticCurveTo(a, -a, a, -a + r);
    s.lineTo(a, a - r);
    s.quadraticCurveTo(a, a, a - r, a);
    s.lineTo(-a + r, a);
    s.quadraticCurveTo(-a, a, -a, a - r);
    s.lineTo(-a, -a + r);
    s.quadraticCurveTo(-a, -a, -a + r, -a);
    const geo = new T.ExtrudeGeometry(s, {
      depth: h - 0.04,
      bevelSegments: 4,
      bevelThickness: 0.02,
      bevelSize: 0.023,
      curveSegments: 8,
    });
    const uv = geo.attributes.uv;
    for (let k = 0; k < uv.count; k++)
      uv.setXY(k, uv.getX(k) / w + 0.5, uv.getY(k) / w + 0.5);
    const materials =
      level == null
        ? m
        : [new T.MeshBasicMaterial({ map: face(index, level) }), m];
    const part = put(parent, geo, materials, 0, y - h / 2 + 0.02, 0);
    part.rotation.x = -Math.PI / 2;
    return part;
  }
  const [top, core, base] = layers;
  const lid = plate(top, 3.26, 0.17, 0, ivory, 0);
  const print = (lid.material as T.MeshBasicMaterial[])[0];
  const prints = new Map<number, T.Texture>([[index, print.map!]]);
  plate(top, 3.22, 0.06, -0.102, silver);
  plate(top, 3.06, 0.07, -0.165, black);
  plate(core, 3.23, 0.24, 0, orange, 1);
  plate(core, 3.18, 0.07, -0.146, led);
  plate(core, 3.1, 0.052, -0.196, orange);
  plate(base, 3.31, 0.31, 0, black, 2);
  plate(base, 3.25, 0.06, -0.174, silver);
  plate(base, 3.14, 0.12, -0.26, rubber);
  // Fasteners, sockets and connector pins.
  for (const x of [-1.33, 1.33])
    for (const z of [-1.33, 1.33]) {
      for (const [i, group] of layers.entries()) {
        const y = [0.087, 0.124, 0.16][i];
        put(
          group,
          new T.CylinderGeometry(0.077, 0.078, 0.012, 20),
          i === 1 ? brass : black,
          x,
          y,
          z,
        );
        put(
          group,
          new T.CylinderGeometry(0.063, 0.064, 0.015, 20),
          silver,
          x,
          y + 0.007,
          z,
        );
        box(group, 0.076, 0.004, 0.013, rubber, x, y + 0.016, z, 0).rotation.y =
          0.7;
      }
      const wire = new T.Line(
        new T.BufferGeometry().setFromPoints([
          new T.Vector3(x, -1.15, z),
          new T.Vector3(x, 1.53, z),
        ]),
        new T.LineDashedMaterial({
          color: 0x5f534c,
          transparent: true,
          opacity: 0.55,
          dashSize: 0.045,
          gapSize: 0.04,
        }),
      );
      wire.computeLineDistances();
      rig.add(wire);
      put(
        base,
        new T.CylinderGeometry(0.034, 0.038, 0.3, 14),
        silver,
        x,
        0.32,
        z,
      );
    }
  // Batch the connector banks into one draw per material.
  function bank(
    parent: T.Group,
    shape: T.BufferGeometry,
    material: T.Material,
    position: (n: number) => [number, number, number],
  ) {
    const row = new T.InstancedMesh(shape, material, 19);
    for (let n = 0; n < 19; n++)
      row.setMatrixAt(n, new T.Matrix4().makeTranslation(...position(n)));
    parent.add(row);
  }
  bank(
    base,
    new RoundedBoxGeometry(0.031, 0.144, 0.017, 2, 0.006),
    rubber,
    (n) => [-1.15 + n * 0.063, 0, 1.659],
  );
  bank(
    base,
    new RoundedBoxGeometry(0.015, 0.12, 0.047, 2, 0.004),
    brass,
    (n) => [1.66, -0.013, -1.13 + n * 0.071],
  );
  bank(core, new T.BoxGeometry(0.015, 0.12, 0.024), led, (n) => [
    1.62,
    0.008,
    -1.13 + n * 0.071,
  ]);
  box(base, 0.67, 0.094, 0.017, rubber, 0.8, 0, 1.66);
  for (let k = 0; k < 4; k++)
    box(base, 0.097, 0.045, 0.02, led, 0.575 + 0.148 * k, 0, 1.672);
  box(top, 0.53, 0.048, 0.016, rubber, 1.054, -0.015, 1.631);
  box(top, 0.22, 0.031, 0.018, led, 0.93, -0.015, 1.635);
  // Project-specific raised marks.
  function createLogo(index: number) {
    const logo = new T.Group();
    top.add(logo);
    logo.position.y = 0.095;
    if (index === 0) {
      for (let n = 0; n < 3; n++) {
        const shape = new T.Shape();
        shape.moveTo(-0.76, 0);
        shape.lineTo(0, 0.43);
        shape.lineTo(0.76, 0);
        shape.lineTo(0, -0.43);
        shape.closePath();
        const geo = new T.ExtrudeGeometry(shape, {
          depth: 0.045,
          bevelSegments: 3,
          bevelThickness: 0.014,
          bevelSize: 0.016,
        });
        const mesh = put(
          logo,
          geo,
          n === 0 ? orange : black,
          0,
          0.02 + n * 0.06,
          0.335 - n * 0.335,
        );
        mesh.rotation.x = -Math.PI / 2;
      }
    } else if (index === 1) {
      box(logo, 1.1, 0.06, 1.33, orange, -0.08, 0.04, 0.055, 0.045);
      box(logo, 1.05, 0.06, 1.32, black, 0.06, 0.11, -0.06, 0.04);
      for (let j = 0; j < 4; j++)
        box(
          logo,
          j === 3 ? 0.4 : 0.69,
          0.02,
          0.075,
          ivory,
          j === 3 ? -0.09 : 0.06,
          0.15,
          j * 0.205 - 0.42,
        );
    } else {
      for (let j = -3; j <= 3; j++)
        box(
          logo,
          0.127,
          0.11,
          [1.3, 0.8, 1.09, 0.45][Math.abs(j)],
          j === 0 ? orange : black,
          j * 0.202,
          0.068,
          0,
          0.05,
        );
    }
    return logo;
  }
  let logo = createLogo(index);
  // Switching projects only changes the lid and raised mark. Retain the
  // camera, geometry of the common base, and compiled WebGL programs.
  function changeProject(next: number) {
    if (index === next || disposed) return;
    index = next;
    if (!prints.has(index)) prints.set(index, face(index, 0));
    print.map = prints.get(index)!;
    logo.traverse((obj) => {
      if (obj instanceof T.Mesh) obj.geometry.dispose();
    });
    top.remove(logo);
    logo = createLogo(index);
    hover = -1;
    highlight?.(-1);
    schedule();
  }
  const shade = texture((c) => {
    c.scale(0.25, 0.25);
    c.filter = "blur(18px)";
    c.fillStyle = "#19151299";
    square(c, 116, 103, 810, 820, 115);
  }, 256);
  function shadow(group: T.Group, w: number, y: number, o: number) {
    const mesh = put(
      group,
      new T.PlaneGeometry(w, w),
      new T.MeshBasicMaterial({
        map: shade,
        transparent: true,
        opacity: o,
        depthWrite: false,
      }),
      0.052,
      y,
      0.095,
    );
    mesh.rotation.x = -Math.PI / 2;
  }
  shadow(core, 3.37, 0.137, 0.51);
  shadow(base, 3.34, 0.163, 0.74);
  shadow(top, 1.7, 0.093, 0.36);
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  let frame = 0,
    visible = true,
    disposed = false,
    yaw = 0,
    pitch = 0,
    spin = 0,
    hover = -1,
    drag = 0,
    last = 0;
  let prev = 0,
    slow = 0;
  let cap = 2;
  const aim = [1.04, 0, -1.06];
  layers.forEach((g, i) => (g.position.y = aim[i]));
  function draw() {
    frame = 0;
    if (!visible || disposed || document.hidden) return;
    const now = performance.now();
    const elapsed = prev ? now - prev : 16;
    if (prev && elapsed > 32 && elapsed < 300 && ++slow >= 6 && cap > 1) {
      cap = 1;
      renderer.setPixelRatio(1);
    }
    const factor = reduce.matches
      ? 1
      : 1 - Math.exp(-Math.min(48, elapsed) / 92);
    rig.rotation.y += (yaw + spin - rig.rotation.y) * factor;
    rig.rotation.x += (pitch - rig.rotation.x) * factor;
    let diff =
      Math.abs(yaw + spin - rig.rotation.y) + Math.abs(pitch - rig.rotation.x);
    layers.forEach((g, i) => {
      const goal =
        aim[i] +
        (hover >= 0 ? (i < hover ? 0.23 : i === hover ? 0.13 : -0.04) : 0);
      g.position.y += (goal - g.position.y) * factor;
      diff += Math.abs(goal - g.position.y);
    });
    renderer.render(scene, camera);
    canvas.dataset.ready = "true";
    prev = diff > 0.0006 ? now : 0;
    if (prev) schedule();
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(draw);
  }
  const resize = new ResizeObserver(() => {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    const size = Math.max(5.46, (5.24 * w) / h);
    camera.left = -size / 2;
    camera.right = size / 2;
    camera.top = (size * h) / w / 2;
    camera.bottom = -camera.top;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(cap, devicePixelRatio, w < 500 ? 1.5 : 2));
    renderer.setSize(w, h, false);
    schedule();
  });
  resize.observe(canvas);
  const observer = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible) schedule();
  });
  observer.observe(canvas);
  const ray = new T.Raycaster();
  function hit(e: PointerEvent) {
    const r = canvas.getBoundingClientRect(),
      x = (2 * (e.clientX - r.left)) / r.width - 1,
      y = 1 - (2 * (e.clientY - r.top)) / r.height;
    if (!reduce.matches) {
      yaw = -x * 0.16;
      pitch = -y * 0.068;
    }
    ray.setFromCamera({ x, y } as T.Vector2, camera);
    let obj: T.Object3D | undefined = ray
      .intersectObjects(layers, true)
      .find(
        (h) =>
          h.object instanceof T.Mesh &&
          !(h.object.geometry instanceof T.PlaneGeometry),
      )?.object;
    while (obj && obj.userData.layer === undefined)
      obj = obj.parent ?? undefined;
    return obj?.userData.layer ?? -1;
  }
  canvas.onpointerdown = (e) => {
    drag = 1;
    last = e.clientX;
    canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove = (e) => {
    if (drag) {
      const delta = e.clientX - last;
      last = e.clientX;
      drag += Math.abs(delta);
      spin += delta * 0.009;
      hover = -1;
    } else if (e.pointerType === "mouse") hover = hit(e);
    highlight?.(hover);
    schedule();
  };
  canvas.onpointerup = (e) => {
    if (drag && drag < 6) {
      const i = hit(e);
      if (i >= 0) select(i);
    }
    drag = 0;
    schedule();
  };
  canvas.onpointercancel = canvas.onpointerleave = () => {
    drag = 0;
    hover = -1;
    yaw = pitch = 0;
    highlight?.(-1);
    schedule();
  };
  const lost = (e: Event) => {
    e.preventDefault();
    fail();
  };
  canvas.addEventListener("webglcontextlost", lost);
  document.addEventListener("visibilitychange", schedule);
  function dispose() {
    disposed = true;
    cancelAnimationFrame(frame);
    resize.disconnect();
    observer.disconnect();
    document.removeEventListener("visibilitychange", schedule);
    canvas.removeEventListener("webglcontextlost", lost);
    canvas.onpointermove =
      canvas.onpointerdown =
      canvas.onpointerleave =
      canvas.onpointerup =
      canvas.onpointercancel =
        null;
    scene.traverse((obj) => {
      if (obj instanceof T.InstancedMesh) obj.dispose();
      if (obj instanceof T.Mesh || obj instanceof T.Line) {
        obj.geometry.dispose();
        for (const m of [obj.material].flat()) {
          m.map?.dispose();
          m.dispose();
        }
      }
    });
    renderer.dispose();
    for (const tex of prints.values()) if (tex !== print.map) tex.dispose();
    renderer.forceContextLoss();
  }
  return { dispose, changeProject };
}
