import { existsSync, writeFileSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { spawn } from 'node:child_process';
import { discoverRepos } from './discover.js';
import { inspectRepo } from './inspect.js';
import { aggregate, decorate, findDuplicates } from './classify.js';
import { renderHtml } from './report.js';
import { formatTerminal, sortProjects } from './terminal.js';

const VERSION = '0.1.0';

const HELP = `cemetery — 扫出你本地的项目墓地

用法
  cemetery [目录] [选项]
  cemetery scan [目录] [选项]

选项
  --depth <n>      扫描深度，默认 2
  --limit <n>      最多扫描多少个仓库，默认 200
  --min-age <天>   只显示至少这么久没更新的项目
  --sort <age|commits|name>  终端排序，默认 age
  --out <file>     HTML 输出，默认 graveyard.html
  --no-html        不生成 HTML
  --json [file]    JSON 输出；给 - 则只输出到 stdout
  --open           生成后打开 HTML
  --title <text>   页面标题
  --no-color       关闭终端颜色
  --quiet          不打印扫描进度和列表
  -h, --help       帮助
  -v, --version    版本

示例
  cemetery ~/dev
  cemetery ~/code --depth 3 --min-age 180
  cemetery --json graveyard.json --open
  cemetery ~/projects --out docs/graveyard.html --title "My Project Graveyard"
`;

function parse(argv) {
  const options = {
    root: process.cwd(),
    depth: 2,
    limit: 200,
    minAge: 0,
    sort: 'age',
    out: 'graveyard.html',
    html: true,
    json: null,
    open: false,
    title: 'LOCALHOST CEMETERY',
    color: null,
    quiet: false,
    help: false,
    version: false,
  };
  let positional = [];
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '-h' || arg === '--help') {
      options.help = true;
      continue;
    }
    if (arg === '-v' || arg === '--version') {
      options.version = true;
      continue;
    }
    if (arg === '--no-html') {
      options.html = false;
      continue;
    }
    if (arg === '--open') {
      options.open = true;
      continue;
    }
    if (arg === '--no-color') {
      options.color = false;
      continue;
    }
    if (arg === '--quiet') {
      options.quiet = true;
      continue;
    }
    const [flag, inline] = arg.startsWith('--') ? arg.split(/=(.*)/s) : [arg];
    const value = () => {
      if (inline !== undefined) return inline;
      const next = argv[i + 1];
      if (next === undefined) throw new Error(`${flag} 需要值`);
      i += 1;
      return next;
    };
    switch (flag) {
      case '--depth':
        options.depth = Number(value());
        break;
      case '--limit':
        options.limit = Number(value());
        break;
      case '--min-age':
        options.minAge = Number(value());
        break;
      case '--sort':
        options.sort = value();
        break;
      case '--out':
        options.out = value();
        break;
      case '--json': {
        const next = argv[i + 1];
        if (inline !== undefined) options.json = inline;
        else if (next === '-' || (next && !next.startsWith('-'))) {
          options.json = next;
          i += 1;
        } else options.json = 'graveyard.json';
        break;
      }
      case '--title':
        options.title = value();
        break;
      default:
        if (arg.startsWith('-')) throw new Error(`未知选项：${arg}`);
        positional.push(arg);
    }
  }
  if (positional[0] === 'scan') positional = positional.slice(1);
  if (positional[0]) options.root = positional[0];

  if (!Number.isFinite(options.depth) || options.depth < 1 || options.depth > 6) {
    throw new Error('--depth 必须是 1..6');
  }
  if (!Number.isFinite(options.limit) || options.limit < 1 || options.limit > 1000) {
    throw new Error('--limit 必须在 1..1000');
  }
  if (!Number.isFinite(options.minAge) || options.minAge < 0) {
    throw new Error('--min-age 必须是非负数');
  }
  if (!['age', 'commits', 'name'].includes(options.sort)) {
    throw new Error('--sort 必须是 age, commits 或 name');
  }
  return options;
}

function openFile(file) {
  const platform = process.platform;
  try {
    if (platform === 'win32') {
      spawn('cmd', ['/c', 'start', '', file], { detached: true, stdio: 'ignore' }).unref();
    } else if (platform === 'darwin') {
      spawn('open', [file], { detached: true, stdio: 'ignore' }).unref();
    } else {
      spawn('xdg-open', [file], { detached: true, stdio: 'ignore' }).unref();
    }
  } catch {
    // Opening is a convenience; the file is already written.
  }
}

export async function main(argv) {
  const options = parse(argv);
  if (options.help) {
    console.log(HELP);
    return;
  }
  if (options.version) {
    console.log(VERSION);
    return;
  }

  const root = resolve(options.root);
  const generatedAt = new Date();
  if (!options.quiet) process.stderr.write(`scanning ${root}...\n`);

  const discovered = discoverRepos(root, {
    depth: options.depth,
    maxRepos: options.limit,
  });
  if (!options.quiet) process.stderr.write(`found ${discovered.length} repositories\n`);

  const projects = [];
  for (let i = 0; i < discovered.length; i += 1) {
    try {
      projects.push(decorate(inspectRepo(discovered[i].path, { now: generatedAt.getTime() }), {
        now: generatedAt.getTime(),
      }));
    } catch (error) {
      if (!options.quiet) process.stderr.write(`skip ${discovered[i].path}: ${error.message}\n`);
    }
    if (!options.quiet && (i + 1) % 10 === 0) {
      process.stderr.write(`inspected ${i + 1}/${discovered.length}\n`);
    }
  }

  const duplicates = findDuplicates(projects);
  for (const project of projects) {
    if (duplicates.has(project.path)) project.duplicates = duplicates.get(project.path);
  }

  let filtered = options.minAge > 0
    ? projects.filter((project) => project.ageDays == null || project.ageDays >= options.minAge)
    : projects;
  const stats = aggregate(filtered, { now: generatedAt.getTime() });
  const sorted = sortProjects(filtered, options.sort);

  const jsonStdout = options.json === '-';
  let htmlPath = null;
  let jsonPath = null;

  if (options.json) {
    const payload = {
      root,
      generatedAt: generatedAt.toISOString(),
      stats,
      projects: sorted,
    };
    if (jsonStdout) console.log(JSON.stringify(payload, null, 2));
    else if (options.json) {
      jsonPath = resolve(options.json);
      writeFileSync(jsonPath, JSON.stringify(payload, null, 2));
    }
  }

  if (options.html && !jsonStdout) {
    htmlPath = resolve(options.out);
    const html = renderHtml(sorted, stats, {
      root,
      generatedAt,
      title: options.title,
    });
    writeFileSync(htmlPath, html);
    if (options.open) openFile(htmlPath);
  }

  if (!options.quiet && !jsonStdout) {
    const color = options.color === null ? Boolean(process.stdout.isTTY) : options.color;
    console.log(formatTerminal(sorted, stats, { root, htmlPath, color }));
    if (jsonPath) console.log(`\nJSON: ${jsonPath}`);
    if (filtered.length === 0) console.log('\n没有项目在这个条件下进入墓地；也许它们还活着。');
  }
}
