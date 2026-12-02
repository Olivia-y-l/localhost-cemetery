# 🪦 Localhost Cemetery

**项目不会死，只是不再有人提交。**

一个真正可以走进去的像素风本地项目墓地：打开一个目录，每个 Git 仓库都会变成一块墓碑。点开墓碑，能看到它最后一次提交、代码规模、依赖、健康状态和墓志铭。同一套扫描器还带一个零依赖 Node CLI，可以生成可分享的 HTML 报告。

<img src="docs/desktop.png" width="1100" alt="Localhost Cemetery 桌面墓地" />

<sub>截图使用示例数据。</sub>

## 桌面墓地

这不是在背景图上摆一排卡片，而是一个可以探索的场景：

- 每个仓库都是场景里的一块墓碑，整片墓园可以拖动、缩放。
- 活跃、休眠、失联、入土、未出生、手动封存的项目拥有不同的石材颜色、墓碑装饰和状态灯。
- 点击墓碑查看最后提交、代码规模、依赖数量、提交/文件数、健康状态、存活时间、分支、仓库体积和一句墓志铭。
- 底部按状态筛选，顶部统计和筛选计数实时更新。
- 拖动平移，滚轮或 `+ / −` 缩放，按 `FIT`（或 `0` / `F`）适应窗口。缩到最小时会停在画面边缘，不会出现黑底。
- 项目多时墓园会用额外的像素草地板块向下延伸，而不是硬塞进一个视口；继续向下拖可以查看后面的墓碑。
- 随时重新扫描当前目录，或换一个目录。
- 搜索项目名、路径、语言、标签和备注；收藏项目并只看收藏。
- 给项目加标签和个人备注，保存在本地。
- 支持多个扫描目录，并可在“扫描目录”弹窗中增删。
- 详情面板分为档案、最近 12 个月时间线和标签备注三个页签。
- 重复检测综合名称、remote 和共同根提交，只做标记，不删除。
- 复活诊断只读检查 Git、依赖目录、入口文件和 README 启动命令，不会安装或执行任何东西。
- 可以手动封存项目；封存状态保存在本地，重启后还在。不会删除任何东西。
- 多只幽灵、猫、鸭子路牌和忽明忽暗的路灯让墓园不至于太安静，偶尔还会说两句话。
- 年度报告汇总新墓碑、提交、代码行、最长寿项目和主要语言。

### 运行桌面版

```bash
git clone https://github.com/Olivia-y-l/localhost-cemetery.git
cd localhost-cemetery/desktop
npm install
npm start
```

首次安装后，也可以在仓库根目录运行：

```bash
npm run desktop
```

不想用文件夹选择器，直接指定目录：

```bash
cd desktop
npm start -- --root "D:\projects"
```

上次扫描的目录会被记住。CLI 需要 Node 18+；Electron 自带运行时。

### 构建 Windows 安装包

```bash
cd desktop
npm install
npm run dist
```

会在 `desktop/dist/` 生成未签名的 NSIS 安装器和免安装便携版：

```text
Localhost Cemetery Setup 0.9.1.exe
Localhost Cemetery 0.9.1.exe
```

便携版双击即可运行；安装器可以选择安装目录，并创建桌面和开始菜单快捷方式。因为没有代码签名，Windows SmartScreen 可能提示未知发布者。

## CLI 与 HTML 报告

桌面版和 CLI 共用同一套扫描器。CLI 没有运行时依赖。

```bash
npm link
cemetery ~/dev
```

不安装直接运行：

```bash
node bin/cemetery.js --help
```

```bash
# 扫描当前目录
cemetery

# 扫深一点
cemetery ~/code --depth 3

# 只看至少 180 天没更新的
cemetery ~/dev --min-age 180

# 自定义输出并打开
cemetery ~/dev --out docs/graveyard.html --open

# 机器可读
cemetery ~/dev --json graveyard.json
cemetery ~/dev --json - --no-html
```

<img src="docs/report.png" width="720" alt="自包含的 HTML 墓地报告" />

### 参数

| 参数 | 默认值 | 说明 |
| --- | --- | --- |
| `--depth <n>` | `2` | 搜索深度（1–6） |
| `--limit <n>` | `200` | 最多检查多少个仓库 |
| `--min-age <天>` | `0` | 只显示至少这么久没更新的项目 |
| `--sort <age\|commits\|name>` | `age` | 终端排序 |
| `--out <file>` | `graveyard.html` | HTML 输出 |
| `--no-html` | 关 | 不生成 HTML |
| `--json [file]` | 关 | JSON 输出；`-` 输出到 stdout |
| `--open` | 关 | 生成后打开 HTML |
| `--title <text>` | `LOCALHOST CEMETERY` | 页面标题 |
| `--no-color` | 自动 | 关闭终端颜色 |
| `--quiet` | 关 | 不打印进度和终端列表 |

