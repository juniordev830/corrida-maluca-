import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, copyFileSync, writeFileSync, readFileSync, rmSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';

function fixture(t) {
  const root = mkdtempSync(join(tmpdir(), 'corrida-build-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  mkdirSync(join(root, 'scripts'));
  copyFileSync(new URL('../scripts/build-web.mjs', import.meta.url), join(root, 'scripts/build-web.mjs'));
  mkdirSync(join(root, 'www'));
  writeFileSync(join(root, 'www/index.html'), 'previous build');
  writeFileSync(join(root, 'www/obsolete.js'), 'previous asset');
  writeFileSync(join(root, 'jogo-corrida.html'), 'new html');
  writeFileSync(join(root, 'game.js'), 'new javascript');
  return root;
}

test('a missing source fails before replacing the previous web build', t => {
  const root = fixture(t);
  const result = spawnSync(process.execPath, [join(root, 'scripts/build-web.mjs')], { encoding: 'utf8' });
  assert.notEqual(result.status, 0);
  assert.equal(readFileSync(join(root, 'www/index.html'), 'utf8'), 'previous build');
  assert.equal(readFileSync(join(root, 'www/obsolete.js'), 'utf8'), 'previous asset');
});

test('a complete build replaces its files and removes obsolete assets', t => {
  const root = fixture(t);
  writeFileSync(join(root, 'styles.css'), 'new styles');
  execFileSync(process.execPath, [join(root, 'scripts/build-web.mjs')]);
  assert.equal(readFileSync(join(root, 'www/index.html'), 'utf8'), 'new html');
  assert.equal(readFileSync(join(root, 'www/game.js'), 'utf8'), 'new javascript');
  assert.equal(readFileSync(join(root, 'www/styles.css'), 'utf8'), 'new styles');
  assert.equal(existsSync(join(root, 'www/obsolete.js')), false);
});
