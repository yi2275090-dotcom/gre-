import { ArrowRight, Sparkles } from "lucide-react";
import { lazy, Suspense, useState } from "react";
import { LibrarySwitch } from "../ui/LibrarySwitch";
import { useAtlas } from "../atlas/context";
import { store } from "../store/store";

const PlacementModal = lazy(() => import("../ui/PlacementModal").then((m) => ({ default: m.PlacementModal })));

const LEVELS = [
  ["A1", "入门", "从头系统学习"],
  ["A2", "基础", "巩固日常用词"],
  ["B1", "进阶", "积累常用词义"],
  ["B2", "中高", "强化学术词汇"],
  ["C1", "高级", "挑战高级词汇"],
  ["C2", "精通", "专攻冷门难词"],
];

export function Onboarding() {
  const atlas = useAtlas();
  const [level, setLevel] = useState(2);
  const [goal, setGoal] = useState(10);
  const [placementOpen, setPlacementOpen] = useState(false);
  const finish = () => store.settings({ onboarded: true, startLevel: atlas.cefr.indexOf(LEVELS[level][0]), dailyNew: goal });
  return (
    <div className="onboard" role="dialog" aria-modal="true" aria-label="欢迎">
      <div className="onboard-card">
        <img className="onboard-art" src={`${import.meta.env.BASE_URL}brand/hero.webp`} alt="" />
        <div className="onboard-body">
          <div className="library-line"><p className="eyebrow">欢迎来到词光</p><LibrarySwitch/></div>
          <h1 className="display">
            {atlas.count.toLocaleString()} 颗星，
            <br />
            等你一颗颗点亮。
          </h1>
          <fieldset>
            <legend>从哪一档开始学习？</legend>
            <div className="choice-grid">
              {LEVELS.map(([code, name, desc], i) => (
                <button key={code} type="button" className={`choice ${level === i ? "is-on" : ""}`} onClick={() => setLevel(i)} aria-pressed={level === i}>
                  <span className={`chip chip-level lv-${code}`}>{code}</span>
                  <b>{name}</b>
                  <small>{desc}</small>
                </button>
              ))}
            </div>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => setPlacementOpen(true)}
              style={{ width: "100%", height: 40, fontSize: 13.5 }}
            >
              <Sparkles size={15} /> 不确定等级？2 分钟测一下
            </button>
          </fieldset>
          <fieldset>
            <legend>每天点亮几颗新星？</legend>
            <div className="segmented segmented-wide">
              {[5, 10, 15, 20].map((n) => (
                <button key={n} type="button" className={goal === n ? "is-on" : ""} onClick={() => setGoal(n)} aria-pressed={goal === n}>
                  {n} 颗{n === 10 ? " · 推荐" : ""}
                </button>
              ))}
            </div>
          </fieldset>
          <button type="button" className="btn btn-primary btn-xl" onClick={finish}>
            出发 <ArrowRight size={20} />
          </button>
          <p className="muted">不用注册。进度只留在这台设备上，随时可以在「我的」里修改。</p>
        </div>
      </div>
      {placementOpen && (
        <Suspense fallback={null}>
          <PlacementModal
            open={placementOpen}
            onClose={() => setPlacementOpen(false)}
            onApplied={() => store.settings({ dailyNew: goal })}
          />
        </Suspense>
      )}
    </div>
  );
}
