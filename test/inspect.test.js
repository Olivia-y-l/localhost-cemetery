import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { inspectRepo } from '../src/inspect.js';

function temp(t) {
  const dir = mkdtempSync(join(tmpdir(), 'graveyard-inspect-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  return dir;
}

function git(cwd, args, env = {}) {
  return execFileSync('git', ['-C', cwd, ...args], {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
    env: { ...process.env, ...env },
  });
}

test('inspects a real repository', (t) => {
  const dir = temp(t);
  const repo = join(dir, 'demo');
  mkdirSync(join(repo, 'src'), { recursive: true });
  writeFileSync(join(repo, 'src', 'app.ts'), 'export const x = 1;\n');
  writeFileSync(join(repo, 'README.md'), '# demo\n');
  writeFileSync(join(repo, 'package.json'), JSON.stringify({ name: 'demo-package', scripts: { test: 'node t.js' } }, null, 2));
  git(repo, ['init', '-q']);
  git(repo, ['config', 'user.name', 'Olivia']);
  git(repo, ['config', 'user.email', '190046783+Olivia-y-l@users.noreply.github.com']);
  git(repo, ['add', '.']);
  const date = new Date('2026-01-02T12:00:00Z').toISOString();
  git(repo, ['commit', '-q', '-m', 'feat: first'], { GIT_AUTHOR_DATE: date, GIT_COMMITTER_DATE: date });

  const project = inspectRepo(repo, { now: Date.parse('2026-12-01T00:00:00Z') });
  assert.equal(project.name, 'demo');
  assert.equal(project.packageName, 'demo-package');
  assert.equal(project.commitCount, 1);
  assert.equal(project.subject, 'feat: first');
  assert.equal(project.language, 'TypeScript');
  assert.equal(project.hasReadme, true);
  assert.equal(project.hasTests, true);
  assert.ok(project.firstCommitAt > 0);
  assert.ok(project.lastCommitAt >= project.firstCommitAt);
  assert.equal(project.dirty, false);
  assert.equal(project.activity['2026-01'], 1);
});

test('handles an unborn repository', (t) => {
  const dir = temp(t);
  const repo = join(dir, 'empty');
  mkdirSync(repo);
  git(repo, ['init', '-q']);
  const project = inspectRepo(repo);
  assert.equal(project.commitCount, 0);
  assert.equal(project.lastCommitAt, null);
  assert.equal(project.branch, 'unborn');
});

test('counts source lines and dependencies locally', (t) => {
  const dir = temp(t);
  const projectDir = join(dir, 'metrics');
  mkdirSync(join(projectDir, 'src'), { recursive: true });
  writeFileSync(join(projectDir, 'src', 'a.js'), 'const a = 1;\nconst b = 2;\n');
  writeFileSync(join(projectDir, 'src', 'b.py'), 'print(1)\n');
  writeFileSync(
    join(projectDir, 'package.json'),
    JSON.stringify({ dependencies: { alpha: '1', beta: '2' }, devDependencies: { gamma: '3' } }),
  );
  writeFileSync(join(projectDir, 'requirements.txt'), '# runtime\nrequests==2.0\nrich>=13\n-r other.txt\n');
  writeFileSync(join(projectDir, 'Cargo.toml'), '[dependencies]\nserde = "1"\n');
  const project = inspectRepo(projectDir);
  assert.equal(project.loc, 5);
  assert.equal(project.locEstimated, false);
  assert.equal(project.dependencyCount, 6);
});
