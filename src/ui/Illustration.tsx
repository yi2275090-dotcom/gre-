import { useEffect, useRef, useState } from "react";
import { isPacked, resolveMedia } from "../lib/portableMedia";

const HUES = ["#C4573A", "#7F9B77", "#D9A03A", "#5F7FA3", "#A86B8C", "#4E7C76"];

/** Square illustration with a typographic plate as an intentional fallback. */
export function Illustration({
  src,
  word,
  topic = 0,
  className = "",
  eager = false,
  alt,
}: {
  src: string | null;
  word: string;
  topic?: number;
  className?: string;
  eager?: boolean;
  alt?: string;
}) {
  const [state, setState] = useState<"loading" | "ok" | "error">("loading");
  const figure = useRef<HTMLElement>(null);
  const [image, setImage] = useState<{ path: string; url: string } | null>(
    null,
  );
  useEffect(() => {
    if (!isPacked(src)) return;
    let active = true;
    function load(path: string) {
      void resolveMedia(path).then((url) => {
        if (!active) return;
        if (url) setImage({ path, url });
        else setState("error");
      });
    }
    if (eager || typeof IntersectionObserver === "undefined") {
      load(src);
      return () => {
        active = false;
      };
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((item) => item.isIntersecting)) {
          observer.disconnect();
          load(src);
        }
      },
      { rootMargin: "400px" },
    );
    observer.observe(figure.current!);
    return () => {
      active = false;
      observer.disconnect();
    };
  }, [src, eager]);
  const [prevSrc, setPrevSrc] = useState(src);
  if (src !== prevSrc) {
    setPrevSrc(src);
    setState("loading");
  }
  const showImg = src && state !== "error";
  const imageUrl = isPacked(src)
    ? image?.path === src
      ? image.url
      : undefined
    : src;
  return (
    <figure
      ref={figure}
      className={`illo ${showImg && state === "ok" ? "is-loaded" : ""} ${className}`}
    >
      {showImg ? (
        <img
          src={imageUrl ?? undefined}
          alt={alt ?? ""}
          loading={eager ? "eager" : "lazy"}
          decoding="async"
          draggable={false}
          onLoad={() => setState("ok")}
          onError={(event) => {
            const node = event.currentTarget;
            const mirror =
              "https://cdn.jsdelivr.net/gh/designfuchen/word-atlas@";
            if (node.src.startsWith(mirror)) {
              node.src = node.src.replace(
                mirror,
                "https://raw.githubusercontent.com/designfuchen/word-atlas/",
              );
              return;
            }
            setState("error");
          }}
        />
      ) : (
        <div
          className="plate"
          style={
            {
              "--hue": HUES[topic % HUES.length],
              "--len": Math.max(4, word.length),
            } as React.CSSProperties
          }
          aria-hidden="true"
        >
          <span className="plate-initial">{word.slice(0, 1)}</span>
          <span className="plate-word">{word}</span>
          <i className="plate-rule" />
        </div>
      )}
    </figure>
  );
}
