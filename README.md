# 🪦 Localhost Cemetery

**Your projects don't die. They just stop getting commits.**

A pixel-art night cemetery for your local Git repositories. Open a folder and every project becomes a tombstone you can walk up to, click, and inspect. The same scanner also ships as a zero-dependency Node CLI that writes a shareable HTML report.

<img src="docs/desktop.png" width="1100" alt="The Localhost Cemetery desktop app" />

<sub>Screenshot uses sample data.</sub>

## The desktop cemetery

This is a real interactive scene, not a dashboard with a background image:

- Every repository is a tombstone in a pannable, zoomable world, laid out along a central path.
- Active, dormant, missing, abandoned, unborn and manually sealed projects get different stone colours, decorations and status lights.
- Click a tombstone for its last commit, code size, dependency count, commit/file totals, health, lifespan, branch, repository size and an epitaph.
- Filter by status from the bottom bar; top stats and filter counts update live.
- Drag the world to pan, scroll or use `+ / −` to zoom, press `FIT` (or `0` / `F`) to fit everything. Zooming stops at the edge of the painted world, so no black voids appear.
- Large project roots extend the graveyard downward across additional pixel-art ground plates instead of crushing everything into one viewport; pan down to walk the newer rows.
- Rescan the folder without restarting. Choose another folder at any time.
- Search projects by name, path, language, tag or note; mark favourites and filter down to them.
- Add personal tags and notes to any project; both persist locally.
- Add multiple scan roots and remove them from the scan-roots dialog.
- The details drawer has profile, 12-month activity/timeline and tags/notes tabs.
- Duplicate detection combines normalised names, matching remotes and shared root commits, and only labels projects.
- A read-only revival diagnostic checks Git state, dependency folders, entry files and README start commands. It never installs or runs anything.
- Seal a project yourself. The seal is stored locally and survives restarts; nothing is deleted.
- Several ghosts, a cat, a duck sign and a flickering lantern keep the place company, with occasional whispers and events.
- A year-in-review dialog sums up new graves, commits, lines of code, oldest project and dominant language.

### Run the desktop app

```bash
git clone https://github.com/Olivia-y-l/localhost-cemetery.git
cd localhost-cemetery/desktop
npm install
npm start
```

Or, after the first install, from the repository root:

```bash
npm run desktop
```

Open a specific directory without using the folder picker:

```bash
cd desktop
npm start -- --root "D:\projects"
```

The last scanned folder is remembered between launches. Node 18+ is required for the CLI; Electron brings its own runtime.

### Build a Windows installer

```bash
cd desktop
npm install
npm run dist
```

This produces an unsigned NSIS installer and a portable executable in `desktop/dist/`:

```text
Localhost Cemetery Setup 0.9.1.exe
Localhost Cemetery 0.9.1.exe
```

The portable build needs no installation. The installer supports choosing the install directory and desktop/start-menu shortcuts. Windows SmartScreen may warn because the build is unsigned.

## CLI and HTML report

The desktop app and the CLI share the same scanner. The CLI has no runtime dependencies.

```bash
npm link
cemetery ~/dev
```

Without installing:

```bash
node bin/cemetery.js --help
```

```bash
# scan the current directory
cemetery

# deeper scan
cemetery ~/code --depth 3

# only projects quiet for 180+ days
cemetery ~/dev --min-age 180

# write a custom report and open it
cemetery ~/dev --out docs/graveyard.html --open

# machine-readable
cemetery ~/dev --json graveyard.json
cemetery ~/dev --json - --no-html
```

<img src="docs/report.png" width="720" alt="The self-contained HTML cemetery report" />

### Options

| Option | Default | Meaning |
| --- | --- | --- |
| `--depth <n>` | `2` | how deep to search for repositories (1–6) |
| `--limit <n>` | `200` | max repositories to inspect |
| `--min-age <days>` | `0` | only show projects at least this old |
| `--sort <age\|commits\|name>` | `age` | terminal sorting |
| `--out <file>` | `graveyard.html` | HTML report output |
| `--no-html` | off | skip HTML |
| `--json [file]` | off | JSON output; `-` prints to stdout |
| `--open` | off | open the generated HTML |
| `--title <text>` | `LOCALHOST CEMETERY` | page title |
| `--no-color` | auto | disable ANSI |
| `--quiet` | off | hide progress and terminal list |

