import assert from 'node:assert/strict';
import { test } from 'node:test';
import { nameTokens, renderPath, renderText } from '../skills/uasa/tools/scaffold/render.mjs';

test('replaces tokens and leaves other braces alone', () => {
  const text = 'a {{name}} b ${{ matrix.node }} c ${{github}} d style={{color: 1}}';
  assert.equal(renderText(text, { name: 'x' }), 'a x b ${{ matrix.node }} c ${{github}} d style={{color: 1}}');
});

test('an unknown token is an error that names the file', () => {
  assert.throws(() => renderText('{{nope}}', {}, {}, 'README.md'), /"nope" in README\.md/);
});

test('partials are expanded and their tokens too', () => {
  assert.equal(renderText('{{> rules}}\nend', { name: 'x' }, { rules: 'use {{name}}\n' }), 'use x\nend');
});

test('an empty partial leaves no hole', () => {
  assert.equal(renderText('a\n\n{{> note}}\n\nb', {}, { note: '' }), 'a\n\nb');
});

test('paths: dot_ prefix, tokens, packages as folders, dunder files untouched', () => {
  assert.equal(renderPath('dot_github/dot_x', {}), '.github/.x');
  assert.equal(renderPath('src/__package__/App.java', { package: 'com.acme.shop' }), 'src/com/acme/shop/App.java');
  assert.equal(renderPath('src/__init__.py', {}), 'src/__init__.py');
  assert.equal(renderPath('dot_claude/skills/x/SKILL.tmpl.md', {}), '.claude/skills/x/SKILL.md');
});

test('derives the spellings of a name and rejects bad names', () => {
  assert.deepEqual(nameTokens('my-shop2'), {
    name: 'my-shop2', nameSnake: 'my_shop2', nameFlat: 'myshop2', namePascal: 'MyShop2', nameTitle: 'My Shop2',
  });
  assert.equal(nameTokens('stock-api').nameTitle, 'Stock API');
  for (const bad of ['MyShop', 'a--b', '-a', '2x', 'a_b', '../x', 'a'.repeat(41), '']) assert.throws(() => nameTokens(bad), /kebab-case/);
});
