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
  assert.ok(existsSync(`${appDir}assets/background.png`));
  assert.ok(existsSync(`${appDir}assets/grass-tile.png`));
  assert.ok(existsSync(`${appDir}assets/ground-1.png`));
  assert.ok(existsSync(`${appDir}assets/ground-2.png`));
  assert.ok(existsSync(`${appDir}assets/ground-3.png`));
  assert.ok(existsSync(`${appDir}assets/stone-js.png`));
  assert.ok(existsSync(`${appDir}assets/prop-ghost.png`));
  assert.ok(existsSync(`${appDir}fonts/fusion-pixel-12px-proportional-zh_hans.otf.woff2`));
  assert.match(html, /Content-Security-Policy/);
  assert.match(html, /<script src="\.\/game\.js"><\/script>/);
  assert.match(html, /class="scene-photo" src="\.\/assets\/background\.png"/);
  assert.doesNotMatch(html, /type="module"/);
  assert.match(css, /@font-face/);
  assert.match(css, /\.stone-art/);
  for (const id of ['graves', 'details', 'statTotal', 'filterSealed', 'filterFavorite', 'annualDialog', 'folderBtn', 'searchInput', 'detailsTabs', 'noteInput', 'diagnoseDialog', 'rootsDialog']) {
    assert.match(html, new RegExp(`id="${id}"`));
  }
  assert.match(css, /\.grave\s*\{/);
  assert.match(js, /window\.cemetery/);
  assert.match(js, /function fitView/);
  assert.match(js, /seal:set|seal\(/);
});
