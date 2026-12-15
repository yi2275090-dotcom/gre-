# 词光 · GRE 与雅思词根星图

[打开网页版](https://word-atlas-gre-ielts.yi2275090.chatgpt.site/) · [直接进入星图](https://word-atlas-gre-ielts.yi2275090.chatgpt.site/#/atlas?view=galaxy) · [下载电脑版 ZIP](https://github.com/yi2275090-dotcom/gre-/archive/refs/heads/main.zip) · [词库与使用说明](GRE版说明.md)

在同一个搜索框查 **7,728 个 GRE 词条和 7,298 个雅思词条**。支持输入英文或中文释义，合并后共 12,878 个不同词头。两库都有的单词优先显示当前词库的版本。学习计划、复习进度和收藏按词库分别保存。

## 试试看

- 轻点星星，旁边会显示英文单词。再点单词或同一颗星查看详细词条，点空白处收起。单指拖动旋转星图，双指捏合缩放。
- 搜索 **benevolent**，查看各个构词成分怎样组成词义。点同根词查看详细释义与双语例句，点 ☆ 飞到对应的星星。
- 搜索 **pertinent**，查看 GRE 语境、搭配和用法。词族、近义词和反义词在有对应数据时显示。
- 在「今日」测词汇量、选择起点或按话题学习。在「我的」导出学习记录，换设备或打开方式后可在对应词库中导入。

## 在电脑上运行

1. [下载整个 ZIP](https://github.com/yi2275090-dotcom/gre-/archive/refs/heads/main.zip)，包含完整插画和录音，文件较大。
2. 完整解压，双击文件夹里的 **词光GRE.html**，用桌面浏览器打开。请保留旁边的 `public` 文件夹。无需安装开发工具。
3. 手机上推荐直接使用[网页版](https://word-atlas-gre-ielts.yi2275090.chatgpt.site/)。学习进度保存在当前设备的浏览器中。

## 修改源码

安装 Node.js 22 或 24 和 Git，然后运行以下命令。

```sh
git clone https://github.com/yi2275090-dotcom/gre-.git word-atlas
cd word-atlas
npm ci
npm run dev
```

打开 [本机网页](http://127.0.0.1:5188/)。修改源码或词库后，运行 `node scripts/portable.mjs --in-repo` 更新仓库内的「词光GRE.html」。不加参数时，脚本会将网页写到项目上一级，并引用当前目录名。

要制作可分享的离线包，请在项目目录执行 `python scripts/portable_zip.py`（需要 Python 3，Windows 也可使用 `py -3 scripts/portable_zip.py`）。完整解压生成的 `WordAtlas-GRE-IELTS.zip`，用桌面浏览器打开 `WordAtlas/index.html`。接收者无需安装开发工具。

## 测试和构建

```sh
npm test
npm run check:atlas
node scripts/verify-gre.mjs
npm run build
```

本地服务运行时，可以用已安装的 Chrome 执行 `node e2e/galaxy-touch.spec.mjs` 和 `node e2e/catalog.spec.mjs` 来验证触屏操作与跨词库搜索。

## 来源与授权

基于 designfuchen 的 [Word Atlas](https://github.com/designfuchen/word-atlas/tree/030b7e2c96b09bab135fb673023156270148fbba) 改编，保留原版星图、插画、录音和学习功能，并增加 GRE 词库、构词说明、同根词、多词库搜索和离线打包。可查阅[原版说明](README.upstream.md)。

- 代码沿用 [MIT](LICENSE)。原始词库与媒体由 Word Atlas contributors 提供，遵循 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。
- 改编词库、增补构词及词根关联遵循 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)。完整来源、修改说明与数据覆盖范围见 [GRE 版说明](GRE版说明.md) 和 [内容授权](CONTENT_LICENSE.md)。
- 部分构词关联、例句、难度与配图含自动匹配或辅助生成内容，供备考参考。词表及例句均非考试机构官方发布。