The generated report is a single self-contained dashboard: inline CSS, inline JavaScript, embedded pixel art and font, no CDNs. It includes the cemetery overview, language donut, 12-month commit heatmap, project timeline, achievements and the full searchable project archive.

## What it finds

- Git repositories up to a configurable depth.
- First and last commit, commit count, branch, dirty files, remote and last commit subject.
- Dominant language and manifests (`package.json`, `pyproject.toml`, `Cargo.toml`, `go.mod`, …).
- Local source line count and dependency count across common ecosystems.
- Likely duplicates such as `my-app`, `my-app-final`, `my-app-final-2`, `my-app copy`.

| Status | Meaning |
| --- | --- |
| 活跃 · active | committed in the last 30 days |
| 休眠 · dormant | 30–180 days |
| 失联 · missing | 180–365 days |
| 入土 · abandoned | over a year without a commit |
| 未出生 · unborn | repository exists but has no first commit |
| 封存 · sealed | manually muted in the desktop app |

Status is calculated from **the last commit date**, not the folder's modified time. A repository you touched yesterday but haven't committed to for a year is still abandoned.

## Safety and privacy

- Only scans the directory you choose.
- Skips `.git`, `node_modules`, `vendor`, virtualenvs, build output and hidden directories.
- Reads Git metadata, file names/extensions, package metadata and, **locally**, source files to count lines of code and dependencies. Nothing is uploaded.
- Never deletes, renames or modifies a project.
- Makes no network requests. The desktop renderer runs with a Content-Security-Policy and Electron sandbox; external windows and navigation are blocked.
- HTML and JSON are written only where you ask.

The duplicate detection is intentionally conservative and name-based. It is a hint, not proof that two projects are the same.

## Development

```bash
npm test
```

18 tests cover repository discovery and depth limits, status thresholds, duplicate normalization, real Git inspection (including unborn repositories), local line/dependency counting, aggregation, HTML escaping, the end-to-end CLI and the desktop shell assets.

```text
bin/cemetery.js       CLI
src/discover.js       repository discovery and skip rules
src/inspect.js        Git + language + manifest + local code metrics
src/classify.js       status, duplicates, aggregate stats
src/report.js         self-contained HTML report
src/terminal.js       terminal summary
desktop/main.cjs      Electron main process, folder picker, scan IPC, seals
desktop/preload.cjs   narrow contextBridge API
desktop/diagnostics.cjs read-only revival diagnostics
desktop/app/          pixel cemetery scene, interactions and annual report
desktop/app/assets/   graveyard background, tombstone sprites and props
desktop/app/fonts/    bundled Fusion Pixel 12px (SIL OFL 1.1)
```

The desktop renderer never gets filesystem access. It asks the main process to scan and receives JSON through a small IPC bridge.

## Design notes

- The desktop scene combines a supplied pixel-art graveyard background with transparent tombstone and prop sprites. The tombstones themselves remain interactive DOM elements over a pannable/zoomable world, not one flat composite image.
- The night palette, thick stone sprites, moss, flowers and props are deliberate: a cemetery, not a SaaS dashboard.
- Status drives glow, the coloured badge and the health copy. The same project can move between states as commits age.
- Everything is local and deterministic: no account, no telemetry, no GitHub API.

## Roadmap

- A packaged Windows/macOS installer.
- Multiple cemetery areas for very large project roots.
- Project-specific tombstone shapes and decorations.
- Optional import of archived project histories.

## Credits

- [Fusion Pixel Font](https://github.com/TakWolf/fusion-pixel-font) by TakWolf, SIL Open Font License 1.1. The license text is bundled at `desktop/app/fonts/OFL-fusion-pixel.txt`.
- The graveyard backgrounds, ground plates and sprite sheet were supplied by the project owner and are used as the desktop scene assets.
- Language marks are used for language identification, not as official brand assets.

## License

MIT.
