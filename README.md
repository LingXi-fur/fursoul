<div align="center">

# 🧬 FurSoul · 兽魂图谱实验室 & 兽聚破冰大转盘

**零框架 · 零运行时依赖 · 本地生成的兽圈互动实验室**
12 题测出你的 16 型灵魂物种、双人 CP 兽魂契合度鉴定、1080p 高清鉴定海报导出、以及兽聚拍毛 Pose & 面基破冰霓虹转盘 ✨

[![立即体验](https://img.shields.io/badge/🌐_在线秒开体验-FurSoul-f59e0b?style=for-the-badge)](https://lingxi-fur.github.io/fursoul/)
[![反馈许愿](https://img.shields.io/badge/💬_免登录反馈_/_许愿新物种-点击直达-ec4899?style=for-the-badge)](https://lingxi-fur.github.io/?app=fursoul#feedback)
[![LingXi总站](https://img.shields.io/badge/🐾_全部开源项目总站-LingXi_Furry-111827?style=for-the-badge)](https://lingxi-fur.github.io/)

</div>

## v1.1 [现场拍照助手](https://lingxi-fur.github.io/fursoul/#pose)

- 共 24 条动作，分别为单人、双人和多人写了动作与机位提示。默认无接触，可以选「坐着能做」。若想做接触动作，请先确认所有人同意。
- 每轮抽完再开始下一轮。减少动态效果时直接显示结果。复制筛选链接只保留人数、坐姿和接触偏好。
- 合适的动作可以加入拍摄清单，拍完打勾。离开页面前可复制清单或存为 TXT，后续仍可对照机位提示。

---

## ✨ 四大核心玩法（100% 浏览器本地零上传）

1. **🧬 16 型兽魂图谱实验室（12 题情景测试）**
   - 围绕兽聚逛展、出毛互动、约稿脑洞与夜场节奏设计 12 道圈内共鸣情景题，基于 **4 维兽魂光谱（社牛/慢热 · 贴贴/酷盖 · 奇幻/自然 · 整活/稳重）** 精准推演 16 种原创灵魂物种（霓虹星狐、云绒雪豹、星穹辉光龙、团子小熊猫、浪潮鲨狼、玄月黑猫等）。
   - 生成个性化 **六维雷达图 + 兽聚出没点 + 天命共振物种**，支持自定义毛名并 **一键导出 1080×1560 高清 PNG 鉴定海报**（小红书/QQ 群晒图绝配）与 **免后端 `#r=...` 专属分享链接**。
2. **💞 双人兽魂 CP / 兽聚搭子契合度鉴定**
   - 支持直接粘贴好友的 `#r=...` 分享链接或 4 位代码（如 `SHMW`）自动识别，对称推演契合度百分比、专属称号与 **3 条兽聚同框必做清单**，支持导出 **1080×1350 双人认证海报 PNG**。
3. **🎡 兽聚破冰 & 拍毛 Pose 霓虹转盘**
   - 内置 4 套兽圈专属题库：**📸 毛摄拍毛 Pose 库**、**🐾 面基破冰挑战**、**🎨 画师兽设盲盒**、**🍜 散场干饭决定器**，支持随时编辑自定义选项。
   - 选择直接抽取或动画转盘，默认静音。自定义题库每行一条，2–36 个不同选项。另有兽设灵感盲盒。
4. **📖 16 物种完整图鉴**
   - 一览全部 16 种兽魂原型与稀有度，点击即可直接查看档案或参与双人契合度配对。

---

## ⚡ 极致轻量化架构

- `"dependencies": {}` — **零运行时依赖**，无前端重框架负担，纯 TypeScript + 原生 Canvas 2D + SVG + Web Audio API。
- **零服务器、零追踪**：所有测算、海报渲染与分享链接编解码全部在本地内存瞬时完成。

## 💻 本地开发

```bash
npm install
npm test       # Vitest 单元测试
npm run build  # tsc 严格类型检查 + Vite 生产打包
```

## 💬 反馈与共建

- 没有 GitHub 账号？直接打开 [统一免登录反馈与许愿中心](https://lingxi-fur.github.io/?app=fursoul#feedback)
- 有 GitHub 账号？欢迎前往 [Discussions 晒海报交流区](https://github.com/LingXi-fur/fursoul/discussions) 或提交 [Issue 许愿新物种/新题库](https://github.com/LingXi-fur/fursoul/issues/new/choose)！
- 📄 MIT License
