import * as T from "three";
import { architecture } from "./architecture";
import { dais, doorway, vault } from "./cosmos";
import { constellation, astrolabe } from "./constellations";
import { relic } from "./relics";
import { mesh, dust, flare, place, tau, type Resources } from "./craft";

export type View = { index: number; focus: boolean; spin: number };
export function chamber(ch: number, r: Resources, texture: T.Texture) {
  const scene = new T.Scene();
  const color = [0xff9434, 0xffd082, 0x87caff, 0xffcf84, 0x9b69ff, 0xffb579][
    ch
  ];
  scene.fog = new T.FogExp2(
    [0x844222, 0x5e536c, 0x394472, 0x413664, 0x48366f, 0x59435d][ch],
    0.022,
  );
  const sky = vault(scene, r, ch, texture);
  const stone = place(scene, new T.Group());
  architecture(stone, r, ch);
  const light = place(scene, new T.DirectionalLight(0xffe7b8, 2.54), -3, 5, 4);
  light.target.position.set(0, 0, 0);
  scene.add(
    new T.HemisphereLight(0xd3ddff, 0x664643, 1.2),
    dust(r, 625, 16, 505 + ch),
  );
  place(scene, new T.DirectionalLight(color, 3.56), 2, 3, -4);
  place(scene, new T.PointLight(color, 41, 16), 0, -2.25, 2.1);
  const thresholds = place(scene, new T.Group());
  const gates = [doorway(thresholds, r, -1), doorway(thresholds, r, 1)];
  const gallery = place(scene, new T.Group());
  const graph =
    ch === 2 || ch === 3 ? constellation(gallery, r, ch === 3) : undefined;
  const nodes =
    graph?.nodes ??
    Array.from({ length: ch < 2 ? 3 : ch === 4 ? 1 : 0 }, () =>
      place(gallery, new T.Group()),
    );
  const moves =
    graph?.wheels ??
    nodes.map((node, i) =>
      ch === 4 ? astrolabe(node, r) : relic(node, r, ch, i),
    );
  const focuses = nodes.map(() => 0);
  const targets = nodes.map((node, i) => {
    const o = mesh(
      node,
      new T.SphereGeometry(graph ? 0.81 : 1.96, 16, 10),
      new T.MeshBasicMaterial({ visible: false }),
    );
    o.name = "item" + i;
    return o;
  });
  const picks = [...targets, ...gates.map((g) => g.hit)];
  const bases = graph
    ? []
    : nodes.map(() => {
        const g = place(gallery, new T.Group());
        dais(g, r, color);
        place(g, flare(r.glow, color, 6, 0.61), 0, 0.18, -1.64);
        return g;
      });
  let turn = 0,
    inspect = 0,
    spin = 0;
  const gateHover = [0, 0];
  const target = new T.Vector3(),
    focus = new T.Vector3(),
    temp = new T.Vector3();
  function update(
    canvas: HTMLCanvasElement,
    camera: T.PerspectiveCamera,
    elapsed: number,
    dt: number,
    pointer: T.Vector2,
    still: boolean,
    view: View,
    hover: number,
    travel: number,
    side: number,
    arrival: number,
  ) {
    const a = camera.aspect;
    const phone = a < 0.87;
    const halfH = 14 * Math.tan((camera.fov * Math.PI) / 360);
    const halfW = a * halfH;
    const k = still ? 1 : 1 - Math.exp(-dt * 6);
    inspect += ((view.focus ? 1 : 0) - inspect) * k;
    spin += (view.spin - spin) * k;
    const angle = (-view.index * tau) / 3 - turn;
    turn += Math.atan2(Math.sin(angle), Math.cos(angle)) * k;
    const s = Math.min(1, halfW / (graph ? 5.84 : phone ? 4.97 : 6.3));
    gallery.scale.setScalar(s);
    gallery.position.y = phone ? (graph ? 0.81 : 1.03) : 0.08;
    if (graph && phone) gallery.scale.y = 1.085;
    stone.scale.x = phone ? Math.max(ch < 2 ? 0.58 : 0.5, halfW / 7.58) : 1;
    const delta = halfW * 0.54 * 0.774;
    const gateY = phone ? -halfH * 0.201 : 0;
    thresholds.visible = inspect < 0.995;
    gates.forEach(({ update }, j) => {
      gateHover[j] += ((hover === nodes.length + j ? 1 : 0) - gateHover[j]) * k;
      update(
        elapsed,
        delta,
        gateY,
        0.505 * Math.min(1, halfW / 8.12) * (1 - inspect),
        gateHover[j],
      );
    });
    for (const [i, node] of nodes.entries()) {
      const active = i === view.index;
      const f = (focuses[i] +=
        ((active ? 1 : hover === i ? 0.68 : 0) - focuses[i]) * k);
      moves[i](elapsed, f);
      if (!graph) {
        const rot = turn + (tau * i) / 3;
        const z = 4.7 * (Math.cos(rot) - 1);
        const x = Math.sin(rot) * (phone ? 5.42 : 6.07);
        const scale =
          (1 + z * 0.032 + 0.05 * (hover === i ? 1 : 0)) *
          (active ? 1 : 1 - inspect);
        node.visible = bases[i].visible = scale > 0.012;
        node.position.set(x, 0.07 + 0.11 * Math.sin(elapsed * 0.85 + i * 3), z);
        bases[i].position.set(x, z * 0.098, z);
        node.scale.setScalar(scale);
        bases[i].scale.setScalar(scale);
        node.rotation.y =
          0.14 * Math.sin(elapsed * 0.48 + i) -
          x * 0.056 +
          pointer.x * 0.115 +
          (active ? spin : 0);
        node.rotation.x = pointer.y * 0.075;
      } else {
        node.scale.setScalar(1 + 0.18 * f);
        if (phone) node.scale.y *= s / 1.085;
      }
    }
    graph?.flow(elapsed);
    if (graph)
      gallery.rotation.y =
        (still ? 0 : Math.sin(elapsed * 0.236) * 0.106) +
        pointer.x * 0.108 +
        spin * 0.13;
    if (nodes.length) nodes[view.index].getWorldPosition(focus);
    else focus.set(0, 0, 0);
    const distance = graph ? (phone ? 8.2 : 6.67) : phone ? 11.32 : 9.6;
    const dz = (14 - distance) * inspect;
    const x = focus.x * inspect,
      y = focus.y * inspect;
    const tx = phone ? 0 : (Math.min(halfW, 13) * 0.426 * distance) / 14;
    const ty = phone ? (-halfH * 0.438 * distance) / 14 : 0;
    const drift = still ? 0 : 1;
    const sway = Math.sin(elapsed * 0.28) * 0.264 * drift;
    camera.position.set(
      (x + tx * inspect + pointer.x * 0.52 + sway) * (1 - travel) +
        side * delta * travel,
      (y + ty * inspect + pointer.y * 0.34 + 0.26) * (1 - travel) +
        gateY * travel,
      (14 + arrival * 7 - dz + focus.z * inspect) * (1 - travel) +
        6.39 * travel,
    );
    target.set(
      (x + tx * inspect) * (1 - travel) + side * delta * travel,
      (y + ty * inspect) * (1 - travel) + gateY * travel,
      focus.z * inspect - 4 * travel,
    );
    camera.lookAt(target);
    sky(
      a,
      camera.position.x,
      camera.position.y,
      Math.min(1, Math.max(0.66, a * 1.2)) * (1 + travel * 0.55),
    );
    camera.updateMatrixWorld();
    if (graph) {
      const tags =
        canvas.parentElement?.querySelectorAll<HTMLElement>("[data-node]");
      tags?.forEach((el, i) => {
        if (!nodes[i]) return;
        nodes[i].getWorldPosition(temp).project(camera);
        el.style.left = 50 + temp.x * 50 + "%";
        el.style.top = 50 - temp.y * 50 + "%";
      });
    }
  }
  return {
    scene,
    update,
    pick(ray: T.Raycaster) {
      const h = ray.intersectObjects(picks, false)[0];
      return h ? picks.indexOf(h.object as (typeof picks)[number]) : -1;
    },
    count: nodes.length,
  };
}
