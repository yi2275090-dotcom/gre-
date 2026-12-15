# 词光 · GRE 与雅思

## 打开网页

- [公开网页版](https://word-atlas-gre-ielts.yi2275090.chatgpt.site/) 支持直接访问。网页与词库由 Sites 托管，原版词卡图和录音优先从 jsDelivr 的固定版本加载，加载失败时可从对应的 GitHub 文件读取。
- 分享本地版时发送完整的 WordAtlas-GRE-IELTS.zip。收件人需先全部解压，再用桌面浏览器打开 WordAtlas 文件夹内的 index.html。只需保留 index.html 和 assets 文件夹的相对位置，无需运行服务器。手机建议使用公开网址。
- 在 GitHub 下载整个仓库 ZIP 时，先全部解压，再双击项目内与 `public` 同级的「词光GRE.html」。用 `node scripts/portable.mjs --in-repo` 可更新此文件。若使用单独生成在项目上一级的同名网页，请让它与 word-atlas 文件夹保持同级。
- 完整网页版在本项目目录运行 `npm run preview`，用浏览器打开 [本机网页](http://127.0.0.1:5188/)。若要修改源码，改用 `npm run dev`。只需运行其中一个服务。
- 学习记录按浏览器、网页来源和词库保存。文件版和本机网址使用不同的存储空间。切换打开方式前，可在「我的」中导出对应词库备份，再在同一词库中导入。建议长期固定使用一种打开方式。
- 双击版直接读取本地资源，无需缓存离线包。浏览器可能限制本地文件的图片导出或语音合成。分享和离线缓存建议使用完整网页版。

## 学习

在欢迎页、今日、图鉴或「我的」切换 GRE 和雅思。每个词库单独保留起点、进度、收藏、错题与复习日程。两套词库共用每日目标、发音和界面偏好。

- 顶部搜索、图鉴和星图同时查找 GRE 与雅思的 12,878 个不同词头，支持英文和中文释义。两库都有的单词合并显示，优先打开当前词库的版本。查询另一词库的单词时无需切换学习计划，标熟和收藏保存在词卡标明的词库里。
- 手机上轻点一颗星即可打开词卡，单指拖动可旋转，双指捏合可缩放。搜索另一词库独有的单词时，星图会展示该词所在的词库。清空搜索即可回到当前词库。

- 在今日的学习路线中重新测词汇量。每档随机抽 3 个词，尽量覆盖不同主题。认识、有点印象、不认识分别计 1、0.45、0。各档自评比例乘以该档实际词数后求和，得到本库的粗略掌握量。首个低于 70% 的档位为建议起点，全部达到时推荐最高档。可手动改选。起点只影响下次安排新词，低档词仍能学习。
- 在今日选择 19 个话题之一，或在图鉴按等级、主题和状态筛选。星图沿用原版的主题分区与学习状态。
- 在 GRE 搜索 benevolent。词卡按构词成分展示含义和词义演变。点击同根词文字查看详细释义、双语例句和朗读，按 Esc 返回。点击 ☆ 在星图中定位。收藏仍使用书签按钮。
- 在 GRE 搜索 pertinent。点释义下方的「GRE 语境」可直接阅读首条英汉例句。点「常用搭配」，再点带有「双语例句 ＋」的短语即可展开原句和译文。点「怎么用」查看用法和辨析，有「更多用法」的还能展开查看原卡提示。
- 「词族」列出派生词和词性。「近义」「反义」对应具体义项，不能保证在所有语境中互换。点带下划线的词可以打开本库的另一张完整词卡。切回雅思后仍显示原来的日常例句和雅思语境。

## 数据与限制

| 词库 | 词条 | 双语例句 | 构词或整词说明 | 同根词关联数（有向） |
| --- | ---: | ---: | ---: | ---: |
| GRE | 7,728 | 24,381 | 7,728 | 20,886 |
| 雅思 | 7,298 | 14,596 | 5,891 | 15,810 |

GRE 里 6,748 词有多部分拆解，980 词以单一词根或整词说明。3,588 词匹配到本库同根词。关联按词根形式、变体和释义匹配，排除常用语法词缀。未逐词人工考证，仍可能有漏配和误配。没有合适关联的词不显示同根词列表。

7,728 张 GRE 词卡各有一条「GRE 语境」，包括从词书选取的双语例句和补写的备考例句。部分句子以日常用法为主，均不标作官方真题。例句总数比上一版增加 1,584 条，保留原有例句及其录音顺序。新增例句没有原声时使用系统朗读。

GRE 共收录 17,661 组搭配，覆盖全部词卡。5,688 张卡片有可展开的搭配例句。部分搭配从词书语料提取，中文释义随原句展示。5,791 张有词族、5,913 张有近义、1,442 张有反义、4,791 张有用法提示。缺少数据的分区自动隐藏。搭配、语法提示和词义关系经过程序筛选及抽查，可能混入其他义项或不典型的搭配。

原版插画、缩略图各 7,298 张，录音 22,905 段。GRE 有 2,147 词复用对应雅思卡的原画和录音，另外 5,581 词通过释义语义匹配选用原版联想图，图下标明借用的单词。缺少原声时由浏览器或系统的英语语音朗读。主题、难度与配图含自动推断，不属于官方分级或考试预测。

## 来源和授权

- 词族、近反义和搭配补充参考 [Princeton WordNet 3.0](https://wordnet.princeton.edu/)（[许可全文](public/atlas/gre/WORDNET-LICENSE.txt)）和 [kajweb/dict](https://github.com/kajweb/dict)。借助 [Open Multilingual Wordnet](https://omwn.org/) 中的中文词义辅助匹配。句法分析用于从例句提取短语并生成部分用法提示。
- 通过 Antigravity 的 Gemini 4 Neon 辅助补写了 97 词的双语例句和用法，另对部分搭配及近反义词做了补充。其余内容结合原版词卡、词书语料和单独编写的例句整理。

- [Word Atlas](https://github.com/designfuchen/word-atlas) 以提交 030b7e2c96b09bab135fb673023156270148fbba 为基础。原作者 designfuchen，原始内容和媒体遵循 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)，代码沿用 MIT。原版雅思数据位于 data/，授权说明见 CONTENT_LICENSE.md 和 LICENSE。
- [OpenEtymology](https://github.com/openetymology/OpenEtymology) 的 GRE8000、CET4、CET6、TOEFL、TEM8 公开电子书提供词义、语素、词源和例句。依据 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) 改编。整理了字段、订正部分拼写和缺项，补写部分构词和例句。GRE 电子书有 7,723 个词头，依据文本表补入 heavy-handedness、unscrupulousness，并将截断的 entr、ing、pr 按词序推定补为 entrée、ingénue、précis。空白的 check 已补写。
- [FrequencyWords](https://github.com/hermitdave/FrequencyWords) 的 2018 英语前五万词频数据（CC BY-SA 4.0）用于估算新增词难度。语义匹配使用 [BGE-small-zh-v1.5 的 ONNX 版本](https://huggingface.co/Xenova/bge-small-zh-v1.5)，运行网页不需要模型。
- 改编词库、增补构词和词根关联按 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) 共享，原始媒体授权不变。

## 项目维护

- 使用 Node.js 和 Python 3 在本项目目录运行 `python scripts/portable_zip.py` 可重建完整离线 ZIP，默认写到上级目录。运行 `node scripts/hosted.mjs` 可生成适合静态托管的 dist-hosted。两者仅在打包时需要开发工具，学习者无需安装。

- `public/atlas/index.json` 和 `entries/` 为雅思索引及词卡，`public/atlas/gre/` 为 GRE 索引及词卡，`public/atlas/gre.json` 是完整 GRE 数据。
- 原始例句数组保持录音顺序。`ex` 中每词有且仅有一条 `context` 为 `gre` 的例句，界面置顶展示。`phraseExamples` 按短语英文原文索引完整例句。`fam` 表示词族，`morph.family` 保存能在本词库定位的同根词 ID。
- `npm test` 检查原版和新增的学习逻辑，`node scripts/verify-gre.mjs` 检查两个词库、关联目标和媒体，`npm run build` 生成可部署的 dist，`node scripts/portable.mjs` 重建上一级的双击网页。
- 如果仅复制部署版，应使用 HTTP 服务提供整个 dist 目录。若要修改词库，请同步索引、分块和整库数据，原版的 build:atlas 仅用于生成雅思原库。
