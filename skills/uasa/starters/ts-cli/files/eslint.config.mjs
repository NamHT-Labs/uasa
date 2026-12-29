import js from '@eslint/js';
import tseslint from 'typescript-eslint';

/** The import rules of docs/ARCHITECTURE.md: what the files of a folder must not import. */
function forbid(folder, message, group) {
  return {
    files: [`src/${folder}/**`],
    rules: { 'no-restricted-imports': ['error', { patterns: [{ group, message }] }] },
  };
}

export default tseslint.config(
  { ignores: ['dist/**', 'coverage/**', '.claude/**'] },
  js.configs.recommended,
  {
    files: ['**/*.ts'],
    extends: [...tseslint.configs.recommendedTypeChecked],
    languageOptions: { parserOptions: { projectService: true } },
    rules: { 'no-console': 'error' },
  },
  forbid('core', 'The core is pure: no files, no network, no commands.', [
    'node:*',
    '**/store/**',
    '**/commands/**',
    '**/cli.ts',
  ]),
  forbid('commands', 'Commands get the store as an argument; main.ts creates it.', [
    '**/store/**',
    '**/cli.ts',
    'node:fs',
    'node:fs/*',
  ]),
  forbid('store', 'The store does not know the commands.', [
    '**/commands/*',
    '!**/commands/command.ts',
    '**/cli.ts',
  ]),
);
