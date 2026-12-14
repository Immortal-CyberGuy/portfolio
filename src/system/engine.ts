import * as T from "three";
import { core } from "./core";
import { board } from "./board";
import { projects } from "./projects";
import { graph, vault, insignia } from "./exhibits";
import { group, materials, studio, glowMap, vec } from "./metal";
export type Mode =
  | "core"
  | "mail"
  | "property"
  | "projects"
  | "graph"
  | "vault"
  | "query"
  | "end";
export type View = {
  mode: Mode;
  split: boolean;
  reduce: boolean;
  path: number[];
  i: number;
  running: boolean;
  blocked: boolean;
  focus: number;
  stamp: number;
  zoom: number;
  turn: number;
  tilt: number;
  choice: number;
  phase: number;
  filter: string;
  variant: number;
  size: number;
};
export const period = 1850;
const smooth = (t: number) => t * t * (3 - 2 * t);
const clamp = (n: number, min = 0, max = 1) => Math.max(min, Math.min(max, n));
export function install(
  canvas: HTMLCanvasElement,
  initial: View,
  pick: (n: number) => void,
  unavailable: () => void,
) {
  const probe = document.createElement("canvas").getContext("webgl2");
  const ext = probe?.getExtension("WEBGL_debug_renderer_info");
  const soft = !!(
    ext &&
    /swiftshader|llvmpipe|software|warp/i.test(
      probe!.getParameter(ext.UNMASKED_RENDERER_WEBGL),
    )
  );
  probe?.getExtension("WEBGL_lose_context")?.loseContext();
  const fast = soft && !matchMedia("(prefers-reduced-motion:reduce)").matches;
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: !fast,
    alpha: true,
    powerPreference: "high-performance",
  });
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.16;
  const camera = new T.PerspectiveCamera(34, 1, 0.08, 90),
    scene = new T.Scene();
  const env = fast ? null : studio(scene),
    m = materials(fast),
    glow = glowMap();
  const station = (x: number, y: number, z: number) => group(scene, x, y, z);
  const base = station(0, 0, 0),
    lab = station(11, 1, -16);
  const machine = core(base, m, glow),
    email = board(lab, m, glow);
  if (fast) scene.add(new T.HemisphereLight(0xf6fcff, 0xbfcfda, 2.2));
  const stations: Record<Mode, T.Group> = {
    core: base,
    mail: lab,
    property: station(30, 1, -16),
    projects: station(-14, -1, -18),
    graph: station(-34, 1, -21),
    query: station(-34, 18, -21),
    vault: station(11, 18, -17),
    end: station(-11, 17, -15),
  };
  let property: ReturnType<typeof board> | undefined,
    exhibit: ReturnType<typeof projects> | undefined,
    archive: ReturnType<typeof vault> | undefined,
    finale: ReturnType<typeof insignia> | undefined;
  const maps: Partial<Record<Mode, ReturnType<typeof graph>>> = {};
  let view = initial,
    previous = initial.mode,
    transition = 1,
    explode = 0,
    t = 0,
    last = 0,
    raf = 0,
    w = 0,
    h = 0,
    drag = 0,
    dragY = 0,
    zoom = 1,
    tx = 0,
    ty = 0,
    x = 0,
    y = 0,
    hover = -1;
  let down: { x: number; y: number } | undefined;
  const pointer = new T.Vector2(5, 5),
    ray = new T.Raycaster();
  let targets: T.Object3D[] = [],
    pins: HTMLElement[] = [],
    dirty = true;
  let scale = 1,
    elapsed = 0,
    measured = 0,
    frames = 0;
  const shell = canvas.parentElement!;
  function resize() {
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    camera.aspect = w / h;
    renderer.setPixelRatio(
      Math.min(
        1.7,
        devicePixelRatio,
        Math.sqrt((fast ? 360000 : 2050000) / (w * h)),
      ) * scale,
    );
    renderer.setSize(w, h, false);
    camera.updateProjectionMatrix();
    dirty = true;
  }
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();
  const origin = vec(),
    start = vec(),
    to = vec(),
    look = vec(),
    fromLook = vec();
  const target = (mode: Mode) => stations[mode] || base;
  function point(event: PointerEvent) {
    tx = (event.clientX / w) * 2 - 1;
    ty = (event.clientY / h) * 2 - 1;
    pointer.set(tx, -ty);
    dirty = true;
    if (
      down &&
      (!view.reduce || view.mode === "graph" || view.mode === "core")
    ) {
      drag += event.movementX * 0.007;
      dragY = clamp(dragY + event.movementY * 0.006, -0.86, 0.86);
    }
  }
  function hit() {
    ray.setFromCamera(pointer, camera);
    const obj = ray.intersectObjects(targets, true)[0]?.object;
    let p: T.Object3D | null = obj || null;
    while (p && !targets.includes(p)) p = p.parent;
    return p ? targets.indexOf(p) : -1;
  }
  function press(e: PointerEvent) {
    down = { x: e.clientX, y: e.clientY };
    canvas.setPointerCapture(e.pointerId);
    point(e);
  }
  function release(e: PointerEvent) {
    if (
      down &&
      Math.hypot(e.clientX - down.x, e.clientY - down.y) < 8 &&
      transition === 1
    ) {
      const i = hit();
      if (i >= 0) pick(i);
    }
    down = undefined;
  }
  const cancel = () => {
    down = undefined;
  };
  function wheel(e: WheelEvent) {
    if (view.mode === "graph") {
      e.preventDefault();
      zoom = clamp(zoom * Math.exp(0.001 * e.deltaY), 0.58, 1.75);
      dirty = true;
    }
  }
  canvas.addEventListener("pointermove", point);
  canvas.addEventListener("pointerdown", press);
  canvas.addEventListener("pointerup", release);
  canvas.addEventListener("pointercancel", cancel);
  canvas.addEventListener("wheel", wheel, { passive: false });
  canvas.addEventListener("webglcontextlost", unavailable);
  function refresh(v: View) {
    if (view.mode !== v.mode) {
      previous = view.mode;
      transition = 0;
      start.copy(camera.position);
      fromLook.copy(look);
      drag = 0;
      dragY = 0;
      zoom = 1;
      hover = -1;
    }
    if (v.filter !== view.filter && v.mode === "graph") {
      drag = 0;
      dragY = 0;
      zoom = 1;
    }
    if (v.choice !== view.choice) {
      drag = 0;
      dragY = 0;
    }
    view = v;
    dirty = true;
    pins = Array.from(shell.querySelectorAll<HTMLElement>("[data-pin]"));
  }
  refresh(view);
  const projected = vec();
  function render(now: number) {
    raf = requestAnimationFrame(render);
    if (document.hidden || !w || !h) return;
    if (view.reduce && !dirty && transition === 1) return;
    const seconds = last ? (now - last) * 0.001 : 0.016;
    const dt = Math.min(0.34, seconds);
    last = now;
    if (!view.reduce) t += dt;
    x += (tx - x) * 0.055;
    y += (ty - y) * 0.055;
    const mobile = w < 760 || w / h < 1.12,
      mode = view.mode,
      home = mode === "core";
    const split = +view.split;
    explode = view.reduce
      ? split
      : explode + (split - explode) * (1 - Math.exp(-dt * 5.3));
    if (Math.abs(split - explode) < 0.002) explode = split;
    transition = view.reduce ? 1 : Math.min(1, transition + dt / 0.99);
    const q = smooth(transition);
    const root = target(mode);
    for (const g of scene.children)
      if (g instanceof T.Group)
        g.visible = g === root || (transition < 1 && target(previous) === g);
    if (base.visible)
      machine.update(
        t,
        explode,
        view.reduce ? 0 : x,
        view.reduce ? 0 : y,
        drag * (1 - explode),
      );
    let span = home
      ? Math.max(
          6.14 + (mobile ? 7.95 : 6.45) * explode,
          (mobile ? 4.98 + 2.21 * explode : 5.9) / camera.aspect,
        )
      : Math.max(mobile ? 15.1 : 9.16, (mobile ? 8.96 : 13.2) / camera.aspect);
    const shiftX = home || mobile ? 0 : -0.144,
      shiftY = home ? -0.016 : mobile ? -0.183 : -0.028;
    targets = machine.layers;
    if (mode === "mail" || mode === "property") {
      const model =
        mode === "mail" ? email : (property ??= board(root, m, glow, true));
      targets = model.nodes;
      model.update(
        view.path,
        view.i,
        view.running && !view.reduce ? clamp((now - view.stamp) / period) : 0,
        view.blocked,
        view.focus,
      );
    } else if (mode === "projects") {
      targets = (exhibit ??= projects(root, m)).update(
        view,
        t,
        dt,
        drag,
        dragY,
      );
      if (view.choice === 0 && view.phase) span *= 1.15;
    } else if (mode === "vault") {
      targets = (archive ??= vault(root, m, glow)).update(view, t, dt, drag);
      if (view.phase) span *= 1.22;
    } else if (mode === "graph" || mode === "query") {
      targets = (maps[mode] ??= graph(root, m, glow)).update(
        view,
        t,
        drag,
        dragY,
        dt,
      );
      span *= zoom * view.zoom * 1.13;
    } else if (mode === "end") {
      targets = (finale ??= insignia(root, m, glow))(
        t,
        dt,
        view.reduce,
        drag,
        transition < 1,
      );
    }
    origin.copy(root.position);
    const dist = span / (2 * Math.tan((17 * Math.PI) / 180));
    origin.x -= shiftX * span * camera.aspect;
    origin.y += shiftY * span;
    to.copy(origin);
    to.z += dist;
    look.lerpVectors(fromLook, origin, q);
    camera.position.lerpVectors(start, to, q);
    camera.position.z -= Math.sin(q * Math.PI) * Math.min(5, dist * 0.43);
    camera.position.y += Math.sin(q * Math.PI) * 2.3;
    camera.lookAt(look);
    camera.updateMatrixWorld();
    renderer.render(scene, camera);
    if (dirty && pointer.x <= 1 && pointer.y <= 1) {
      hover = hit();
      canvas.style.cursor =
        hover >= 0 ? "pointer" : home || mode === "graph" ? "grab" : "default";
    }
    dirty = false;
    const occupied: number[][] = [];
    for (const el of pins) {
      const i = Number(el.dataset.pin),
        obj = targets[i];
      if (!obj) continue;
      obj.getWorldPosition(projected);
      if (mode === "mail" || mode === "property") projected.y -= 0.44;
      if (mode === "graph" || mode === "query") projected.y -= 0.34;
      if (home && view.split) projected.x += i % 2 ? 1.12 : -1.12;
      projected.project(camera);
      let px = ((projected.x + 1) * w) / 2,
        py = ((1 - projected.y) * h) / 2;
      if (mode === "graph" || mode === "query") {
        const half =
          el.textContent!.length * (mobile ? 2.8 : 3.4) + (mobile ? 7 : 13);
        px = clamp(px, half + 7, (mobile ? w : w * 0.665) - half);
        py = clamp(py, h * 0.12, h * (mobile ? 0.51 : 0.81));
        for (
          let k = 0;
          k < 6 &&
          occupied.some(
            ([x, y, r]) =>
              Math.abs(x - px) < half + r + 3 && Math.abs(y - py) < 28,
          );
          k++
        )
          py += py < h * (mobile ? 0.35 : 0.57) ? 29 : -29;
        occupied.push([px, py, half]);
      }
      el.style.left = home && mobile ? (i % 2 ? "97%" : "3%") : px + "px";
      el.style.top = py + "px";
      el.style.visibility =
        q < 0.94 ||
        projected.z > 1 ||
        projected.z < -1 ||
        (!home && mobile && projected.y < -0.11)
          ? "hidden"
          : "visible";
      el.classList.toggle("aim", i === hover);
    }
    if (!view.reduce && dt > 0) {
      frames++;
      elapsed += seconds;
      if (elapsed >= 1.5) {
        measured = Math.round(frames / elapsed);
        frames = 0;
        elapsed = 0;
        if (measured < 34 && scale > 0.73 && !fast) {
          scale *= 0.86;
          resize();
        }
      }
    }
    canvas.dataset.stats = [
      renderer.info.render.calls,
      renderer.info.render.triangles,
      renderer.info.memory.textures,
      measured,
      renderer.getPixelRatio().toFixed(2),
    ].join("/");
    canvas.dataset.mode = transition === 1 ? mode : "moving";
  }
  render(performance.now());
  return {
    refresh,
    dispose() {
      cancelAnimationFrame(raf);
      observer.disconnect();
      canvas.removeEventListener("pointermove", point);
      canvas.removeEventListener("pointerdown", press);
      canvas.removeEventListener("pointerup", release);
      canvas.removeEventListener("pointercancel", cancel);
      canvas.removeEventListener("wheel", wheel);
      canvas.removeEventListener("webglcontextlost", unavailable);
      const mats = new Set<T.Material>(Object.values(m));
      scene.traverse((o) => {
        if (
          o instanceof T.Mesh ||
          o instanceof T.Line ||
          o instanceof T.Sprite ||
          o instanceof T.Points
        ) {
          o.geometry.dispose();
          mats.add(o.material);
        }
      });
      for (const mat of mats) {
        for (const val of Object.values(mat))
          if (val instanceof T.Texture) val.dispose();
        mat.dispose();
      }
      env?.dispose();
      glow.dispose();
      renderer.dispose();
    },
  };
}
