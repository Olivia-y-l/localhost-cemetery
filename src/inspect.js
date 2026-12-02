import { existsSync, readFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { git, walkFiles } from './util.js';

const LF = String.fromCharCode(10);
const CR = String.fromCharCode(13);

const LANGUAGES = {
  js: 'JavaScript', mjs: 'JavaScript', cjs: 'JavaScript', jsx: 'JavaScript',
  ts: 'TypeScript', tsx: 'TypeScript', mts: 'TypeScript',
  py: 'Python', rb: 'Ruby', go: 'Go', rs: 'Rust', java: 'Java', kt: 'Kotlin',
  cs: 'C#', cpp: 'C++', cc: 'C++', c: 'C', h: 'C/C++', hpp: 'C++',
  php: 'PHP', swift: 'Swift', dart: 'Dart', sh: 'Shell', bash: 'Shell',
  vue: 'Vue', svelte: 'Svelte', sql: 'SQL', lua: 'Lua', r: 'R',
  ex: 'Elixir', exs: 'Elixir', scala: 'Scala', clj: 'Clojure',
  html: 'HTML', css: 'CSS', scss: 'SCSS', less: 'Less',
};

const MANIFESTS = [
  ['package.json', 'Node'],
  ['pyproject.toml', 'Python'],
  ['requirements.txt', 'Python'],
  ['Pipfile', 'Python'],
  ['Cargo.toml', 'Rust'],
  ['go.mod', 'Go'],
  ['pom.xml', 'Maven'],
  ['build.gradle', 'Gradle'],
  ['build.gradle.kts', 'Gradle'],
  ['composer.json', 'PHP'],
  ['Gemfile', 'Ruby'],
  ['mix.exs', 'Elixir'],
  ['pubspec.yaml', 'Dart'],
];

function lines(text) {
  return text.split(LF).map((line) => line.replaceAll(CR, ''));
}

function sanitizeRemote(remote) {
  if (!remote) return null;
  return remote.replace(/\/\/([^/@]+)@/, '//[redacted]@');
}

function readPackageJson(root) {
  try {
    return JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
  } catch {
    return null;
  }
}

function countActivity(path, now) {
  const since = new Date(now - 365 * 86_400_000).toISOString();
  const raw = git(path, [
    'log',
    '--max-count=5000',
    `--since=${since}`,
    '--date=format:%Y-%m',
    '--format=%ad',
  ]);
  if (!raw) return {};
  const activity = {};
  for (const line of lines(raw)) {
    const month = line.trim();
    if (/^\d{4}-\d{2}$/.test(month)) activity[month] = (activity[month] || 0) + 1;
  }
  return activity;
}

function countDependencies(root, packageJson) {
  let count = 0;
  if (packageJson) {
    for (const key of ['dependencies', 'devDependencies', 'peerDependencies', 'optionalDependencies']) {
      if (packageJson[key] && typeof packageJson[key] === 'object') count += Object.keys(packageJson[key]).length;
    }
  }
  const read = (name) => {
    try {
      return readFileSync(join(root, name), 'utf8');
    } catch {
      return '';
    }
  };
  const requirements = read('requirements.txt');
  if (requirements) {
    count += lines(requirements).filter(
      (line) => line.trim() && !line.trim().startsWith('#') && !line.trim().startsWith('-'),
    ).length;
  }
  const pyproject = read('pyproject.toml');
  if (pyproject) {
    const depBlock = pyproject.match(/dependencies\s*=\s*\[([\s\S]*?)\]/i);
    if (depBlock) count += (depBlock[1].match(/["'][^"']+["']/g) || []).length;
  }
  const composer = (() => {
    try {
      return JSON.parse(read('composer.json'));
    } catch {
      return null;
    }
  })();
  if (composer) {
    for (const key of ['require', 'require-dev']) {
      if (composer[key]) count += Object.keys(composer[key]).filter((name) => name !== 'php').length;
    }
  }
  const cargo = read('Cargo.toml');
  if (cargo) {
    let inDeps = false;
    for (const line of lines(cargo)) {
      const trimmed = line.trim();
      if (trimmed.startsWith('[')) {
        inDeps = trimmed === '[dependencies]';
        continue;
      }
      if (inDeps && /^[\w-]+\s*=/.test(trimmed)) count += 1;
    }
  }
  const goMod = read('go.mod');
  if (goMod) {
    count += lines(goMod).filter((line) => /^\s+[\w.-]+\.[\w.-]+\//.test(line)).length;
  }
  const gemfile = read('Gemfile');
  if (gemfile) count += (gemfile.match(/^\s*gem\s+['"]/gm) || []).length;
  return count;
}

export function inspectRepo(path, { now = Date.now() } = {}) {
  const name = basename(path);
  const packageJson = readPackageJson(path);
  const lastRaw = git(path, ['log', '-1', '--format=%at%x1f%aI%x1f%h%x1f%s']);
  const lastFields = lastRaw ? lastRaw.split('\x1f') : [];
  const lastAt = lastFields[0] ? Number(lastFields[0]) * 1000 : null;
  const lastIso = lastFields[1] || null;
  const lastHash = lastFields[2] || null;
  const lastSubject = lastFields.slice(3).join('\x1f') || '';

  const commitCountRaw = git(path, ['rev-list', '--count', 'HEAD']);
  const commitCount = Number(commitCountRaw) || 0;

  let firstAt = null;
  let rootHash = null;
  if (commitCount > 0) {
    const roots = (git(path, ['rev-list', '--max-parents=0', 'HEAD']) || '')
      .split('\n')
      .filter(Boolean);
    const times = roots
      .map((hash) => Number(git(path, ['show', '-s', '--format=%at', hash])))
      .filter((time) => Number.isFinite(time) && time > 0);
    if (times.length) firstAt = Math.min(...times) * 1000;
    if (!firstAt) firstAt = lastAt;
    rootHash = roots.sort()[0] || null;
  }

  const branch = git(path, ['rev-parse', '--abbrev-ref', 'HEAD']);
  const remote = sanitizeRemote(git(path, ['remote', 'get-url', 'origin']));
  const status = git(path, ['status', '--porcelain']);
  const dirtyCount = status ? status.split('\n').filter(Boolean).length : 0;

  const { files, truncated } = walkFiles(path);
  const languages = new Map();
  let sizeBytes = 0;
  let readme = false;
  let readmePath = null;
  let loc = 0;
  let locReadBytes = 0;
  let locEstimated = false;
  const manifests = [];
  const codeExtensions = new Set(Object.keys(LANGUAGES));

  for (const file of files) {
    sizeBytes += file.size;
    const base = basename(file.path).toLowerCase();
    if (base.startsWith('readme')) {
      readme = true;
      readmePath = readmePath || file.path;
    }
    const ext = file.ext.slice(1);
    const language = LANGUAGES[ext];
    if (language) languages.set(language, (languages.get(language) || 0) + 1);
    if (
      codeExtensions.has(ext) &&
      file.size < 300_000 &&
      locReadBytes + file.size < 12 * 1024 * 1024
    ) {
      try {
        const content = readFileSync(file.path, 'utf8');
        loc += content.split('\n').length;
        locReadBytes += file.size;
      } catch {
        // unreadable file
      }
    } else if (codeExtensions.has(ext) && file.size < 300_000) {
      locEstimated = true;
    }
  }
  for (const [manifest, ecosystem] of MANIFESTS) {
    if (existsSync(join(path, manifest))) manifests.push({ file: manifest, ecosystem });
  }

  const ranked = [...languages.entries()].sort((a, b) => b[1] - a[1]);
  const language = ranked[0]?.[0] || (manifests[0]?.ecosystem ?? 'Unknown');
  const readmeText = readmePath ? (() => {
    try { return readFileSync(readmePath, 'utf8').slice(0, 200_000); } catch { return ''; }
  })() : '';
  const todoCount = (readmeText.match(/^\s*(?:[-*+]\s+)?\[ \]\s+/gm) || []).length;

  return {
    path,
    name,
    packageName: packageJson?.name || name,
    branch: commitCount ? branch || 'unknown' : 'unborn',
    remote,
    lastCommitAt: lastAt,
    lastCommitIso: lastIso,
    lastHash,
    rootHash,
    remoteKey: remote ? remote.toLowerCase().replace(/\.git$/, '').replace(/\/$/, '') : null,
    subject: lastSubject,
    activity: countActivity(path, now),
    commitCount,
    firstCommitAt: firstAt,
    dirtyCount,
    dirty: dirtyCount > 0,
    fileCount: files.length,
    sizeBytes,
    loc,
    locEstimated,
    dependencyCount: countDependencies(path, packageJson),
    language,
    languages: ranked.slice(0, 5).map(([name, count]) => ({ name, count })),
    manifests,
    hasReadme: readme,
    todoCount,
    hasTests: Boolean(packageJson?.scripts?.test),
    truncated,
    scannedAt: now,
  };
}
