"""给 index.html 引用的本地 CSS / JS / 数据文件加上内容版本号（?v=文件哈希前 8 位）。

文件内容一变，网址就变，浏览器不会再用旧缓存；内容没变则网址不变，缓存照常生效。
- style.css、main.js：直接改 index.html 里的 href / src
- map.js、data/rail.js：它们是被 main.js、map.js 用 import 引入的，
  用 <script type="importmap"> 把 "./map.js" 映射到带版本号的地址

用法：python3 tools/stamp.py   （.githooks/pre-commit 会在每次提交前自动运行）
"""
import hashlib
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
HTML = ROOT / 'index.html'


def ver(rel):
    return hashlib.sha256((ROOT / rel).read_bytes()).hexdigest()[:8]


html = HTML.read_text()
orig = html

for rel, attr in (('style.css', 'href'), ('main.js', 'src')):
    html, n = re.subn(rf'{attr}="{re.escape(rel)}(\?v=[0-9a-f]+)?"', f'{attr}="{rel}?v={ver(rel)}"', html)
    assert n == 1, f'{rel}: 找到 {n} 处引用'

imports = {f'./{rel}': f'./{rel}?v={ver(rel)}' for rel in ('map.js', 'data/rail.js')}
block = ('<script type="importmap">'
         + json.dumps({'imports': imports}, ensure_ascii=False)
         + '</script>')
if '<script type="importmap">' in html:
    html = re.sub(r'<script type="importmap">.*?</script>', block, html, flags=re.S)
else:
    html = html.replace('<link rel="stylesheet" href="style.css', block + '\n<link rel="stylesheet" href="style.css', 1)

if html != orig:
    HTML.write_text(html)
    print('index.html 版本号已更新')
else:
    print('版本号无变化')