生成的 HTML 是一份完全自包含的年度仪表盘：内联 CSS、内联 JavaScript，墓碑精灵和字体都嵌进文件，没有外部 CDN。包含墓园总览、语言分布、过去 12 个月提交热力图、项目时间线、成就收藏和可搜索的完整项目档案。

## 它会找到什么

- 指定深度内的 Git 仓库。
- 第一次/最后一次提交、提交数、分支、未提交改动、远端和最后一条提交信息。
- 主要语言和项目清单（`package.json`、`pyproject.toml`、`Cargo.toml`、`go.mod`…）。
- 本地源码行数和常见生态的依赖数量。
- `my-app`、`my-app-final`、`my-app-final-2`、`my-app copy` 这类疑似重名项目。

| 状态 | 规则 |
| --- | --- |
| 活跃 · active | 最近 30 天有提交 |
| 休眠 · dormant | 30–180 天没有提交 |
| 失联 · missing | 180–365 天没有提交 |
| 入土 · abandoned | 超过一年没有提交 |
| 未出生 · unborn | 仓库存在，但还没有第一次提交 |
| 封存 · sealed | 在桌面版里手动按下静音键 |

状态基于**最后一次 commit 的日期**，不是文件夹修改时间。昨天动过文件但一年没提交，仍然算入土。

## 安全与隐私

- 只扫描你选择的目录。
- 跳过 `.git`、`node_modules`、`vendor`、虚拟环境、构建产物和隐藏目录。
- 读取 Git 元数据、文件名/扩展名、项目清单，并**在本地**读取源码文件来统计代码行数和依赖数量；不会上传任何内容。
- 从不删除、重命名或修改项目。
- 不发网络请求。桌面渲染进程启用了 Content-Security-Policy 和 Electron 沙箱，外部窗口与页面跳转被禁止。
- HTML/JSON 只写到你指定的位置。

重名检测刻意保守，只基于名称，是线索，不是两个项目相同的证明。

## 开发

```bash
npm test
```

18 个测试覆盖仓库发现与深度限制、状态边界、重名归一化、真实 Git 检查（包括未出生仓库）、本地代码行/依赖统计、聚合统计、HTML 转义、CLI 端到端和桌面外壳资源。

```text
bin/cemetery.js       CLI
src/discover.js       仓库发现与跳过规则
src/inspect.js        Git、语言、清单和本地代码指标
src/classify.js       状态、重名、统计
src/report.js         自包含 HTML 报告
src/terminal.js       终端摘要
desktop/main.cjs      Electron 主进程、文件夹选择、扫描 IPC、封存
desktop/preload.cjs   收窄的 contextBridge API
desktop/diagnostics.cjs 只读复活诊断
desktop/app/          像素墓地场景、交互与年度报告
desktop/app/assets/   墓地背景、墓碑精灵与场景道具
desktop/app/fonts/    内置 Fusion Pixel 12px（SIL OFL 1.1）
```

桌面渲染进程没有文件系统权限，只能通过一小段 IPC 桥请主进程扫描并接收 JSON。

## 设计说明

- 桌面场景由像素墓地背景、透明墓碑精灵和可平移/缩放世界组成。墓碑本身仍然是独立的 DOM 交互元素，不是一整张静态合成图。
- 夜色、厚重的石雕、苔藓、花和场景道具是故意的：这里是墓地，不是 SaaS 仪表盘。
- 状态决定光晕、彩色状态牌和健康文案。同一个项目会随着提交变旧在状态之间移动。
- 全部本地、确定性；没有账号、没有埋点、没有 GitHub API。

## Roadmap

- Windows/macOS 安装包。
- 项目特别多时切换多片墓园区域。
- 每块墓碑拥有项目专属的形状和装饰。
- 导入已归档的项目历史。

## 致谢

- [Fusion Pixel Font](https://github.com/TakWolf/fusion-pixel-font)，作者 TakWolf，SIL Open Font License 1.1，许可证随字体放在 `desktop/app/fonts/OFL-fusion-pixel.txt`。
- 墓地背景、延伸草地和墓碑精灵由项目所有者提供，作为桌面场景素材使用。
- 语言图标只用于识别项目语言，不代表官方品牌素材。

## License

MIT。
