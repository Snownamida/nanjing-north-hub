# 南京北枢纽改造慢慢讲

把一段 96 秒的“南京北枢纽普速系统改造”动画（小红书「纵横金陵」）拆开、放慢，补上背景知识的滚动讲解页。

纯静态页面，无需构建。ES module 需要通过 HTTP 打开：

```bash
python3 -m http.server 5179
```

然后访问 http://localhost:5179 。

- `index.html`：全部讲解文字、时间线、资料来源
- `map.js`：Leaflet 真实地图（卫星底图），点位、标签与列车动画
- `data/rail.js`：由 `tools/build_data.py` 从 OpenStreetMap 生成的线路分组与列车路线（`python3 tools/build_data.py --fetch` 重新下载）
- `main.js`：每一步对应的地图状态和视野、滚动驱动、↑↓ 键翻页、名词小词典（自动标注生词）
- `tools/stamp.py`：**每次提交前运行**，给 index.html 里的 CSS/JS/数据加内容版本号（`?v=哈希`，模块经 import map 映射），避免浏览器用旧缓存
- `style.css`：样式（桌面左文右图，手机图在顶部）

线路数据 © OpenStreetMap 贡献者（ODbL）；卫星影像 © Esri。
