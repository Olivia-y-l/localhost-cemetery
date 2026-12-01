import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { discoverRepos } from '../src/discover.js';

function temp(t) {
  const dir = mkdtempSync(join(tmpdir(), 'graveyard-discovery-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  return dir;
}

function repo(root, name) {
  const path = join(root, name);
  mkdirSync(join(path, '.git'), { recursive: true });
  return path;
}

test('finds nested repositories up to the requested depth', (t) => {
  const root = temp(t);
  repo(root, 'one');
  repo(root, 'group/two');
  repo(root, 'too/deep/three');
  const found = discoverRepos(root, { depth: 2 }).map((item) => item.name).sort();
  assert.deepEqual(found, ['one', 'two']);
});

test('does not descend into node_modules or hidden folders', (t) => {
  const root = temp(t);
  repo(root, 'node_modules/hidden-package');
  repo(root, '.hidden-project');
  repo(root, 'real');
  const found = discoverRepos(root, { depth: 3 }).map((item) => item.name);
  assert.deepEqual(found, ['real']);
});

test('treats the root itself as a repository', (t) => {
  const root = temp(t);
  mkdirSync(join(root, '.git'));
  mkdirSync(join(root, 'nested/.git'), { recursive: true });
  const found = discoverRepos(root, { depth: 3 });
  assert.equal(found.length, 1);
  assert.equal(found[0].path, root);
});

test('respects the repository limit', (t) => {
  const root = temp(t);
  for (let i = 0; i < 5; i += 1) repo(root, `p${i}`);
  assert.equal(discoverRepos(root, { depth: 1, maxRepos: 3 }).length, 3);
});
