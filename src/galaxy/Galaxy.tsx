import { Crosshair, Minus, Plus, RotateCcw, Share2 } from "lucide-react";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useAtlas } from "../atlas/context";
import { openWord } from "../lib/router";
import { cue, playFile } from "../lib/sound";
import { isMastered } from "../store/srs";
import { store, useBookProgress } from "../store/store";
import { detectQuality, GalaxyEngine } from "./engine";
import { layoutGalaxy, TOPIC_COLORS, type GalaxyLayout } from "./layout";
import { shareGalaxy } from "./share";

const layouts = new WeakMap<object, GalaxyLayout>();
export function useGalaxyLayout() {
  const atlas = useAtlas();
  return useMemo(() => {
    let l = layouts.get(atlas);
    if (!l) {
      l = layoutGalaxy(atlas);
      layouts.set(atlas, l);
    }
    return l;
  }, [atlas]);
}

const reduced = () => typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Brightness of every star from the learner's memory state. */
function starStates(layout: GalaxyLayout, cards: Record<string, { st: number; s: number } | undefined>, highlight?: Set<string>) {
  const out = new Float32Array(layout.n);
  layout.ids.forEach((id, i) => {
    if (highlight?.has(id)) out[i] = 3;
    else {
      const c = cards[id];
      out[i] = c ? (isMastered(c as never) ? 2 : 1) : 0;
    }
  });
  return out;
}

