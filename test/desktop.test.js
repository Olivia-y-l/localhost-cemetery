import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const appDir = fileURLToPath(new URL('../desktop/app/', import.meta.url));

test('desktop shell loads local assets and exposes the cemetery controls', () => {
  const html = readFileSync(`${appDir}index.html`, 'utf8');
  const css = readFileSync(`${appDir}style.css`, 'utf8');
  const js = readFileSync(`${appDir}game.js`, 'utf8');

  assert.ok(existsSync(`${appDir}style.css`));
  assert.ok(existsSync(`${appDir}game.js`));
  assert.match(html, /Content-Security-Policy/);
  assert.match(html, /<script src="\.\/game\.js"><\/script>/);
  assert.doesNotMatch(html, /type="module"/);
  for (const id of ['graves', 'details', 'statTotal', 'filterSealed', 'annualDialog', 'folderBtn']) {
    assert.match(html, new RegExp(`id="${id}"`));
  }
  assert.match(css, /\.grave\s*\{/);
  assert.match(js, /window\.cemetery/);
  assert.match(js, /function fitView/);
  assert.match(js, /seal:set|seal\(/);
});
