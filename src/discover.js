import { existsSync, readdirSync } from 'node:fs';
import { basename, join, resolve } from 'node:path';
import { isGitRepo } from './util.js';

const SKIP_DIRS = new Set([
  '.git', 'node_modules', 'vendor', '.venv', 'venv', '__pycache__',
  'dist', 'build', '.next', 'target', 'coverage', '.cache', '.idea', '.vscode',
  'AppData', 'Library', 'Program Files', 'Program Files (x86)', 'Windows',
]);

export function discoverRepos(rootInput, { depth = 2, maxRepos = 200 } = {}) {
  const root = resolve(rootInput);
  const repos = [];

  if (!existsSync(root)) throw new Error(`目录不存在：${root}`);

  const visit = (dir, level) => {
    if (repos.length >= maxRepos) return;
    if (isGitRepo(dir)) {
      repos.push({ path: dir, name: basename(dir) });
      return;
    }
    if (level >= depth) return;
    let entries;
    try {
      entries = readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const entry of entries) {
      if (repos.length >= maxRepos) return;
      if (!entry.isDirectory() || entry.isSymbolicLink()) continue;
      if (SKIP_DIRS.has(entry.name) || entry.name.startsWith('.')) continue;
      visit(join(dir, entry.name), level + 1);
    }
  };

  visit(root, 0);
  return repos;
}
