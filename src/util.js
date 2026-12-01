import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, statSync } from 'node:fs';
import { extname, join } from 'node:path';

export function isGitRepo(dir) {
  return existsSync(join(dir, '.git'));
}

export function git(dir, args, { timeout = 8000 } = {}) {
  try {
    return execFileSync('git', ['-C', dir, ...args], {
      encoding: 'utf8',
      timeout,
      stdio: ['ignore', 'pipe', 'ignore'],
      maxBuffer: 4 * 1024 * 1024,
    }).trim();
  } catch {
    return null;
  }
}

export function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function formatDate(input) {
  if (!input) return '—';
  const date = input instanceof Date ? input : new Date(input);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toISOString().slice(0, 10);
}

export function formatYear(input) {
  if (!input) return '—';
  const date = input instanceof Date ? input : new Date(input);
  return Number.isNaN(date.getTime()) ? '—' : String(date.getFullYear());
}

export function daysBetween(from, to = Date.now()) {
  if (!from) return null;
  return Math.max(0, Math.floor((to - new Date(from).getTime()) / 86_400_000));
}

export function humanBytes(bytes) {
  const value = Number(bytes) || 0;
  if (value < 1024) return `${value} B`;
  if (value < 1024 ** 2) return `${(value / 1024).toFixed(1)} KB`;
  if (value < 1024 ** 3) return `${(value / 1024 ** 2).toFixed(1)} MB`;
  return `${(value / 1024 ** 3).toFixed(2)} GB`;
}

export function walkFiles(root, { maxFiles = 5000, maxDepth = 8 } = {}) {
  const skip = new Set([
    '.git', 'node_modules', 'vendor', '.venv', 'venv', '__pycache__',
    'dist', 'build', '.next', 'target', 'coverage', '.cache', '.idea', '.vscode',
  ]);
  const files = [];
  let truncated = false;
  const walk = (dir, depth) => {
    if (files.length >= maxFiles || depth > maxDepth) {
      truncated = truncated || files.length >= maxFiles;
      return;
    }
    let entries;
    try {
      entries = readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const entry of entries) {
      if (entry.name === '.git') continue;
      if (entry.isSymbolicLink()) continue;
      const full = join(dir, entry.name);
      if (entry.isDirectory()) {
        if (skip.has(entry.name)) continue;
        walk(full, depth + 1);
      } else if (entry.isFile()) {
        if (files.length >= maxFiles) {
          truncated = true;
          return;
        }
        let size = 0;
        try {
          size = statSync(full).size;
        } catch {
          // permission
        }
        files.push({ path: full, ext: extname(entry.name).toLowerCase(), size });
      }
    }
  };
  walk(root, 0);
  return { files, truncated };
}
