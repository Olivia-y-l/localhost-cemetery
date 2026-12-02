import test from 'node:test';
import assert from 'node:assert/strict';
import { aggregate, decorate, findDuplicates, normalizeName, statusFor } from '../src/classify.js';

const NOW = Date.parse('2026-12-01T00:00:00Z');
const DAY = 86_400_000;

function project(name, daysAgo, extra = {}) {
  return decorate({
    name,
    path: `/tmp/${name}`,
    lastCommitAt: daysAgo === null ? null : NOW - daysAgo * DAY,
    firstCommitAt: NOW - (daysAgo ?? 0) * DAY - 100 * DAY,
    commitCount: 1,
    sizeBytes: 100,
    fileCount: 2,
    language: 'JavaScript',
    status: undefined,
    ...extra,
  }, { now: NOW });
}

test('status thresholds follow the graveyard schedule', () => {
  assert.equal(statusFor(null, NOW), 'unborn');
  assert.equal(statusFor(NOW - 10 * DAY, NOW), 'active');
  assert.equal(statusFor(NOW - 60 * DAY, NOW), 'dormant');
  assert.equal(statusFor(NOW - 200 * DAY, NOW), 'missing');
  assert.equal(statusFor(NOW - 400 * DAY, NOW), 'abandoned');
});

test('normalizes copy/final suffixes for duplicate detection', () => {
  assert.equal(normalizeName('my-app-final'), 'my-app');
  assert.equal(normalizeName('my-app-final-2'), 'my-app');
  assert.equal(normalizeName('my-app copy'), 'my-app');
  assert.equal(normalizeName('my-app-v2'), 'my-app');
  assert.equal(normalizeName('my-app'), 'my-app');
});

test('finds duplicate clusters without dropping projects', () => {
  const projects = [project('app-final', 10), project('app-final-2', 20), project('other', 30)];
  const duplicates = findDuplicates(projects);
  assert.equal(duplicates.size, 2);
  assert.equal(duplicates.get('/tmp/app-final').count, 2);
  assert.ok(duplicates.get('/tmp/app-final').others.includes('app-final-2'));
  assert.deepEqual(duplicates.get('/tmp/app-final').reasons, ['同名']);
  const shared = findDuplicates([
    project('one', 10, { remoteKey: 'github.com/a/shared' }),
    project('two', 20, { remoteKey: 'github.com/a/shared' }),
  ]);
  assert.equal(shared.get('/tmp/one').confidence, 'medium');
  assert.ok(shared.get('/tmp/one').reasons.includes('同 remote'));
});

test('aggregates counts, languages and extremes', () => {
  const projects = [
    project('old', 400, { language: 'Rust' }),
    project('active', 5, { language: 'TypeScript', commitCount: 20 }),
    project('middle', 100, { language: 'Python' }),
    project('unborn', null, { commitCount: 0, language: 'Ruby' }),
  ];
  const stats = aggregate(projects, { now: NOW });
  assert.equal(stats.total, 4);
  assert.equal(stats.statusCounts.abandoned, 1);
  assert.equal(stats.statusCounts.active, 1);
  assert.equal(stats.statusCounts.unborn, 1);
  assert.equal(stats.totalCommits, 22);
  assert.equal(stats.oldest.name, 'old');
  assert.equal(stats.mostCommits.name, 'active');
  assert.equal(stats.languages.length, 4);
  assert.ok(stats.languages.some((item) => item.name === 'TypeScript'));
});
