import { useEffect, useState, useRef } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Rotate3D,
  Box,
} from "lucide-react";
import { work } from "./content";
export function Model({
  index,
  choose,
}: {
  index: number;
  choose: (i: number) => void;
}) {
  const ref = useRef<HTMLCanvasElement>(null),
    cb = useRef(choose);
  cb.current = choose;
  const [failed, setFailed] = useState(false),
    [play, setPlay] = useState<boolean | null>(null);
  const [layer, highlight] = useState(-1);
  const current = useRef(index);
  const scene = useRef<ReturnType<typeof import("./scene").mountScene> | null>(
    null,
  );
  useEffect(() => {
    current.current = index;
    scene.current?.changeProject(index);
  }, [index]);
  useEffect(() => {
    const el = ref.current;
    if (!el || failed || play === false) return;
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    if (play === null && mq.matches) {
      setPlay(false);
      return;
    }
    let active = true;
    const fallback = () => {
      if (active) setFailed(true);
    };
    highlight(-1);
    // Paint the matching still immediately, including when a visitor switches
    // projects rapidly. Avoid constructing intermediate WebGL contexts.
    const poster = el.previousElementSibling as HTMLImageElement;
    let timer: number | undefined;
    poster
      .decode()
      .catch(() => {})
      .then(() => {
        if (!active) return;
        timer = window.setTimeout(
          () =>
            import("./scene")
              .then(({ mountScene }) => {
                if (active)
                  scene.current = mountScene(
                    el,
                    current.current,
                    (n) => cb.current(n),
                    fallback,
                    highlight,
                  );
              })
              .catch(fallback),
          180,
        );
      });
    return () => {
      active = false;
      clearTimeout(timer);
      scene.current?.dispose();
      scene.current = null;
    };
  }, [failed, play]);
  return (
    <div className="model">
      <img
        src={"/scene-" + index + ".webp"}
        alt={"Three layers representing " + work[index].steps.join(", ")}
        fetchPriority="high"
      />
      {!failed && play !== false && <canvas aria-hidden="true" ref={ref} />}
      {layer >= 0 && !failed && play !== false && (
        <span className="layer-label micro">
          0{layer + 1} / {work[index].steps[layer]} ↗
        </span>
      )}
      <button
        className="render-toggle interactive"
        onClick={() => {
          if (failed) {
            setFailed(false);
            setPlay(true);
          } else setPlay(play === false);
        }}
      >
        {failed || play === false ? (
          <>
            <Box size={15} />
            {failed ? "Retry 3D" : "Enable 3D"}
          </>
        ) : (
          <>
            <Rotate3D size={16} />
            Static view
          </>
        )}
      </button>
    </div>
  );
}
export function Exhibit({
  index,
  setIndex,
}: {
  index: number;
  setIndex: (i: number) => void;
}) {
  const p = work[index];
  return (
    <div className="exhibit" aria-label="Project viewer">
      <div className="stage">
        <i />
        <i />
        <i />
        <i />
        <Model
          index={index}
          choose={(n) => {
            location.href = p.path + "#step-" + (n + 1);
          }}
        />
        <span className="hint micro interactive">Drag to rotate</span>
      </div>
      <div className="controlbar">
        <button
          className="circle interactive"
          aria-label="Previous project"
          onClick={() => setIndex((index + work.length - 1) % work.length)}
        >
          <ArrowLeft />
        </button>
        <a className="current" href={p.path} aria-live="polite">
          <span className="micro">
            0{index + 1} <b>/</b> 03
          </span>
          <strong>{p.name}</strong>
          <ArrowUpRight size={17} />
        </a>
        <button
          className="circle interactive"
          aria-label="Next project"
          onClick={() => setIndex((index + 1) % work.length)}
        >
          <ArrowRight />
        </button>
      </div>
    </div>
  );
}
