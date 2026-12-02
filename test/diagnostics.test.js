import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const require = createRequire(import.meta.url);
const { diagnoseProject } = require('../desktop/diagnostics.cjs');

test('diagnoses a local project without executing commands', async (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'cemetery-diagnose-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  mkdirSync(join(dir, '.git'));
  writeFileSync(join(dir, 'package.json'), JSON.stringify({ scripts: { dev: 'vite' }, engines: { node: '>=20' } }, null, 2));
  writeFileSync(join(dir, 'README.md'), '# Demo\n\n```bash\nnpm install\nnpm run dev\n```\n');
  writeFileSync(join(dir, 'src-index.js'), '// entry placeholder\n');
  const result = await diagnoseProject(dir);
  assert.ok(Array.isArray(result.checks));
  assert.ok(result.checks.some((check) => check.label === '依赖状态' && check.status === 'warn'));
  assert.ok(result.commands.some((item) => item.command === 'npm install'));
  assert.ok(result.commands.some((item) => item.command === 'npm run dev'));
  assert.match(result.note, /不会执行/);
});