export function Galaxy({
  mode = "full",
  highlight,
  ignite,
  className = "",
  focus,
  paused = false,
}: {
  mode?: "full" | "mini";
  /** Words to show as today's gold stars. */
  highlight?: string[];
  /** Light the highlighted stars one by one (session summary). */
  ignite?: boolean;
  className?: string;
  /** Fly to this word once ready. */
  focus?: string | null;
  /** Suspend rendering while an overlay (e.g. Splash) covers the screen. */
  paused?: boolean;
}) {
  const atlas = useAtlas();
  const layout = useGalaxyLayout();
  const cards = useBookProgress(atlas.id).cards;
  const canvas = useRef<HTMLCanvasElement>(null);
  const engine = useRef<GalaxyEngine | null>(null);
  const labels = useRef<HTMLDivElement>(null);
  const pausedRef = useRef(paused);
  const syncRunRef = useRef<(() => void) | null>(null);
  const [pin, setPin] = useState<{ index: number; x: number; y: number } | null>(null);
  const label = useRef<HTMLButtonElement>(null);
  const labelPressed = useRef(false);
  const dismiss = useCallback(() => {
    const eng = engine.current;
    if (eng) {
      eng.cameraPinned = false;
      eng.hover = -1;
    }
    setPin(null);
  }, []);
  const [fallback, setFallback] = useState(false);
  const highlightSet = useMemo(() => new Set(highlight ?? []), [highlight]);

  useEffect(() => {
    pausedRef.current = paused;
    syncRunRef.current?.();
  }, [paused]);

  useEffect(() => {
    const cv = canvas.current;
    if (!cv) return;
    const eng = new GalaxyEngine(cv, layout, {
      quality: detectQuality(),
      reducedMotion: reduced(),
      autoRotate: mode === "mini" ? 0.06 : 0.025,
    });
    engine.current = eng;
    setFallback(!eng.webgl);
    eng.resize();
    if (mode === "mini") eng.cam.dist = eng.baseDist() * 1.1;
    const ro = new ResizeObserver(() => {
      if (eng.cameraPinned) dismiss();
      eng.resize();
    });
    ro.observe(cv);
    // Only animate while in viewport, tab is visible, and not paused.
    let inView = false;
    const sync = () => {
      if (inView && !document.hidden && !pausedRef.current) eng.start();
      else eng.stop();
    };
    syncRunRef.current = sync;
    const io = new IntersectionObserver(([e]) => {
      inView = e.isIntersecting;
      sync();
    });
    io.observe(cv);
    document.addEventListener("visibilitychange", sync);
    if (mode === "full") {
      eng.onFrame = () => {
        const box = labels.current;
        if (!box) return;
        const selected = eng.cameraPinned ? eng.starScreen(eng.hover) : null;
        const kids = box.children as HTMLCollectionOf<HTMLElement>;
        layout.topicCenters.forEach(([x, y, z], t) => {
          const el = kids[t];
          const p = eng.toScreen(x, y, z);
          if (!el) return;
          if (!p || (selected && Math.abs(selected.x - p.x) < 34 && Math.abs(selected.y - p.y) < 20)) {
            el.style.opacity = "0";
            return;
          }
          el.style.transform = `translate(${p.x}px, ${p.y}px) translate(-50%, -50%)`;
          el.style.opacity = String(Math.max(0, Math.min(0.9, 3.4 - p.depth)));
        });
      };
    }
    return () => {
      syncRunRef.current = null;
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", sync);
      eng.destroy();
      engine.current = null;
    };
  }, [layout, mode, dismiss]);

  // Brightness follows memory state; in ignite mode today's stars start dark.
  useEffect(() => {
    const eng = engine.current;
    if (!eng) return;
    const states = starStates(layout, cards, ignite ? undefined : highlightSet);
    if (ignite) highlightSet.forEach((id) => {
      const i = layout.index.get(id);
      if (i !== undefined) states[i] = 0;
    });
    eng.setStates(states);
  }, [layout, cards, highlightSet, ignite]);

  // Session summary: stars light up one after another, then a soft voice line.
  useEffect(() => {
    const eng = engine.current;
    if (!eng || !ignite || !highlightSet.size) return;
    const ids = [...highlightSet].filter((id) => layout.index.has(id));
    eng.frameStars(ids.map((id) => layout.index.get(id)!));
    eng.autoRotate = 0.02;
    const sfx = store.get().settings.sfx;
    const timers = ids.map((id, k) =>
      window.setTimeout(() => {
        eng.setState(layout.index.get(id)!, 3);
        if (sfx && k < 12) void cue("ignite");
      }, 1400 + k * 180),
    );
    const voice = window.setTimeout(() => sfx && void playFile("voice-galaxy-lit.mp3", 0.9), 1600 + ids.length * 180);
    return () => {
      timers.forEach(clearTimeout);
      clearTimeout(voice);
    };
  }, [ignite, highlightSet, layout]);

  useEffect(() => {
    dismiss();
    if (!focus) return;
    const i = layout.index.get(focus);
    if (i !== undefined) {
      engine.current?.flyTo(i);
      if (store.get().settings.sfx) void cue("fly");
    }
  }, [focus, layout, dismiss]);

  // First visit to the full galaxy: one quiet sentence explaining what it is.
  useEffect(() => {
    if (mode !== "full") return;
    try {
      if (localStorage.getItem("word-atlas:galaxy-hello")) return;
      localStorage.setItem("word-atlas:galaxy-hello", "1");
    } catch {
      return;
    }
    const t = window.setTimeout(() => store.get().settings.sfx && void playFile("voice-galaxy-hello.mp3", 0.9), 900);
    return () => clearTimeout(t);
  }, [mode]);

  /* ---------- interaction (full mode) ---------- */
  const drag = useRef<{ x: number; y: number; tap: boolean; pinch?: number } | null>(null);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const lastTwinkle = useRef(0);
  useLayoutEffect(() => {
    const button = label.current;
    const cv = canvas.current;
    if (!pin || !button || !cv) return;
    // Anchor to the projected star, not to the finger. Keep the word inside the map.
    const w = button.offsetWidth;
    const h = button.offsetHeight;
    const hud = cv.parentElement?.querySelector<HTMLElement>(".galaxy-hud");
    const avoidHud = hud && pin.x - w / 2 < hud.offsetLeft + hud.offsetWidth + 8;
    const minTop = avoidHud ? hud.offsetTop + hud.offsetHeight + 8 : 8;
    const top = pin.y - h - 16 >= minTop ? pin.y - h - 16 : pin.y + 16;
    const controls = cv.parentElement?.querySelector<HTMLElement>(".galaxy-controls");
    const right = controls && top < controls.offsetTop + controls.offsetHeight
      ? controls.offsetLeft - 8 : cv.clientWidth - 8;
    button.style.left = Math.max(8, Math.min(pin.x - w / 2, right - w)) + "px";
    button.style.top = top + "px";
  }, [pin]);

  useEffect(() => {
    if (!pin) return;
    const outside = (e: PointerEvent) => {
      if (e.target !== canvas.current && !label.current?.contains(e.target as Node)) dismiss();
    };
    document.addEventListener("pointerdown", outside, true);
    return () => document.removeEventListener("pointerdown", outside, true);
  }, [pin, dismiss]);

  const showEntry = (i: number) => {
    dismiss();
    engine.current?.flyTo(i);
    if (store.get().settings.sfx) void cue("fly");
    openWord(atlas.words[i].id);
  };

  const local = (e: { clientX: number; clientY: number }) => {
    const r = canvas.current!.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };

  const onMove = (e: React.PointerEvent) => {
    const eng = engine.current;
    if (!eng) return;
    const p = local(e);
    const ps = pointers.current;
    if (ps.has(e.pointerId)) {
      const prev = ps.get(e.pointerId)!;
      ps.set(e.pointerId, p);
      if (ps.size === 2) {
        const [a, b] = [...ps.values()];
        const dist = Math.hypot(a.x - b.x, a.y - b.y);
        if (dist > 0 && drag.current?.pinch) eng.cam.dist = clampDist(eng.cam.dist * (drag.current.pinch / dist));
        if (drag.current) drag.current.pinch = dist;
        return;
      }
      if (ps.size === 1 && drag.current) {
        const d = drag.current;
        if (d.tap && Math.hypot(p.x - d.x, p.y - d.y) <= 8) return;
        if (d.tap) dismiss();
        d.tap = false;
        const dx = p.x - prev.x;
        const dy = p.y - prev.y;
        eng.cam.yaw -= dx * 0.006;
        eng.cam.pitch = Math.max(0.12, Math.min(1.45, eng.cam.pitch + dy * 0.005));
      }
      return;
    }
    if (e.pointerType === "mouse" && !eng.cameraPinned) eng.hover = eng.pick(p.x, p.y);
  };

  const onDown = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    labelPressed.current = false;
    e.currentTarget.setPointerCapture(e.pointerId);
    const ps = pointers.current;
    const p = local(e);
    ps.set(e.pointerId, p);
    if (ps.size === 1) {
      drag.current = { ...p, tap: true };
    } else if (drag.current) {
      // A multi-touch gesture must stay ineligible for tapping until all fingers lift.
      dismiss();
      drag.current.tap = false;
      const [a, b] = [...ps.values()];
      drag.current.pinch = Math.hypot(a.x - b.x, a.y - b.y);
    }
  };

  const onCancel = (e: React.PointerEvent) => {
    if (!pointers.current.delete(e.pointerId)) return;
    if (drag.current) drag.current.tap = false;
    if (!pointers.current.size) drag.current = null;
  };

  const onUp = (e: React.PointerEvent) => {
    const eng = engine.current;
    const d = drag.current;
    if (!pointers.current.delete(e.pointerId) || pointers.current.size) return;
    drag.current = null;
    if (!eng || !d?.tap) return;
    const p = local(e);
    if (Math.hypot(p.x - d.x, p.y - d.y) > 8) return;
    const mouse = e.pointerType === "mouse";
    // A second tap on the marked star should still hit it in a dense cluster.
    if (pin && Math.hypot(p.x - pin.x, p.y - pin.y) <= (mouse ? 5 : 10)) {
      showEntry(pin.index);
      return;
    }
    const i = eng.pick(p.x, p.y, mouse ? 8 : 14);
    if (i < 0) {
      dismiss();
      return;
    }
    if (pin?.index === i) {
      showEntry(i);
      return;
    }
    const star = eng.starScreen(i);
    eng.cameraPinned = true;
    eng.hover = i;
    setPin({ index: i, x: star.x, y: star.y });
    const now = performance.now();
    if (store.get().settings.sfx && now - lastTwinkle.current > 400) {
      lastTwinkle.current = now;
      void cue("twinkle");
    }
  };

  const onWheel = (e: React.WheelEvent) => {
    const eng = engine.current;
    if (!eng) return;
    dismiss();
    eng.cam.dist = clampDist(eng.cam.dist * Math.exp(e.deltaY * 0.0012));
  };

  useEffect(() => {
    // Wheel zoom must not scroll the page while over the galaxy.
    const cv = canvas.current;
    if (!cv || mode !== "full") return;
    const stop = (e: WheelEvent) => e.preventDefault();
    cv.addEventListener("wheel", stop, { passive: false });
    return () => cv.removeEventListener("wheel", stop);
  }, [mode]);

  const lit = useMemo(() => layout.ids.reduce((n, id) => n + (cards[id] ? 1 : 0), 0), [layout, cards]);

  if (mode === "mini")
    return (
      <div className={`galaxy galaxy-mini ${className}`}>
        <canvas ref={canvas} aria-hidden="true" />
        {fallback && <span className="galaxy-fallback" />}
      </div>
    );

  return (
    <div className={`galaxy galaxy-full ${className}`}>
      <canvas
        ref={canvas}
        onPointerMove={onMove}
        onPointerDown={onDown}
        onPointerUp={onUp}
        onPointerCancel={onCancel}
        onLostPointerCapture={onCancel}
        onPointerLeave={() => {
          const eng = engine.current;
          if (eng && !eng.cameraPinned) eng.hover = -1;
        }}
        onWheel={onWheel}
        role="img"
        aria-label={`词汇星图：${layout.n} 颗星，已点亮 ${lit} 颗。点星星显示单词，再点单词或同一颗星查看词条，点空白处收起。`}
        tabIndex={0}
        onKeyDown={(e) => {
          const eng = engine.current;
          if (!eng) return;
          if (pin && e.key === "Enter") showEntry(pin.index);
          if (e.key === "Escape" || e.key.startsWith("Arrow") || ["+", "=", "-"].includes(e.key)) dismiss();
          if (e.key === "ArrowLeft") eng.cam.yaw -= 0.12;
          if (e.key === "ArrowRight") eng.cam.yaw += 0.12;
          if (e.key === "ArrowUp") eng.cam.pitch = Math.min(1.45, eng.cam.pitch + 0.08);
          if (e.key === "ArrowDown") eng.cam.pitch = Math.max(0.12, eng.cam.pitch - 0.08);
          if (e.key === "+" || e.key === "=") eng.cam.dist = clampDist(eng.cam.dist * 0.85);
          if (e.key === "-") eng.cam.dist = clampDist(eng.cam.dist * 1.18);
        }}
      />
      <div className="galaxy-labels" ref={labels} aria-hidden="true">
        {atlas.topics.map(([key, name], t) => (
          <span key={key} style={{ "--c": TOPIC_COLORS[t % TOPIC_COLORS.length] } as React.CSSProperties}>
            {name}
          </span>
        ))}
      </div>
      {pin && atlas.words[pin.index] && (
        <>
          <span aria-hidden="true" className="galaxy-pin" style={{ left: pin.x, top: pin.y }} />
          <button
            type="button"
            ref={label}
            className="galaxy-tip"
            aria-label={`查看 ${atlas.words[pin.index].word} 的详细词条`}
            onPointerDown={() => { labelPressed.current = true; }}
            onPointerCancel={() => { labelPressed.current = false; }}
            onClick={(e) => {
              // A touch can synthesize a click on the label it just revealed.
              // Only accept a fresh press on the label or a keyboard activation.
              if (labelPressed.current || e.detail === 0) showEntry(pin.index);
              labelPressed.current = false;
            }}
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                dismiss();
                canvas.current?.focus({ preventScroll: true });
              }
            }}
          >
            <b lang="en">{atlas.words[pin.index].word}</b>
          </button>
        </>
      )}
      <div className="galaxy-hud">
        <p>
          <b>{lit.toLocaleString()}</b> / {layout.n.toLocaleString()} 颗星已点亮
        </p>
        <ul className="galaxy-legend" aria-hidden="true">
          <li>
            <i className="lg-dust" />
            未学
          </li>
          <li>
            <i className="lg-learning" />
            学习中
          </li>
          <li>
            <i className="lg-mastered" />
            已掌握
          </li>
        </ul>
      </div>
      <div className="galaxy-controls" onClickCapture={dismiss}>
        <button className="icon-btn" onClick={() => engine.current && (engine.current.cam.dist = clampDist(engine.current.cam.dist * 0.8))} aria-label="放大">
          <Plus size={18} />
        </button>
        <button className="icon-btn" onClick={() => engine.current && (engine.current.cam.dist = clampDist(engine.current.cam.dist * 1.25))} aria-label="缩小">
          <Minus size={18} />
        </button>
        <button
          className="icon-btn"
          onClick={() => {
            engine.current?.reset();
            engine.current?.replayIntro();
            if (store.get().settings.sfx) void cue("fly");
          }}
          aria-label="回到全景"
        >
          <RotateCcw size={17} />
        </button>
        <button
          className="icon-btn"
          onClick={() => {
            const ids = Object.keys(cards);
            const pick = ids[Math.floor(Math.random() * ids.length)] ?? atlas.words[0].id;
            const i = layout.index.get(pick);
            if (i !== undefined) {
              engine.current?.flyTo(i);
              if (store.get().settings.sfx) void cue("fly");
            }
          }}
          aria-label="飞到一颗已点亮的星"
        >
          <Crosshair size={17} />
        </button>
        <button
          className="icon-btn"
          onClick={() => canvas.current && shareGalaxy(canvas.current, lit, layout.n, () => engine.current?.renderNow())}
          aria-label="分享我的星图"
        >
          <Share2 size={17} />
        </button>
      </div>
      <p className="galaxy-hint">
        {pin ? "再点单词或星星看词条 · 点空白处收起" : <>拖动旋转 · <span className="galaxy-zoom-mouse">滚轮</span><span className="galaxy-zoom-touch">双指</span>缩放 · 点星星看单词</>}
      </p>
    </div>
  );
}

const clampDist = (d: number) => Math.max(0.35, Math.min(4.2, d));
