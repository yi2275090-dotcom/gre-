"""Create a redistributable offline website using only the public learning material."""
from __future__ import annotations
import base64
import json
from pathlib import Path
import subprocess
import sys
import tempfile
from zipfile import ZipFile, ZIP_DEFLATED

ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / "public"
OUT = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else ROOT.parent / "WordAtlas-GRE-IELTS.zip"
NAME = "WordAtlas/"
LIMIT = 384 * 1024

GUIDE = """词光 · GRE 与雅思词根星图

1. 先完整解压 ZIP，再进入 WordAtlas 文件夹。不要在压缩包预览窗口内打开。
2. 双击 index.html，用桌面版 Chrome 或 Edge 打开。无需登录、安装程序或启动服务器。
3. 将 index.html 与 assets 文件夹放在一起。分享给朋友时请发送整个 ZIP。
4. 在首页选择 GRE 或雅思。到「图鉴」搜索 pertinent，打开词卡可查看构词、语境、搭配和用法。点同根词看释义，点 ☆ 在星图定位。
5. 词库、插画和原版录音都已放在本地。没有配套录音的条目会尝试使用系统语音，离线朗读取决于设备是否装有英语语音。
6. 学习记录保存在当前浏览器。移动文件夹、更换设备或切换到公开网址前，请到「我的」导出学习记录，换到对应词库后再导入。
7. 手机请优先用公开网页。系统的文件预览器可能无法运行本地网页脚本。

原版 Word Atlas contributors — CC BY 4.0
https://github.com/designfuchen/word-atlas
https://creativecommons.org/licenses/by/4.0/
新增 GRE 与雅思双词库切换、词根关联、语境例句、用法提示与本地打包。改编词库按 CC BY-SA 4.0 共享。
详细数据来源和授权见 licenses 文件夹。词条与关联含自动匹配及辅助生成内容，供学习参考。
"""

def js(value):
    return json.dumps(value, separators=(",", ":"),ensure_ascii=True)

def pack_media(z):
    catalog = {}
    group = {}
    count = 0
    def finish():
        nonlocal count
        if not group: return
        # An external classic script works on file:// without file fetch or CORS.
        z.writestr(NAME + f"assets/media/{count}.js", "document.currentScript.atlasBatch="+js(group)+";")
        group.clear()
        count += 1

    order = {word[0]:i for i,word in enumerate(json.loads((PUBLIC / "atlas/index.json").read_text("utf-8"))["words"])}
    for directory in ["thumb","img","audio/uk","audio/us","audio/ex","audio/ex2"]:
        size = 0
        picture = directory in ["thumb", "img"]
        prefix = "data:image/webp;base64," if picture else "data:audio/mpeg;base64,"
        for f in sorted((PUBLIC/"atlas"/directory).glob("*.webp" if picture else "*.mp3"),key=lambda p:order[p.stem]):
            binary = f.read_bytes()
            if size and size + len(binary) > LIMIT:
                finish()
                size = 0
            path = "./assets/" + f.relative_to(PUBLIC).as_posix()
            assert path not in catalog
            catalog[path] = count
            group[path] = prefix + base64.b64encode(binary).decode("ascii")
            size += len(binary)
        finish()
    assert len(catalog)==37501, len(catalog)
    z.writestr(NAME+"assets/catalog.js","window.atlasMedia="+js(catalog)+";")
    print(f"{len(catalog)} media files / {count} groups",flush=True)

def package(dst):
    with tempfile.TemporaryDirectory(dir=dst.parent) as directory:
        index=Path(directory)/"index.html"
        subprocess.run(["node","scripts/portable.mjs","--share",str(index)],cwd=ROOT,check=True)
        with ZipFile(dst,"w",compression=ZIP_DEFLATED,compresslevel=3) as z:
            z.write(index,NAME+"index.html")
            z.writestr(NAME+"README.txt",GUIDE.replace("\n","\r\n").encode("utf-8-sig"))
            for f in [PUBLIC/"favicon.svg",PUBLIC/"atlas/gre.json",PUBLIC/"atlas/gre/WORDNET-LICENSE.txt",*(PUBLIC/"brand").glob("*.webp")]:
                z.write(f,NAME+"assets/"+f.relative_to(PUBLIC).as_posix())
            for f in ["LICENSE","CONTENT_LICENSE.md","GRE版说明.md"]:
                z.write(ROOT/f,NAME+"licenses/"+f)
            for module in ["react","react-dom","scheduler","lucide-react","ts-fsrs","@fontsource-variable/fraunces"]:
                z.write(ROOT/"node_modules"/module/"LICENSE",NAME+"licenses/"+module.split("/")[-1]+".txt")
            pack_media(z)
    print("ZIP ready",dst.name,dst.stat().st_size,flush=True)

if __name__=="__main__":
    package(OUT)
