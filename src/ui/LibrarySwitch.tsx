import { store, useStore } from "../store/store";

export function LibrarySwitch() {
  const library = useStore((s) => s.settings.dataset);
  return (
    <div
      className="segmented library-switch"
      role="group"
      aria-label="切换词库"
    >
      {(
        [
          ["gre", "GRE"],
          ["open", "雅思"],
        ] as const
      ).map(([dataset, name]) => (
        <button
          key={dataset}
          type="button"
          className={library === dataset ? "is-on" : ""}
          aria-pressed={library === dataset}
          onClick={() => {
            if (library !== dataset) store.settings({ dataset });
          }}
        >
          {name}
        </button>
      ))}
    </div>
  );
}
