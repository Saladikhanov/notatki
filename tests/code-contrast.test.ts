import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync, copyFileSync } from 'node:fs';

// The contrast script is the gate. It must pass now, and it must fail when a code colour drops below 4.5:1.
test('every code colour pair of both themes passes the contrast script', () => {
  const out = execFileSync('node', ['scripts/check-contrast.ts'], { encoding: 'utf8' });
  assert.match(out, /light code colours/);
  assert.match(out, /dark code colours/);
  assert.match(out, /OK: all pairs pass/);
});

test('the contrast script fails when a code colour is too pale', () => {
  const path = 'src/config/shiki/themes.ts';
  const backup = `${path}.bak-test`;
  copyFileSync(path, backup);
  try {
    writeFileSync(path, readFileSync(path, 'utf8').replace("comment: '#6b6b70'", "comment: '#bbbbbb'"));
    const run = spawnSync('node', ['scripts/check-contrast.ts'], { encoding: 'utf8' });
    assert.notEqual(run.status, 0);
    assert.match(run.stderr, /code comment #bbbbbb/);
  } finally {
    copyFileSync(backup, path);
    spawnSync('rm', ['-f', backup]);
  }
});
