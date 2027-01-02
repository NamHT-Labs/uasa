// The kinds of folder that "gitIn" meets: none, a broken one, a worktree, settings that change what a difference is.
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { test } from 'node:test';
import { createInside, gitIn, isInside, isTaken } from '../skills/uasa/tools/shared.mjs';
import { folder, git, repository, write } from './helpers.mjs';

test('a folder without a repository, and a ".git" that leads nowhere', () => {
  assert.equal(gitIn(folder(), ['status']).status, 128);
  assert.equal(gitIn(folder({ '.git': 'gitdir: /nowhere' }), ['status']).status, 128);
  assert.equal(gitIn(folder({ '.git/keep': '' }), ['status']).status, 128);
});

test('the settings about how files are written are kept, every other one is not', () => {
  const root = repository({ 'a.txt': 'x' });
  for (const [key, value] of [['core.autocrlf', 'input'], ['core.eol', 'lf'], ['core.safecrlf', 'warn'], ['core.symlinks', 'true'], ['core.filemode', 'false'], ['core.ignorecase', 'true'], ['core.pager', 'false']]) git(root, 'config', key, value);
  const read = (key) => gitIn(root, ['config', '--get', key]).stdout.trim();
  assert.deepEqual(['core.autocrlf', 'core.eol', 'core.safecrlf', 'core.filemode'].map(read), ['input', 'lf', 'warn', 'false']);
  assert.notEqual(read('core.pager'), 'false');
});

test('a linked worktree is read, also with a split index and packed references', () => {
  const main = repository({ 'a.txt': 'x' });
  const side = join(folder(), 'side');
  git(main, 'worktree', 'add', '-q', side, '-b', 'side');
  write(side, { 'b.txt': 'y' });
  git(side, 'add', 'b.txt');
  git(side, 'update-index', '--split-index');
  git(side, 'pack-refs', '--all');
  assert.equal(gitIn(side, ['ls-files'], { must: true }).stdout, 'a.txt\nb.txt\n');
});

test('a question that cannot be answered is an error only where the answer is needed', () => {
  const root = repository({ 'a.txt': 'x' });
  assert.notEqual(gitIn(root, ['rev-parse', '--verify', 'nowhere']).status, 0);
  assert.throws(() => gitIn(root, ['rev-parse', '--verify', 'nowhere'], { must: true }), /Git could not read this repository/);
});

test('files are created inside the folder only, and never over something', () => {
  const root = folder({ 'a.txt': 'x' });
  createInside(root, 'new/b.txt', 'y');
  assert.equal(isTaken(join(root, 'new/b.txt')), true);
  assert.equal(isInside(root, 'new/deeper/c.txt'), true);
  assert.equal(isInside(root, '../c.txt'), false);
  assert.throws(() => createInside(root, '../c.txt', ''), /outside/);
  assert.throws(() => createInside(root, 'a.txt', 'z'), /EEXIST/);
  createInside(root, 'a.txt', 'z', { replace: true });
});
