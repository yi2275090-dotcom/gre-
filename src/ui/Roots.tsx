import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { useAtlas, useEntry } from "../atlas/context";
import type { Entry, WordRef, Morphology } from "../atlas/types";
import { go } from "../lib/router";
import { displayExamples } from "../lib/examples";
import { useStore } from "../store/store";
import { Speak } from "./Speak";
import "../styles/roots.css";

function Flight({ target }: { target: WordRef }) {
  const label = "飞到 " + target.word + " 的星星";
  return (
    <button
      className="root-flight"
      type="button"
      title={label}
      aria-label={label}
      onClick={() => go({ page: "atlas", view: "galaxy", q: target.word })}
    >
      ☆
    </button>
  );
}

function Formation({ data, gloss }: { data: Morphology; gloss: string }) {
  return (
    <>
      <div className="morph-parts">
        {data.parts.map(([part, meaning, note], i) => (
          <div key={i} className="morph-group">
            {i > 0 && <span aria-hidden="true">+</span>}
            <div
              className={data.roots.includes(i) ? "morph-main" : ""}
              title={note || undefined}
            >
              <b lang="en">{part}</b>
              <small>{meaning}</small>
            </div>
          </div>
        ))}
      </div>
      {data.parts.length > 1 && (
        <p className="morph-gloss">
          <span aria-hidden="true">→</span> {gloss}
        </p>
      )}
      <p className="morph-history">{data.history}</p>
    </>
  );
}

function Relative({ target, close }: { target: WordRef; close: () => void }) {
  const atlas = useAtlas();
  const { entry, error } = useEntry(target.id);
  const accent = useStore((s) => s.settings.accent);
  const modal = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const node = modal.current!;
    node.showModal();
    return () => node.close();
  }, []);
  return createPortal(
    <dialog
      ref={modal}
      aria-label={target.word + " 同根词详情"}
      className="relative-dialog"
      onCancel={close}
      onKeyDown={(e) => e.stopPropagation()}
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <div className="relative-content">
        <header>
          <h2 lang="en">{target.word}</h2>
          <Flight target={target} />
          <button
            type="button"
            className="icon-btn"
            aria-label="关闭同根词详情"
            onClick={close}
          >
            <X size={19} />
          </button>
        </header>
        {entry ? (
          <>
            <Speak
              url={atlas.audio(entry, accent)}
              accent={accent}
              text={entry.w}
              size="sm"
              label={accent === "us" && entry.us ? entry.us : entry.uk}
            />
            <ol className="senses">
              {entry.senses.map((s, i) => (
                <li key={i}>
                  <span className="pos">{s.pos}</span>
                  <span className="zh">{s.zh}</span>
                  {s.en && (
                    <span className="en" lang="en">
                      {s.en}
                    </span>
                  )}
                </li>
              ))}
            </ol>
            {entry.morph && (
              <Formation data={entry.morph} gloss={entry.senses[0].zh} />
            )}
            <section className="block">
              <h3 className="eyebrow">双语例句</h3>
              <ul className="examples">
                {displayExamples(entry.ex).map(
                  ({ example: pair, index: i }) => (
                    <li key={i}>
                      {pair.context === "gre" && (
                        <span className="ex-tag is-gre">GRE 语境</span>
                      )}
                      <p className="ex-en" lang="en">
                        {pair.en}
                        <Speak
                          size="sm"
                          className="ex-speak"
                          accent={accent}
                          text={pair.en}
                          url={
                            i < 2
                              ? atlas.audio(entry, i === 0 ? "ex" : "ex2")
                              : null
                          }
                        />
                      </p>
                      <p className="ex-zh">{pair.zh}</p>
                    </li>
                  ),
                )}
              </ul>
            </section>
          </>
        ) : error ? (
          <p role="alert">{error}</p>
        ) : (
          <span className="spinner" />
        )}
      </div>
    </dialog>,
    document.body,
  );
}

export function Roots({ entry }: { entry: Entry }) {
  const atlas = useAtlas();
  const [selected, setSelected] = useState<WordRef | null>(null);
  const [expanded, setExpanded] = useState(false);
  const data = entry.morph;
  if (!data) return null;
  const related = data.family.flatMap((id) => atlas.byId.get(id) ?? []);
  const self = atlas.byId.get(entry.id);
  return (
    <section className="block roots" aria-label="单词构词">
      <div className="roots-heading">
        <h3 className="eyebrow">
          {data.parts.length === 1 ? "整词与词源" : "构词与词源"}
        </h3>
        {self && <Flight target={self} />}
      </div>
      <Formation data={data} gloss={entry.senses[0].zh} />
      {!!related.length && (
        <div className="root-family">
          <h3 className="eyebrow">
            同根词 <small>{related.length}</small>
          </h3>
          {(expanded ? related : related.slice(0, 4)).map((w) => (
            <div className="relative-row" key={w.id}>
              <button
                type="button"
                className="relative-open"
                aria-label={"查看 " + w.word + " 的释义和例句"}
                aria-haspopup="dialog"
                onClick={() => setSelected(w)}
              >
                <span lang="en">
                  <b>{w.word}</b> <small>{w.split}</small>
                </span>
                <span>{w.zh}</span>
              </button>
              <Flight target={w} />
            </div>
          ))}
          {related.length > 4 && (
            <button
              className="link root-more"
              type="button"
              aria-expanded={expanded}
              onClick={() => setExpanded((x) => !x)}
            >
              {expanded
                ? "收起"
                : "查看其余 " + (related.length - 4) + " 个同根词"}
            </button>
          )}
        </div>
      )}
      {selected && (
        <Relative target={selected} close={() => setSelected(null)} />
      )}
    </section>
  );
}
