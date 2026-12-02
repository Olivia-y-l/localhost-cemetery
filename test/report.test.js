import test from 'node:test';
import assert from 'node:assert/strict';
import { aggregate, decorate } from '../src/classify.js';
import { renderHtml } from '../src/report.js';

const NOW = Date.parse('2026-12-01T00:00:00Z');
const DAY = 86_400_000;

function sample(name, daysAgo, extra = {}) {
  return decorate({
    name,
    path: `/tmp/${name}`,
    lastCommitAt: NOW - daysAgo * DAY,
    firstCommitAt: NOW - (daysAgo + 100) * DAY,
    commitCount: 2,
    sizeBytes: 2048,
    fileCount: 3,
    language: 'JavaScript',
    subject: 'feat: demo',
    ...extra,
  }, { now: NOW });
}

test('renders a self-contained cemetery report', () => {
  const projects = [sample('alive', 5), sample('dead', 400, { language: 'Rust' })];
  const stats = aggregate(projects, { now: NOW });
  const html = renderHtml(projects, stats, { root: '/tmp/dev', generatedAt: new Date(NOW) });
  assert.match(html, /LOCALHOST CEMETERY/);
  assert.match(html, /你的项目/);
  assert.match(html, /alive/);
  assert.match(html, /dead/);
  assert.match(html, /活跃/);
  assert.match(html, /入土/);
  assert.match(html, /data-status="active"/);
  assert.match(html, /<style>/);
  assert.match(html, /<script>/);
  assert.match(html, /data:image\/jpeg/);
  assert.match(html, /data:font\/woff2/);
  assert.match(html, /年度项目墓园报告/);
  assert.match(html, /编程语言分布/);
});

test('escapes user-controlled project data', () => {
  const projects = [sample('<script>alert(1)</script>', 400, { subject: '<img src=x onerror=alert(1)>' })];
  const html = renderHtml(projects, aggregate(projects, { now: NOW }), {
    root: '/tmp/<bad>',
    generatedAt: new Date(NOW),
  });
  assert.ok(!html.includes('<script>alert(1)</script>'));
  assert.ok(html.includes('&lt;script&gt;'));
  assert.ok(!html.includes('onerror=alert(1)>'));
});

test('includes empty-state and filters', () => {
  const projects = [sample('one', 5)];
  const html = renderHtml(projects, aggregate(projects, { now: NOW }), {
    root: '/tmp/dev',
    generatedAt: new Date(NOW),
  });
  assert.match(html, /全部/);
  assert.match(html, /未出生/);
  assert.match(html, /没有符合筛选条件的项目/);
});
