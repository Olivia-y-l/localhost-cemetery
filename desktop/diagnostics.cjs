const { execFile } = require('node:child_process');
const { existsSync, readFileSync } = require('node:fs');
const path = require('node:path');

function run(command, args, cwd) {
  return new Promise((resolve) => {
    execFile(command, args, { cwd, encoding: 'utf8', timeout: 8000, windowsHide: true }, (error, stdout, stderr) => {
      resolve({ ok: !error, stdout: stdout || '', stderr: stderr || '', error });
    });
  });
}

function readText(file, limit = 220_000) {
  try {
    const text = readFileSync(file, 'utf8');
    return text.slice(0, limit);
  } catch {
    return '';
  }
}

async function diagnoseProject(projectPath) {
  if (!projectPath || !existsSync(projectPath)) throw new Error('项目目录不存在');
  const checks = [];
  const commands = [];
  const add = (label, status, detail) => checks.push({ label, status, detail });
  const has = (name) => existsSync(path.join(projectPath, name));
  const readmeName = ['README.md', 'README.zh-CN.md', 'README.txt', 'readme.md'].find((name) => has(name));
  const readme = readmeName ? readText(path.join(projectPath, readmeName)) : '';
  const pkgRaw = readText(path.join(projectPath, 'package.json'));
  let pkg = null;
  try { pkg = pkgRaw ? JSON.parse(pkgRaw) : null; } catch { pkg = null; }

  const isGit = has('.git');
  add('Git 仓库', isGit ? 'ok' : 'fail', isGit ? '找到 .git 目录' : '这个目录不是 Git 仓库');
  if (isGit) {
    const status = await run('git', ['-C', projectPath, 'status', '--porcelain'], projectPath);
    const dirty = status.stdout.split(/\r?\n/).filter(Boolean).length;
    add(
      '工作区',
      !status.ok ? 'warn' : dirty ? 'warn' : 'ok',
      !status.ok ? '无法读取 git status' : dirty ? `${dirty} 个未提交改动，复活前建议先提交或 stash` : '工作区干净',
    );
  }

  const lock = ['package-lock.json', 'pnpm-lock.yaml', 'yarn.lock'].find((name) => has(name));
  const nodeModules = has('node_modules');
  if (pkg) {
    add('Node 项目', 'ok', `package.json${lock ? ` · ${lock}` : ' · 没有锁文件'}`);
    if (!nodeModules) {
      add('依赖状态', 'warn', '没有 node_modules，可能需要重新安装依赖');
      commands.push({ label: '安装 Node 依赖', command: lock === 'pnpm-lock.yaml' ? 'pnpm install' : lock === 'yarn.lock' ? 'yarn install' : 'npm install' });
    } else {
      add('依赖状态', 'ok', 'node_modules 已存在');
    }
    const scripts = pkg.scripts && typeof pkg.scripts === 'object' ? Object.keys(pkg.scripts) : [];
    if (scripts.length) add('启动脚本', 'ok', scripts.map((name) => `${name}: ${pkg.scripts[name]}`).slice(0, 5).join(' · '));
    const preferred = ['dev', 'start', 'serve', 'preview'].find((name) => scripts.includes(name));
    if (preferred) commands.push({ label: '启动项目', command: `npm run ${preferred}` });
  }

  const py = ['pyproject.toml', 'requirements.txt', 'Pipfile'].find((name) => has(name));
  if (py) {
    const venv = ['.venv', 'venv', 'env'].find((name) => has(name));
    add('Python 环境', venv ? 'ok' : 'warn', venv ? `找到 ${venv}` : '没有找到常见虚拟环境目录');
    if (!venv) commands.push({ label: '创建虚拟环境', command: 'python -m venv .venv' });
    if (has('requirements.txt')) commands.push({ label: '安装 Python 依赖', command: 'pip install -r requirements.txt' });
  }
  if (has('Cargo.toml')) {
    add('Rust 项目', 'ok', '找到 Cargo.toml');
    commands.push({ label: '运行 Rust 项目', command: 'cargo run' });
  }
  if (has('composer.json')) {
    add('PHP 项目', 'ok', '找到 composer.json');
    commands.push({ label: '安装 PHP 依赖', command: 'composer install' });
  }

  const nvmrc = readText(path.join(projectPath, '.nvmrc')).trim();
  const engines = pkg && pkg.engines && pkg.engines.node;
  if (nvmrc) add('Node 版本', 'warn', `.nvmrc 要求 Node ${nvmrc}；当前扫描运行时为 ${process.versions.node}`);
  else if (engines) add('Node 版本', 'warn', `package.json 要求 Node ${engines}；当前扫描运行时为 ${process.versions.node}`);
  else add('Node 版本', 'ok', `没有版本约束；当前扫描运行时为 ${process.versions.node}`);

  const entries = ['src/index.js', 'index.js', 'server.js', 'app.js', 'src/main.ts', 'main.py', 'app.py', 'manage.py', 'main.go', 'src/main.js'].filter((name) => has(name));
  add('入口文件', entries.length ? 'ok' : 'warn', entries.length ? entries.join(' · ') : '没有识别到常见入口文件');

  const readmeCommands = [];
  const patterns = [/npm (?:run )?(?:start|dev)/g, /pnpm (?:run )?(?:start|dev)/g, /yarn (?:start|dev)/g, /python(?:3)? [^\n]+/g, /go run [^\n]+/g, /cargo run/g];
  for (const pattern of patterns) {
    const matches = readme.match(pattern);
    if (matches) readmeCommands.push(...matches.slice(0, 3));
  }
  if (readmeCommands.length) {
    add('README 启动说明', 'ok', readmeCommands.slice(0, 4).join(' · '));
    if (!commands.some((item) => item.label === '启动项目')) commands.push({ label: 'README 中的启动命令', command: readmeCommands[0] });
  } else {
    add('README 启动说明', readmeName ? 'warn' : 'fail', readmeName ? 'README 中没有识别到启动命令' : '没有 README');
  }

  return {
    path: projectPath,
    readme: readmeName,
    checks,
    commands,
    note: '只读诊断。不会安装依赖、不会修改文件、不会执行项目命令。',
  };
}

module.exports = { diagnoseProject };
