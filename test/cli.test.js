import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const cwd = fileURLToPath(new URL('..', import.meta.url));

function temp(t) {
  const dir = mkdtempSync(join(tmpdir(), 'graveyard-cli-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  return dir;
}

function makeRepo(root, name) {
  const repo = join(root, name);
  mkdirSync(repo, { recursive: true });
  writeFileSync(join(repo, 'main.js'), 'console.log("hi")\n');
  execFileSync('git', ['-C', repo, 'init', '-q']);
  execFileSync('git', ['-C', repo, 'config', 'user.name', 'Olivia']);
  execFileSync('git', ['-C', repo, 'config', 'user.email', '190046783+Olivia-y-l@users.noreply.github.com']);
  execFileSync('git', ['-C', repo, 'add', '.']);
  execFileSync('git', ['-C', repo, 'commit', '-q', '-m', 'init']);
  return repo;
}

test('scans a directory and writes HTML and JSON', (t) => {
  const root = temp(t);
  makeRepo(root, 'demo');
  const html = join(root, 'out.html');
  const json = join(root, 'out.json');
  const result = spawnSync(
    process.execPath,
    ['bin/cemetery.js', root, '--no-color', '--out', html, '--json', json],
    { cwd, encoding: 'utf8', timeout: 30_000 },
  );
  assert.equal(result.status, 0, result.stderr);
  const data = JSON.parse(readFileSync(json, 'utf8'));
  assert.equal(data.total ?? data.stats.total, 1);
  assert.equal(data.projects[0].name, 'demo');
  const page = readFileSync(html, 'utf8');
  assert.match(page, /LOCALHOST CEMETERY/);
  assert.match(page, /demo/);
});

test('supports JSON stdout only', (t) => {
  const root = temp(t);
  makeRepo(root, 'demo');
  const result = spawnSync(
    process.execPath,
    ['bin/cemetery.js', root, '--json', '-', '--no-html'],
    { cwd, encoding: 'utf8', timeout: 30_000 },
  );
  assert.equal(result.status, 0, result.stderr);
  const data = JSON.parse(result.stdout);
  assert.equal(data.stats.total, 1);
});
