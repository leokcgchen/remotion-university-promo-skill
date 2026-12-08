# 🎬 Remotion University Promo Skill

> **高校 / 机构爆款科技美学宣传片全流程 Agent Skill**  
> 基于 **Remotion + 真实音轨 120 BPM 波形精准卡点 + 官方矢量校徽粒子汇聚 + 2/3 实拍×1/3 像素级建筑线稿 + 3:4 / 4:3 极简高清封面** 的端到端实战方法论、完整操作日志、提示词库与工程脚本。

[![Agent Skill](https://img.shields.io/badge/Agent%20Skill-Standard%20Compatible-0081CC?style=flat-square)](skills/remotion-university-promo/SKILL.md)
[![Remotion](https://img.shields.io/badge/Remotion-1080p%2060fps%20Max--Bitrate-38BDF8?style=flat-square)](https://www.remotion.dev/)
[![Audio Sync](https://img.shields.io/badge/Audio%20Sync-120%20BPM%20Beat--Locked-0EA5E9?style=flat-square)](skills/remotion-university-promo/scripts/prepare-beat-synced-bgm.mjs)
[![License: MIT](https://img.shields.io/badge/License-MIT-green?style=flat-square)](LICENSE)

---

## 📖 项目背景与核心价值

本仓库沉淀自一部真实完整交付的 **《上海对外经贸大学（SUIBE）》高能卡点形象宣传片（从 v1 探索迭代至 v7 终版，含 3:4 & 4:3 极简毛体封面与全链路磁盘归档）** 全流程实战经验，并将其抽象为可直接复用于**任意高校、科研院所或企业品牌**的标准 Agent Skill。

相比直接用文生视频或纯手工剪辑，这套代码驱动（Code-First）工作流解决了五大核心痛点：

1. **零错字、零变形**：官方矢量校徽、书法体/毛体校名、学院与专业全称全部通过 React/SVG 原生渲染，彻底告别 AI 视频/AI 生图的汉字乱码与 Logo 畸变。
2. **数学级真实卡点**：不靠手动对轨、不用干瘪合成音效，通过 Node.js DSP 直接分析真实 48 kHz 爆款参考配乐的波形波峰，精确锁定全曲第一声主重音 Drop 与尾奏情绪变奏点，实现每一拍（30 帧 @ 60fps）严丝合缝。
3. **影院级高燃视觉奇观**：内置官方 SVG 校徽粒子采样器（284 星点旋聚成徽）、Natural Earth 真实世界矢量地图生成器、C# Sobel 像素级建筑线稿提取器（实现 `2/3 校园实拍 × 1/3 天蓝工程蓝图`），以及反向星光荧光脉冲校史光轨。
4. **严格事实与品牌铁律**：内置完整的事实核查清单与审片闭环，杜绝 AI 编造不存在的校园活动/地标、杜绝随意合并独立二级学院、杜绝画面黑闷压抑与布局留白溢出。
5. **最高码率母版直出**：采用 PNG 无损逐帧管道 + H.264 CRF 8 `slow` + 320 kbps AAC 立体声输出（实测 1080p 60fps 总码率可达 **31.11 Mbps**），并同步用 Remotion `<Still>` 渲染 `1800×2400`（3:4）与 `2400×1800`（4:3）无损封面。

---

## 🏆 实战案例数据（上海对外经贸大学宣传片 v1 → v7）

| 交付维度 | 最终落地成果 |
|---|---|
| **终版主成片（v7）** | `1920×1080` · `60 fps` · **`43.05s`**（2582 帧）· 总码率 **`31.11 Mbps`**（视频 `30.80 Mbps` + 48 kHz AAC 立体声 `317 kbps`）· 体积 `159.67 MiB` |
| **迭代历程** | 历经 **26 轮真实交互**、**7 个主要大版本（v1 → v7）**，从 55.04s 舒展版无损压缩至 43.05s 黄金紧节奏版（零内容删减，仅缩短冗余静态停留帧） |
| **音频无缝延展** | 精准定位全曲真实小节第一拍（`beat[5]` = 2.72s，`env=1.000`），于 `b=41→49` 做 +8 拍（2 小节）22ms 等功率交叉淡化，经实耳听审零和声跳变 |
| **配套封面体系** | 3:4 竖版（小红书/抖音/视频号 `1800×2400`）与 4:3 横版（B 站/公众号 `2400×1800`）各输出无损 PNG + 高画质 JPG，最终定版「暗灰蒙版 + 白色官方校徽 + 官方毛体校名 + 英文全称 + 贴边阴影」极简电影感方案 |
| **工程治理** | 清理系统盘全部过渡文件与打包缓存（释放 ~1.53 GB），全部成片、封面、源码与临时目录统一收拢至 D 盘单一根目录，非覆盖式归档 |

> 📄 查看完整的逐版本迭代实录与时间线：[skills/remotion-university-promo/references/production-log.md](skills/remotion-university-promo/references/production-log.md)

---

## 🗂️ 仓库结构（符合开放 Agent Skill 规范）

```text
remotion-university-promo-skill/
├── README.md                                                # 本说明文档（完整项目导览与快速上手）
├── LICENSE                                                  # MIT 开源协议
└── skills/
    └── remotion-university-promo/                           # 可直接安装的独立 Skill 目录
        ├── SKILL.md                                         # 核心 Skill 入口（精炼工作流 + 渐进式披露索引）
        ├── references/
        │   ├── production-log.md                            # v1→v7 完整实战操作记录与时长压缩对照表
        │   ├── prompt-playbook.md                           # 高复用提示词全集（启动/分镜/提速/封面/清理）
        │   └── pitfalls-and-rules.md                        # 12 条血泪避坑指南与技术铁律（SVG/Flex/音频/渲染）
        └── scripts/
            ├── prepare-beat-synced-bgm.mjs                  # 真实音频 BPM/波峰检测 + 重拍无缝扩展 + beats.ts 生成
            ├── sample-svg-emblem-particles.mjs              # 通用官方 SVG 校徽轮廓等弧长粒子坐标采样器
            ├── generate-world-map-paths.mjs                 # Natural Earth 110m (d3-geo) 专业矢量世界地图生成器
            └── generate-arch-blueprint.ps1                  # C# Sobel 像素级品牌色建筑线稿生成器（Windows）
```

---

## ⚙️ 七阶段端到端标准制作流程

```mermaid
flowchart LR
    P1["Phase 1\n参考拆解 & 事实核查"] --> P2["Phase 2\n多渠道找图 & 视觉过审"]
    P2 --> P3["Phase 3\n真实音频重拍拼接 & 听审"]
    P3 --> P4["Phase 4\n三大资产脚本自动生成"]
    P4 --> P5["Phase 5\n9大篇章踩拍编排"]
    P5 --> P6["Phase 6\n单次打包审帧 & 最高码率渲染"]
    P6 --> P7["Phase 7\n3:4/4:3 封面 & 统一归档"]
```

### 黄金 9 幕高能踩拍架构（~43s @ 60fps, 120 BPM）

| 篇章 | 推荐时长 | 节拍数 | 招牌视觉设计与节奏要点 |
|---|---:|---:|---|
| **Act 1 · 开场三连切** | 2.72s (163f) | 5 拍 | 3 张真实地标加速切镜（含 5 帧微震 + 校徽阶梯放大），精准直撞全曲第 5 拍主重音 Drop |
| **Act 2 · 检索与高频多闪** | 4.00s (240f) | 8 拍 | 正规全称检索框 → **10 连高频校名多闪（10 帧/条，校名像素级固定正中）** → 品牌主色毛体定版 |
| **Act 3 · 学院星阵聚徽** | 5.00s (300f) | 10 拍 | 官网全部独立学院同等排布 + 专业繁星 → **284 粒子旋聚成官方校徽轮廓** → 脉冲光环显现校徽 |
| **Act 4 · 全球合作航线** | 4.00s (240f) | 8 拍 | 满高双栏（零底部留白）：左栏卡片+KPI，右栏 **Natural Earth 矢量世界地图** + 六大洲动态飞线 |
| **Act 5 · 机械翻牌里程碑** | 3.50s (210f) | 7 拍 | 5 组 3D 机械翻牌板（42 帧/组干脆连翻）+ 阶梯跃升曲线 |
| **Act 6 · 实拍 × 建筑线稿** | 4.00s (240f) | 8 拍 | 3 栋地标建筑（80 帧/栋）：**2/3 高清实拍 × 1/3 同像素精准品牌色线稿** + 发光扫描线 |
| **Act 7 · 荧光光轨校史** | 6.00s (360f) | 12 拍 | 品牌色荧光光标左向右疾驰 + 反向星光倒飞；**严格 1 拍 1 里程碑（30 帧/个）**上下交替弹出 → 镜头拉远光标落正中展全景 |
| **Act 8 · 人文活动与拼贴** | 7.00s (420f) | 14 拍 | **满屏紧贴 3 活动框（`flex: 1, gap: 10px`）**+ 3 图画廊插件 → 放大 3 列美育拼贴（1 拍切 1 焦点）→ 昼夜撕纸 → 极光扫幕 |
| **Act 9 · 校训重击与星空终幕** | 6.82s (409f) | 14 拍 | 校训四连击（30 帧/字）→ 精准踩中音乐骤停变奏 → **澄澈明亮品牌色星空**（纯白钻石星芒 + 流星 + 逐字寄语） |

---

## 💬 核心提示词速览（节选）

完整可复制的 6 大类提示词模板（含启动访谈、卡点配乐、9 幕分镜、提速精修、极简封面、磁盘归档）已整理在 **[prompt-playbook.md](skills/remotion-university-promo/references/prompt-playbook.md)**，以下为最常用的三条核心指令：

<details>
<summary><b>1. 架构级视觉纠偏（2/3 实拍 × 1/3 建筑线稿 + 学院平等 + 满屏构图）</b></summary>

```text
1. 学院页不要把几个学院随意合并，按官网核验的全部独立教学学院同等呈现，周围散布真实专业星点，后半段全部星点旋聚成官方校徽形状再显出校徽。
2. 建筑页不要用粗糙手绘 SVG，挑 3 张最美的实拍原图，基于原图只展示约 2/3 实景，右侧 1/3 无缝露出像素对齐的品牌色建筑线稿。
3. 校史页用一根发光品牌色荧光光标左向右高速推进，星光反向高速运动，8 个里程碑严格按节拍上下交替弹出，最后镜头拉远光标落于屏幕正中呈现全景。
```
</details>

<details>
<summary><b>2. 无损提速精修（不删内容，只压缩冗余停顿）</b></summary>

```text
部分画面停顿偏长不够带感，请在不删减任何已有内容与特效的前提下，将整体时长从 55 秒压缩至 43–45 秒左右，并把校园活动页左侧 3 个卡片撑满缩小间距。新版本不覆盖旧版，按最高码率（PNG 管道 + CRF 8 slow + 320k AAC）另存至 D 盘。
```
</details>

<details>
<summary><b>3. 3:4 & 4:3 极简毛体封面指令</b></summary>

```text
请用 Remotion 静态帧各生成一张 3:4（1800×2400）和 4:3（2400×1800）极简封面（两者不同但风格统一）：
1. 背景：各选一张标志性校园风景照，叠一层柔和稍微灰暗的蒙版衬托前景文字；
2. 元素：仅保留官方白色校徽、校徽同款官方白色毛体校名、以及白色官方英文全称三个元素；
3. 样式：纯白文字与校徽边缘全部加上干净立体的深色阴影。
```
</details>

---

## ⚠️ 12 条必须提前规避的血泪深坑

完整技术细节与修复代码见 **[pitfalls-and-rules.md](skills/remotion-university-promo/references/pitfalls-and-rules.md)**：

| 类别 | 高频踩坑点 | 正确做法（已验证） |
|---|---|---|
| **事实核查** | AI 自行编造不存在的校园活动/路名（如“钢琴节”） | 每条地标、活动、专业必须经官网/官微/权威报道交叉核验，区分实体与诗意意象 |
| **学院规范** | 合并多个二级学院、混用非正式简称、在学科名里硬塞颜色词 | 按官网独立学院平等呈现，统一使用正规全称与标准学科表述 |
| **音频拼接** | 仅看 50ms 波形相关性却在非重拍处截断循环，导致和声错位 | 先找真实 Bar 1 Beat 1（主重音 Drop），按 2/4/8 小节拼接并**导出 MP3 实耳听审** |
| **SVG 光束隐身** | 水平 `<line y1===y2>` 套用 `linearGradient` 在浏览器里完全消失 | 一律改用 **`<rect rx="..." fill="url(#...)" />`** 渲染水平/竖直发光光束与星轨 |
| **Flex 溢出/巨缝** | 嵌套 Flex 漏写 `minHeight: 0` 导致底部图注裁切；用 `space-between` 拉出 85px 巨缝 | 父子列统一加 `minHeight: 0` + `overflow: 'hidden'`；卡片给 **`flex: 1`** + `gap: 10px` |
| **星空黑闷** | 为突出星星把终幕压成死黑，失去品牌辨识度 | 明亮品牌色暮光渐变 + 单张实景天际线 + 高对比度纯白四角钻石星芒与流星 |
| **封面错字变形** | 用 AI 绘图生成带校徽和中文字的封面导致字形崩坏 | 直接在 Remotion 注册 `<Still>` 复用矢量校徽与高清毛体 PNG，100% 锐利无错字 |
| **渲染提速** | 每渲染一张审校图都重新 Webpack 打包耗时 15s | 先单次 `remotion bundle` 到临时目录，复用该 bundle 跑完所有审校图与正式渲染后即删 |
| **最高码率** | 默认 JPEG 帧管道导致星空/渐变出现压缩色带 | `--image-format=png --codec=h264 --crf=8 --x264-preset=slow --audio-bitrate=320k` |
| **Windows 坑** | PowerShell 策略拦截 `npm.ps1`；`ffmpeg -i` 输出到 stderr 被误报异常 | 改调 `.cmd`（`tsc.cmd` / `remotion.cmd`）；只读探针前临时放宽 `$ErrorActionPreference` |
| **视觉验收** | 盲目交付未看片成片，遗漏穿帮/裁切/音画错位 | 必须先抽审关键帧图片，再转码 540p 代理全片通看通听后交付 |
| **磁盘管理** | 旧版覆盖、临时缓存散落在 C 盘占满 1–2 GB | 所有成片/封面/源码/临时文件统一收拢到 D 盘单一根目录（`01/02/03/99`），清零 C 盘过渡文件 |

---

## 🛠️ 内置通用工程脚本

所有脚本均位于 `skills/remotion-university-promo/scripts/`，已做参数化去敏处理，可直接运行：

1. **`prepare-beat-synced-bgm.mjs`** — 提取参考视频 48 kHz 立体声、自动检测 BPM 与重拍波峰、执行 22ms 等功率无缝延展、输出试听拼接 MP3 并生成 `src/data/beats.ts`：
   ```bash
   node skills/remotion-university-promo/scripts/prepare-beat-synced-bgm.mjs \
     --input ./reference.mp4 \
     --out-wav public/audio/anthem.wav \
     --out-ts src/data/beats.ts \
     --extend-beats 8 \
     --loop-beat 41 \
     --seam-mp3 temp/seam_check.mp3
   ```
2. **`sample-svg-emblem-particles.mjs`** — 自动解析任意高校官方 SVG 校徽路径，按等弧长采样归一化粒子坐标并生成可视化预览：
   ```bash
   node skills/remotion-university-promo/scripts/sample-svg-emblem-particles.mjs \
     --svg public/assets/selected/emblem.svg \
     --out src/data/emblemPoints.ts \
     --count 280 \
     --preview temp/emblem_preview.svg
   ```
3. **`generate-world-map-paths.mjs`** — 基于 `d3-geo` + `topojson-client` + `world-atlas` 生成 Natural Earth 110m 矢量世界地图与合作节点坐标：
   ```bash
   node skills/remotion-university-promo/scripts/generate-world-map-paths.mjs --out src/data/worldMapPaths.ts
   ```
4. **`generate-arch-blueprint.ps1`** — Windows PowerShell 内嵌 C# 高速 Sobel 边缘提取器（约 0.4 秒/张 1080p），将校园实拍图转为任意品牌主色的像素对齐建筑线稿蓝图：
   ```powershell
   powershell -ExecutionPolicy Bypass -File skills/remotion-university-promo/scripts/generate-arch-blueprint.ps1 `
     -InputDir public/assets/selected -HexColor "#0081CC"
   ```

---

## 🚀 安装与使用方式

本 Skill 遵循通用 `SKILL.md` 规范，兼容 **Antigravity、Claude Code、Codex、Cursor** 等主流 Agent 平台：

### 方式一：通过 Skills CLI 一键安装（推荐）
```bash
npx skills add leokcgchen/remotion-university-promo-skill
```

### 方式二：手动复制到全局或项目 Skills 目录
```bash
git clone https://github.com/leokcgchen/remotion-university-promo-skill.git

# 1) 全局生效（Antigravity / Codex 通用 ~/.agents/skills/）
cp -r remotion-university-promo-skill/skills/remotion-university-promo ~/.agents/skills/

# 2) 或仅在当前项目生效
cp -r remotion-university-promo-skill/skills/remotion-university-promo ./.agents/skills/
```

安装完成后，在对话中直接说：
> 「使用 `remotion-university-promo` skill，参考我上传的视频，帮我为【某某大学】制作一部 45 秒 1080p 60fps 卡点宣传片和 3:4 / 4:3 极简封面。」

---

## 🙌 致谢与参考

- 动效节拍与「校名高频多闪」设计启发自开源项目 [HaoYuanxinn/tsinghua-promo-prompts](https://github.com/HaoYuanxinn/tsinghua-promo-prompts) 及抖音科技美学高校宣传片社区创作者。
- 视频编排引擎：[Remotion](https://www.remotion.dev/)；世界地图矢量数据：[Natural Earth / world-atlas](https://github.com/topojson/world-atlas)。
