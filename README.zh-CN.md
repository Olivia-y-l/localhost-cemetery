# 🪦 Localhost Cemetery

**项目不会死，只是不再有人提交。**

扫描一个本地目录，找出所有 Git 仓库，把那些没人再更新的项目变成一份可以分享的墓地报告。只读：不删除、不上传文件内容、不联网。

![Localhost Cemetery 演示](docs/demo.png)

## 它做什么

- 按指定深度查找 Git 仓库。
- 读取第一次/最后一次提交、提交数、分支、未提交改动和远端地址。
- 识别主要语言和项目清单（`package.json`、`pyproject.toml`、`Cargo.toml`、`go.mod`…）。
- 给项目分状态：

| 状态 | 规则 |
| --- | --- |
| 活跃 · active | 最近 30 天有提交 |
| 休眠 · dormant | 30–180 天没有提交 |
| 失联 · missing | 180–365 天没有提交 |
| 入土 · abandoned | 超过一年没有提交 |
| 未出生 · unborn | 仓库存在，但还没有第一次提交 |

- 把 `my-app`、`my-app-final`、`my-app-final-2`、`my-app copy` 这类疑似重名项目分组。
- 生成自包含、可交互的 HTML 报告（筛选、搜索、排序）和 JSON。
- 终端里直接输出摘要。

## 安装

```bash
git clone https://github.com/Olivia-y-l/localhost-cemetery.git
cd localhost-cemetery
npm link
```

Node 18+，没有运行时依赖。

直接运行：

```bash
node bin/cemetery.js --help
```

## 用法

```bash
# 扫描当前目录
cemetery

# 扫描指定目录
cemetery ~/dev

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

## 报告

生成的 HTML 完全自包含：内联 CSS、内联 JavaScript，没有外部字体或 CDN。包含：

- 状态筛选和实时计数；
- 按项目名、路径、语言搜索；
- 按未更新时间、提交数、名称排序；
- 墓碑卡片：最后提交、存活时间、语言、文件数、大小、未提交状态、重名标签；
- 年度总结和聚合统计。

状态基于**最后一次 commit 的日期**，不是文件夹修改时间。昨天动过文件但一年没提交，仍然算入土。

## 安全与隐私

- 只扫描你传入的目录。
- 跳过 `.git`、`node_modules`、`vendor`、虚拟环境、构建产物和隐藏目录。
- 只读 Git 元数据、文件扩展名和 package.json 元信息，**不读取源码内容**。
- 从不删除、重命名或修改项目。
- 不发网络请求。
- HTML/JSON 只写到你指定的位置。

重名检测刻意保守，只基于名称，是线索，不是两个项目相同的证明。

## 开发

```bash
npm test
```

15 个测试覆盖仓库发现与深度限制、状态边界、重名归一化、真实 Git 检查（包括未出生仓库）、聚合统计、HTML 转义和 CLI 端到端。

```text
bin/cemetery.js     CLI
src/discover.js     仓库发现与跳过规则
src/inspect.js      Git、语言、项目清单检查
src/classify.js     状态、重名、统计
src/report.js       自包含 HTML 报告
src/terminal.js     终端摘要
```

## 设计说明

- 报告是一块安静、长苔的墓地，不是 SaaS 仪表盘：衬线标题、骨白文字、墓碑卡片，没有彩带。
- 卡片故意紧凑；真正有意思的是日期跨度、最后一条提交信息、活了多久。
- 全部本地、确定性；没有账号、没有埋点、没有 GitHub API。

## License

MIT。
