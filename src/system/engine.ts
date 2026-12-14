import * as T from "three";
import { core } from "./core";
import { board } from "./board";
import { transmission } from "./flight";
import { modes } from "./chapters";
import { projects } from "./projects";
import { insignia } from "./exhibits";
import { vault } from "./vault";
import { graph } from "./skillBoard";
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
  held: number;
  zoom: number;
  turn: number;
  tilt: number;
  choice: number;
  phase: number;
  filter: string;
  reset: number;
  page: number;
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
  const flight = transmission(scene, m, glow);
  let framing = 0,
    arrival = 1,
    unfold = 0,
    entrance = 0;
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
      shell.dataset.travel = String(!v.reduce);
      transition = 0;
      arrival = 0;
      framing = 0;
      start.copy(camera.position);
      fromLook.copy(look);
      drag = 0;
      dragY = 0;
      zoom = 1;
      hover = -1;
    }
    if (
      (v.reset !== view.reset || v.filter !== view.filter) &&
      v.mode === "graph"
    ) {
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
  const projected = vec(),
    edge = vec();
  function render(now: number) {
    raf = requestAnimationFrame(render);
    if (document.hidden || !w || !h) return;
    if (view.reduce && !dirty && transition === 1) return;
    const seconds = last ? (now - last) * 0.001 : 0.016;
    const dt = Math.max(0, Math.min(0.3, seconds));
    last = now;
    if (!view.reduce) t += dt;
    x += (tx - x) * 0.055;
    y += (ty - y) * 0.055;
    const mobile = w < 760 || w / h < 1.12,
      mode = view.mode,
      home = mode === "core";
    const split = +view.split;
    unfold = view.reduce
      ? split
      : clamp(unfold + ((split ? 1 : -1) * dt) / 1.08);
    explode = smooth(unfold);
    entrance = view.reduce ? 1 : Math.min(1, entrance + dt / 1.32);
    transition = view.reduce ? 1 : Math.min(1, transition + dt / 1.23);
    const q = smooth(transition);
    if (q > 0.975 && shell.dataset.travel === "true")
      shell.dataset.travel = "false";
    if (view.reduce) arrival = 1;
    else if (transition > 0.65) arrival = Math.min(1, arrival + dt / 1.04);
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
        smooth(entrance),
        hover,
      );
    let span = home
      ? Math.max(
          6.14 + (mobile ? 7.95 : 6.45) * explode,
          (mobile ? 4.98 + 2.21 * explode : 5.9) / camera.aspect,
        )
      : Math.max(mobile ? 15.1 : 9.16, (mobile ? 8.96 : 13.2) / camera.aspect);
    const shiftX = home || mobile ? 0 : -0.158,
      shiftY = home ? -0.016 : mobile ? -0.207 : -0.013;
    targets = machine.layers;
    if (mode === "mail" || mode === "property") {
      const model =
        mode === "mail" ? email : (property ??= board(root, m, glow, true));
      targets = model.nodes;
      model.update(
        view.path,
        view.i,
        view.reduce
          ? 0
          : view.running
            ? clamp((now - view.stamp) / period)
            : view.held / period,
        view.blocked,
        view.focus,
        arrival,
        dt,
        view.reduce,
        t,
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
      targets = (archive ??= vault(root, m, glow)).update(
        view,
        t,
        dt,
        drag,
        arrival,
        x,
        y,
      );
      span = mobile
        ? Math.max(18.1, 7.28 / camera.aspect)
        : Math.max(8.82, 11.92 / camera.aspect);
    } else if (mode === "graph" || mode === "query") {
      targets = (maps[mode] ??= graph(root, m)).update(
        view,
        t,
        drag,
        dragY,
        dt,
        hover,
        mobile,
      );
      span =
        (mobile
          ? Math.max(16.7, 9.35 / camera.aspect)
          : Math.max(9.04, 15.35 / camera.aspect)) *
        clamp(zoom * view.zoom, 0.84, 1.45);
    } else if (mode === "end") {
      targets = (finale ??= insignia(root, m, glow))(
        t,
        dt,
        view.reduce,
        drag,
        transition < 1,
      );
    }
    if (!home) {
      if (mobile) span *= 1.08;
      if (!mobile && camera.aspect < 1.36) span *= 1.09;
      framing =
        view.reduce || !framing
          ? span
          : framing + (span - framing) * (1 - Math.exp(-dt * 7));
      span = framing;
    }
    origin.copy(root.position);
    const dist = span / (2 * Math.tan((17 * Math.PI) / 180));
    origin.x -= shiftX * span * camera.aspect;
    origin.y += shiftY * span;
    to.copy(origin);
    to.z += dist;
    look.lerpVectors(fromLook, origin, q);
    camera.position.lerpVectors(start, to, q);
    const direction = modes.indexOf(mode) >= modes.indexOf(previous) ? 1 : -1;
    const bow = Math.sin(q * Math.PI);
    camera.position.z -= bow * Math.min(3.5, dist * 0.31);
    camera.position.y += bow * 1.9;
    camera.position.x += direction * Math.sin(q * Math.PI * 2) * 1.28;
    look.y += direction * Math.sin(q * Math.PI * 2) * 0.76;
    camera.lookAt(look);
    camera.rotateZ(direction * bow * 0.095);
    camera.updateMatrixWorld();
    flight.update(
      target(previous).position,
      root.position,
      q,
      camera,
      direction,
    );
    renderer.render(scene, camera);
    if (dirty && pointer.x <= 1 && pointer.y <= 1) {
      hover = hit();
      canvas.style.cursor =
        hover >= 0 ? "pointer" : home || mode === "graph" ? "grab" : "default";
    }
    dirty = false;
    const boardPins = mode === "graph" || mode === "query";
    for (const el of pins) {
      const i = Number(el.dataset.pin),
        obj = targets[i];
      if (!obj) continue;
      obj.getWorldPosition(projected);
      if (mode === "mail" || mode === "property") projected.y -= 0.44;
      if (boardPins) {
        obj.localToWorld(projected.set(0, 0, 0.36));
        obj.localToWorld(edge.set(i ? 0.88 : 0.99, 0, 0.36)).project(camera);
      }
      if (home && view.split) projected.x += i % 2 ? 1.12 : -1.12;
      projected.project(camera);
      const px = ((projected.x + 1) * w) / 2,
        py = ((1 - projected.y) * h) / 2;
      if (boardPins) {
        const width = Math.abs(edge.x - projected.x) * w;
        el.style.width = width + "px";
        el.style.height = width * (i ? 0.46 : 0.89) + "px";
        el.style.setProperty("--die", width + "px");
        el.style.transform =
          "translate(-50%,-50%) rotate(" +
          Math.atan2((projected.y - edge.y) * h, (edge.x - projected.x) * w) +
          "rad)";
      }
      el.style.left = home && mobile ? (i % 2 ? "97%" : "3%") : px + "px";
      el.style.top = py + "px";
      el.style.visibility =
        q < 0.94 ||
        (home && view.split && unfold < 0.48) ||
        projected.z > 1 ||
        projected.z < -1 ||
        (!home && mobile && projected.y < -0.02)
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
