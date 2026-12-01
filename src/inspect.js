import { existsSync, readFileSync } from 'node:fs';
import { basename, extname, join } from 'node:path';
import { git, walkFiles } from './util.js';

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
  if (commitCount > 0) {
    const roots = (git(path, ['rev-list', '--max-parents=0', 'HEAD']) || '')
      .split('\n')
      .filter(Boolean);
    const times = roots
      .map((hash) => Number(git(path, ['show', '-s', '--format=%at', hash])))
      .filter((time) => Number.isFinite(time) && time > 0);
    if (times.length) firstAt = Math.min(...times) * 1000;
    if (!firstAt) firstAt = lastAt;
  }

  const branch = git(path, ['rev-parse', '--abbrev-ref', 'HEAD']);
  const remote = sanitizeRemote(git(path, ['remote', 'get-url', 'origin']));
  const status = git(path, ['status', '--porcelain']);
  const dirtyCount = status ? status.split('\n').filter(Boolean).length : 0;

  const { files, truncated } = walkFiles(path);
  const languages = new Map();
  let sizeBytes = 0;
  let readme = false;
  const manifests = [];

  for (const file of files) {
    sizeBytes += file.size;
    const base = basename(file.path).toLowerCase();
    if (base.startsWith('readme')) readme = true;
    const language = LANGUAGES[extname(file.path).slice(1)] || LANGUAGES[file.ext.slice(1)];
    if (language) languages.set(language, (languages.get(language) || 0) + 1);
  }
  for (const [manifest, ecosystem] of MANIFESTS) {
    if (existsSync(join(path, manifest))) manifests.push({ file: manifest, ecosystem });
  }

  const ranked = [...languages.entries()].sort((a, b) => b[1] - a[1]);
  const language = ranked[0]?.[0] || (manifests[0]?.ecosystem ?? 'Unknown');

  return {
    path,
    name,
    packageName: packageJson?.name || name,
    branch: commitCount ? branch || 'unknown' : 'unborn',
    remote,
    lastCommitAt: lastAt,
    lastCommitIso: lastIso,
    lastHash,
    subject: lastSubject,
    commitCount,
    firstCommitAt: firstAt,
    dirtyCount,
    dirty: dirtyCount > 0,
    fileCount: files.length,
    sizeBytes,
    language,
    languages: ranked.slice(0, 5).map(([name, count]) => ({ name, count })),
    manifests,
    hasReadme: readme,
    hasTests: Boolean(packageJson?.scripts?.test),
    truncated,
    scannedAt: now,
  };
}
