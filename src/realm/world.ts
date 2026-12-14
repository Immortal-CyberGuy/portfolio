import * as T from "three";
import {
  dust,
  mineral,
  goldMetal,
  radiant,
  release,
  type Resources,
} from "./craft";
import { sky } from "./sky";
import { monument } from "./monument";
import { makeRuins } from "./ruins";
import { chamber, type View } from "./chambers";

type Controls = {
  arrived: (chapter: number) => void;
  lost: () => void;
  enter: () => void;
  step: (n: number) => void;
  pick: (index: number) => void;
  portal: (side: number) => void;
};
export type Driver = {
  go: (dest: number, side: number) => void;
  select: (index: number, focus: boolean) => void;
  dispose: () => void;
  freeze: (v: boolean) => void;
};
const smooth = (x: number) => T.MathUtils.smoothstep(x, 0, 1);
export function world(canvas: HTMLCanvasElement, control: Controls): Driver {
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: "high-performance",
  });
  const camera = new T.PerspectiveCamera(46, 1, 0.11, 255);
  const gl = renderer.getContext() as WebGL2RenderingContext;
  let pending: WebGLSync | null = null;
  const scene = new T.Scene();
  scene.background = new T.Color(0x070a10);
  scene.fog = new T.FogExp2(0x66554b, 0.014);
  const noise = mineral();
  const r: Resources = {
    noise,
    glow: radiant(),
    time: new T.Uniform(0),
    gate: new T.Uniform(0),
    gold: goldMetal(noise),
  };
  const backdrop = sky(scene, r, request);
  const texture = new T.TextureLoader().load("/realm/vault.webp", request);
  const key = new T.DirectionalLight(0xffc578, 3.5);
  key.position.set(0, 4, -6);
  const edge = new T.DirectionalLight(0x98befd, 0.61);
  edge.position.set(-3, 1, 6);
  scene.add(key, edge, new T.HemisphereLight(0xffe4bd, 0x191e34, 1.25));
  const monumentGroup = monument(scene, r);
  const ruins = makeRuins();
  scene.add(ruins, dust(r, 840, 15));
  const halls = new Map<number, ReturnType<typeof chamber>>();
  let hall: ReturnType<typeof chamber> | undefined;
  let disposed = false,
    raf = 0,
    aspect = 1,
    scale = 1,
    cap = 1.65;
  let elapsed = 0,
    transition = -1,
    prev = 0,
    over = false,
    hover = 0,
    slow = 0,
    paused = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let dest = 0,
    side = 1,
    arrival = 0,
    hot = -1;
  const view: View = { index: 0, focus: false, spin: 0 };
  const aim = new T.Vector2(),
    pointer = new T.Vector2(),
    ray = new T.Raycaster();
  const resize = () => {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    aspect = w / h;
    scale = Math.min(1, Math.max(0.67, aspect * 1.48));
    camera.aspect = aspect;
    camera.fov =
      (2 * Math.atan(Math.tan((23 * Math.PI) / 180) / scale) * 180) / Math.PI;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(
      Math.min(
        devicePixelRatio,
        paused ? 1.65 : cap,
        Math.sqrt(2400000 / (w * h)),
      ),
    );
    renderer.setSize(w, h, false);
    ruins.scale.x = Math.min(1.33, Math.max(0.55, aspect * 0.66));
    request();
  };
  function request() {
    if (!raf && !disposed && !document.hidden)
      raf = requestAnimationFrame(frame);
  }
  function frame(ms: number) {
    try {
      draw(ms);
    } catch (error) {
      console.error(error);
      control.lost();
    }
  }
  function draw(ms: number) {
    raf = 0;
    if (disposed) return;
    // Keep input responsive even on software WebGL. Never queue another full
    // scene while the previous frame is still being processed by the device.
    if (pending) {
      if (gl.clientWaitSync(pending, 0, 0) === gl.TIMEOUT_EXPIRED) {
        request();
        return;
      }
      gl.deleteSync(pending);
      pending = null;
    }
    const diff = prev ? ms - prev : 16;
    prev = ms;
    // Do not lower quality for a single expensive shader compilation.
    if (diff < 45) slow = Math.max(0, slow - 1);
    if (!paused && diff > 58 && ++slow >= (diff > 150 ? 3 : 9)) {
      const floor =
        diff > 150
          ? Math.min(0.8, Math.max(0.48, 620 / canvas.clientWidth))
          : 0.83;
      const next = Math.max(
        floor,
        renderer.getPixelRatio() * (diff > 150 ? 0.66 : 0.84),
      );
      slow = 0;
      if (cap > next) {
        cap = next;
        resize();
      }
    }
    const dt = Math.min(diff / 1000, 0.12);
    if (!paused) elapsed += dt;
    const length = hall ? 1.34 : 2.97;
    if (transition >= 0)
      transition += paused ? length : Math.min(length * 0.32, diff / 1000);
    arrival = paused ? 0 : Math.max(0, arrival - dt * 0.83);
    if (transition >= length) {
      if (!halls.has(dest)) halls.set(dest, chamber(dest, r, texture));
      hall = halls.get(dest);
      transition = -1;
      arrival = paused ? 0 : 1;
      hot = -1;
      view.index = 0;
      view.spin = 0;
      view.focus = false;
      aim.set(0, 0);
      pointer.set(0, 0);
      canvas.style.cursor = "default";
      control.arrived(dest);
    }
    if (paused) pointer.set(0, 0);
    else pointer.lerp(aim, 1 - Math.exp(-dt * 2.3));
    r.time.value = elapsed;
    if (hall) {
      const travel = smooth(transition / 1.34);
      hall.update(
        canvas,
        camera,
        elapsed,
        dt,
        pointer,
        paused,
        view,
        hot,
        travel,
        side,
        smooth(arrival),
      );
      renderer.render(hall.scene, camera);
    } else {
      const g = smooth(transition / 1.72),
        dive = smooth((transition - 0.72) / 2.27);
      hover += ((over ? 1 : 0) - hover) * (1 - Math.exp(-dt * 5));
      r.gate.value = g;
      monumentGroup.update(elapsed, g, hover);
      const z = 22 + 2.25 * Math.exp(-elapsed * 0.38) - dive * 22.68;
      const drift = (1 - dive) * (paused ? 0 : 1);
      camera.position.set(
        (pointer.x * 0.91 + 0.27 * Math.sin(elapsed * 0.23)) * drift,
        2.52 * dive +
          (0.115 * Math.sin(elapsed * 0.45) + pointer.y * 0.5) * drift,
        z,
      );
      camera.lookAt(0, 2.36 * dive - 0.04, 0 - 3 * dive);
      backdrop(
        aspect,
        -camera.position.x * 0.028,
        camera.position.y * 0.016 - (1 - scale) * 0.13,
        scale * (0.998 + 0.014 * Math.sin(elapsed * 0.1)),
      );
      renderer.render(scene, camera);
    }
    pending = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    const white =
      transition < 0
        ? smooth((arrival - 0.45) / 0.55)
        : smooth((transition / length - 0.73) / 0.26);
    canvas.parentElement?.style.setProperty("--veil", white.toFixed(3));
    if (!canvas.dataset.ready) canvas.dataset.ready = "true";
    if (!paused || transition >= 0) request();
  }
  function hit(event: PointerEvent) {
    const { left, top, width, height } = canvas.getBoundingClientRect();
    aim.set(
      ((event.clientX - left) / width) * 2 - 1,
      1 - 2 * ((event.clientY - top) / height),
    );
    ray.setFromCamera(aim, camera);
    if (hall) hot = hall.pick(ray);
    else over = ray.intersectObject(monumentGroup.pick).length > 0;
    canvas.style.cursor =
      transition >= 0
        ? "default"
        : view.focus
          ? "grab"
          : (hall ? hot >= 0 : over)
            ? "pointer"
            : "default";
  }
  let drag: { x: number; y: number; spin: number } | null = null;
  canvas.onpointerdown = (e) => {
    if (transition >= 0 || !e.isPrimary || e.button !== 0) return;
    canvas.setPointerCapture(e.pointerId);
    drag = { x: e.clientX, y: e.clientY, spin: view.spin };
  };
  canvas.onpointermove = (e) => {
    if (!e.isPrimary) return;
    hit(e);
    if (drag && view.focus) {
      view.spin = drag.spin + (e.clientX - drag.x) * 0.011;
      canvas.style.cursor = "grabbing";
      request();
    }
  };
  canvas.onpointerleave = () => {
    over = false;
    aim.set(0, 0);
    hot = -1;
  };
  canvas.onpointercancel = () => {
    drag = null;
  };
  canvas.onpointerup = (event) => {
    if (!drag || !event.isPrimary) return;
    const dx = event.clientX - drag.x,
      dy = event.clientY - drag.y;
    drag = null;
    hit(event);
    if (transition >= 0 || view.focus) return;
    if (
      Math.abs(dx) > 36 &&
      Math.abs(dx) > Math.abs(dy) &&
      hall &&
      hall.count > 1
    ) {
      control.step(dx < 0 ? 1 : -1);
      return;
    }
    if (Math.hypot(dx, dy) > 17) return;
    if (!hall) {
      if (over) control.enter();
    } else if (hot >= hall.count) control.portal(hot === hall.count ? -1 : 1);
    else if (hot >= 0) control.pick(hot);
  };
  function interrupted(e: Event) {
    e.preventDefault();
    control.lost();
  }
  function resume() {
    prev = 0;
    request();
  }
  const watcher = new ResizeObserver(resize);
  watcher.observe(canvas);
  document.addEventListener("visibilitychange", resume);
  canvas.addEventListener("webglcontextlost", interrupted);
  resize();
  return {
    go(to, dir) {
      if (transition < 0) {
        dest = to;
        side = dir;
        view.focus = false;
        view.spin = 0;
        transition = 0;
        prev = 0;
        request();
      }
    },
    select(i, f) {
      view.index = i;
      view.focus = f;
      view.spin = 0;
      request();
    },
    freeze(v) {
      if (paused === v) return;
      paused = v;
      prev = 0;
      resize();
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(raf);
      if (pending) gl.deleteSync(pending);
      watcher.disconnect();
      document.removeEventListener("visibilitychange", resume);
      canvas.removeEventListener("webglcontextlost", interrupted);
      canvas.onpointermove =
        canvas.onpointerup =
        canvas.onpointerleave =
        canvas.onpointerdown =
        canvas.onpointercancel =
          null;
      for (const h of halls.values()) release(h.scene);
      texture.dispose();
      release(scene);
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
