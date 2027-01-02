// The tools know the tests of mobile applications.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { test } from 'node:test';
import { stringify } from 'yaml';
import { checkCode } from '../src/checker/check-code.mjs';

function project(files) {
  const root = mkdtempSync(join(tmpdir(), 'uasa-mobile-'));
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), text);
  }
  return root;
}
const sources = (folder, extension) => Object.fromEntries(Array.from({ length: 15 }, (_, i) => [`${folder}/S${i}.${extension}`, `let a${i} = 1`]));
const radar = (root) => {
  const run = spawnSync(process.execPath, [resolve(import.meta.dirname, '../skills/uasa/tools/radar.mjs'), root], { encoding: 'utf8' });
  assert.equal(run.status, 0, run.stderr);
  return run.stdout;
};
const app = (deps, more) => ({
  'package.json': JSON.stringify({ name: 'x', dependencies: { 'react-native': '1.0.0', ...deps } }),
  ...sources('src', 'tsx'),
  'src/App.test.js': 'it("a", () => {})',
  ...more,
});

test('radar: tests of iOS, Android and Flutter are tests', () => {
  for (const [path, folder, extension] of [
    ['AppTests/CartTests.swift', 'App', 'swift'],
    ['app/src/androidTest/java/CartScreen.kt', 'app/src/main', 'kt'],
    ['test/cart_test.dart', 'lib', 'dart'],
  ]) {
    assert.doesNotMatch(radar(project({ ...sources(folder, extension), [path]: 'test' })), /first tests/, path);
  }
});

test('radar: an app with journeys on a device is not asked for browser tests', () => {
  for (const [name, files] of [
    ['detox', app({ detox: '1.0.0' })],
    ['maestro', app({}, { '.maestro/login.yaml': 'appId: x\n---\n- launchApp\n' })],
    ['xcuitest', app({}, { 'ios/AppUITests/LoginUITests.swift': 'test' })],
    ['flutter', app({}, { 'integration_test/login_test.dart': 'test' })],
  ]) {
    assert.doesNotMatch(radar(project(files)), /must never break/, name);
  }
  const without = radar(project(app({})));
  assert.match(without, /must never break/);
  assert.doesNotMatch(without, /real browser/);
});

test('check-code: a Maestro flow is a test that can carry an identifier', () => {
  const trace = { version: 1, requirements: [{ id: 'FR-01', priority: 'must', components: ['App'], tasks: ['T-01'], tests: ['AT-01'], verified: true }] };
  const root = project({
    'src/app.ts': 'export {};',
    '.maestro/login.yaml': '# AT-01\nappId: x\n---\n- launchApp\n',
    'project-blueprint/traceability.yaml': stringify(trace),
  });
  assert.deepEqual(checkCode(root).errors, []);
});
