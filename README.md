# 🪦 Localhost Cemetery

**Your projects don't die. They just stop getting commits.**

Scan a local directory, find every Git repository, and turn the abandoned ones into a shareable graveyard report. It is read-only: no deletion, no file contents uploaded, no network.

![Localhost Cemetery demo](docs/demo.png)

## What it does

- Finds Git repositories up to a configurable depth.
- Reads the first/last commit, commit count, branch, dirty files and remote.
- Detects the dominant language and manifests (`package.json`, `pyproject.toml`, `Cargo.toml`, `go.mod`, …).
- Classifies each project:

| Status | Meaning |
| --- | --- |
| 活跃 · active | committed in the last 30 days |
| 休眠 · dormant | 30–180 days |
| 失联 · missing | 180–365 days |
| 入土 · abandoned | over a year without a commit |
| 未出生 · unborn | repository exists but has no first commit |

- Groups likely duplicates such as `my-app`, `my-app-final`, `my-app-final-2`, `my-app copy`.
- Generates a self-contained interactive HTML report (filters, search, sorting) and a JSON file.
- Prints a terminal summary.

## Install

```bash
git clone https://github.com/Olivia-y-l/localhost-cemetery.git
cd localhost-cemetery
npm link
```

Node 18+. No runtime dependencies.

Or run directly:

```bash
node bin/cemetery.js --help
```

## Usage

```bash
# scan the current directory
cemetery

# scan a chosen root
cemetery ~/dev

# deeper scan
cemetery ~/code --depth 3

# only projects that have been quiet for 180+ days
cemetery ~/dev --min-age 180

# write a custom report and open it
cemetery ~/dev --out docs/graveyard.html --open

# machine-readable
cemetery ~/dev --json graveyard.json
cemetery ~/dev --json - --no-html
```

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

## The report

The generated HTML is fully self-contained: inline CSS, inline JavaScript, no external fonts or CDNs. It includes:

- status filters with live counts;
- search across name, path and language;
- sorting by age, commits or name;
- tombstone cards with last commit, lifespan, language, file count, size, dirty state and duplicate tags;
- a year summary and aggregate statistics.

The status is calculated from **the last commit date**, not from the folder's modified time. A repository you touched yesterday but haven't committed to for a year is still abandoned.

## Safety and privacy

- Only scans the directory you pass.
- Skips `.git`, `node_modules`, `vendor`, virtualenvs, build output and hidden directories.
- Reads Git metadata, file names/extensions and package.json metadata; **does not read source file contents**.
- Never deletes, renames or modifies a project.
- Makes no network requests.
- HTML and JSON are written where you ask.

The duplicate detection is intentionally conservative and name-based. It is a hint, not proof that two projects are the same.

## Development

```bash
npm test
```

15 tests cover repository discovery and depth limits, status thresholds, duplicate normalization, real Git inspection (including unborn repos), aggregation, HTML escaping and the end-to-end CLI.

```text
bin/cemetery.js     CLI
src/discover.js     repository discovery and skip rules
src/inspect.js      Git + language + manifest inspection
src/classify.js     status, duplicates, aggregate stats
src/report.js       self-contained HTML report
src/terminal.js     terminal summary
```

## Design notes

- The report is designed like a quiet, mossy cemetery rather than a SaaS dashboard: serif headings, bone text, tombstone cards, no confetti.
- Cards are intentionally compact; the interesting data is the date range, last commit subject and lifespan.
- Everything is local and deterministic; no account, no telemetry, no GitHub API.

## License

MIT.
