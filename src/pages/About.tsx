import { ArrowUpRight, Database, Github, Heart } from "lucide-react";
import { useAtlas } from "../atlas/context";
import { REPO_URL } from "../config";

const BASE = import.meta.env.BASE_URL;

export function About() {
  const atlas = useAtlas();
  return (
    <div className="page about">
      <header className="about-hero">
        <img src={`${BASE}brand/og.webp`} alt="" />
        <div>
          <p className="eyebrow">关于词光</p>
          <h1 className="display">读懂词根，点亮星图。</h1>
          <p className="lede">
            这片星图收录 {atlas.count.toLocaleString()} 个{atlas.id==="word-atlas-gre"?" GRE ":"雅思"}词条。看构词、读词源，点同根词查看双语例句，点 ☆ 飞到它的星星。学会一个，就在你的星图上点亮一颗星。
          </p>
          <p className="lede">代码来自 Word Atlas（MIT）。原版插画、录音和重合词资料由 designfuchen 提供（CC BY 4.0）。GRE 词条及雅思构词补充改编自 <a className="link" href="https://github.com/openetymology/OpenEtymology">OpenEtymology</a> 系列词书与 FrequencyWords 词频数据，改编数据按 <a className="link" href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a> 共享。</p>
          <div className="about-actions">
            <a className="btn btn-primary" href={REPO_URL} target="_blank" rel="noreferrer">
              <Github size={18} /> 在 GitHub 上查看
            </a>
            <a className="btn btn-ghost" href={`${BASE}atlas/gre.json`} download="gre.json">
              <Database size={18} /> GRE 词库 JSON
            </a>
            <a className="btn btn-ghost" href={`${REPO_URL}/tree/main/data`} target="_blank" rel="noreferrer">雅思原库 JSON / CSV</a>
          </div>
        </div>
      </header>

      <div className="about-grid">
        <section className="panel">
          <h3 className="eyebrow">为什么记得住</h3>
          <ul className="feature-list">
            <li>
              <b>先看见。</b>重合词沿用原画，其他词借用相关场景辅助联想。无录音时使用设备语音。
            </li>
            <li>
              <b>再想起。</b>选义、看图补句、听音辨词、拼写，从认得走到会写。
            </li>
            <li>
              <b>刚好在快忘时重逢。</b>FSRS 是新版 Anki 用的开源记忆算法，只在你快要遗忘时安排复习。
            </li>
            <li>
              <b>分数诚实。</b>只算第一次作答。答错的词会换个题型再见一面，但不会抬高正确率。
            </li>
            <li>
              <b>进度只属于你。</b>没有账号，没有服务器，数据存在你的浏览器里，随时能导出。
            </li>
          </ul>
        </section>

        <section className="panel">
          <h3 className="eyebrow">快捷键</h3>
          <dl className="keys">
            <div>
              <dt>
                <kbd>⌘</kbd>
                <kbd>K</kbd> 或 <kbd>/</kbd>
              </dt>
              <dd>搜索任何词</dd>
            </div>
            <div>
              <dt>
                <kbd>1</kbd>–<kbd>4</kbd>
              </dt>
              <dd>选择答案</dd>
            </div>
            <div>
              <dt>
                <kbd>Enter</kbd>
              </dt>
              <dd>确认 / 继续</dd>
            </div>
            <div>
              <dt>
                <kbd>←</kbd> <kbd>→</kbd>
              </dt>
              <dd>词卡里切换上一个、下一个</dd>
            </div>
            <div>
              <dt>
                <kbd>Esc</kbd>
              </dt>
              <dd>关闭弹窗</dd>
            </div>
          </dl>
        </section>

        <section className="panel">
          <h3 className="eyebrow">内容从哪里来</h3>
          <p className="muted">
            释义、例句、搭配和提示由大语言模型按统一的词典规范重新撰写；插画由图像模型按统一画风逐词绘制；发音和朗读由 ElevenLabs 合成（已有音频使用英音 Alice / 美音 Sarah，2026 年起新增与更新音频使用替代声线英音 Alicia / 美音 Talia）。所有内容都经过结构和一致性的自动校验，但没有逐条人工审校。看到错的地方，欢迎在 GitHub 提 Issue，或者直接改数据提 PR。
          </p>
          <p className="muted">GRE 语境收录词书例句和补写练习，均用于备考，不代表官方真题。点击带「双语例句」的搭配可展开用法。词族包括派生词，同根词按主要词根关联。近义、反义会随义项变化。</p>
          <p className="muted">
            搭配与词义关系参考 <a className="link" href="https://github.com/kajweb/dict">kajweb/dict</a> 和
            <a className="link" href={`${BASE}atlas/gre/WORDNET-LICENSE.txt`}> Princeton WordNet 3.0</a>，
            部分例句及用法由 Gemini 4 Neon 辅助补写。分级与主题含估算，构词拆分及同根关联供助记参考，尚未逐词人工审校。
          </p>
        </section>

        <section className="panel">
          <h3 className="eyebrow">给开发者</h3>
          <p className="muted">
            <code>data/word-atlas.json</code> 和 <code>.csv</code> 是完整词库；<code>public/atlas</code> 里是网页用的分块数据、插画和音频。拿去做 Anki 牌组、背词小程序、浏览器插件，或者 AI 应用的评测集，署名即可。
          </p>
          <a className="link" href={`${REPO_URL}#readme`} target="_blank" rel="noreferrer">
            阅读文档 <ArrowUpRight size={14} />
          </a>
        </section>
      </div>
      <p className="colophon">
        <Heart size={14} /> 做给每一个在背单词的人。
      </p>
    </div>
  );
}
