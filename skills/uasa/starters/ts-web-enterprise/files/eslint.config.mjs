import { builtinModules } from 'node:module';
import js from '@eslint/js';
import next from '@next/eslint-plugin-next';
import reactHooks from 'eslint-plugin-react-hooks';
import tseslint from 'typescript-eslint';

const OTHER_FEATURE = {
  regex: String.raw`^(@/features|(\.\./){2,}(?!common/))/?[^./][^/]*/(?!index\.ts$).+`,
  message: 'Use another feature only through its index.ts.',
};

/** Every module of Node.js, with or without `node:`. */
const NODE_MODULES = String.raw`^(node:|(${builtinModules.join('|')})$)`;

/** The import rules of docs/ARCHITECTURE.md: what files must not import. */
function forbid(files, ...patterns) {
  return { files, rules: { 'no-restricted-imports': ['error', { patterns }] } };
}
const folder = (name, message, group, ...more) =>
  forbid([`src/features/*/${name}/**`], OTHER_FEATURE, { group, message }, ...more);

const UI = ['react', 'react-dom', 'next', 'next/**', '**/components/**', '**/hooks/**', '**/actions/**'];

export default tseslint.config(
  {
    ignores: [
      '.next/**',
      'coverage/**',
      '.claude/**',
      'next-env.d.ts',
      'test-results/**',
      'playwright-report/**',
    ],
  },
  js.configs.recommended,
  {
    files: ['**/*.{ts,tsx}'],
    extends: [...tseslint.configs.recommendedTypeChecked],
    languageOptions: { parserOptions: { projectService: true } },
    plugins: { 'react-hooks': reactHooks, '@next/next': next },
    rules: {
      ...reactHooks.configs.recommended.rules,
      ...next.configs.recommended.rules,
      ...next.configs['core-web-vitals'].rules,
      // A form accepts an async server action.
      '@typescript-eslint/no-misused-promises': ['error', { checksVoidReturn: { attributes: false } }],
    },
  },
  forbid(['src/features/**'], OTHER_FEATURE),
  ...['types', 'constants', 'validators', 'dto', 'mappers'].map((name) =>
    folder(
      name,
      'Types, rules and mappers are pure: no React, no Next.js, no data access.',
      [...UI, 'server-only', '**/services/**'],
      { regex: NODE_MODULES, message: 'Types, rules and mappers are pure: no Node.js modules.' },
    ),
  ),
  folder('actions', 'Actions do not know the components.', ['**/components/**']),
  folder('services', 'Data access knows nothing about the interface.', UI),
  ...['components', 'hooks'].map((name) =>
    folder(name, 'Components and hooks get data and actions from their caller.', [
      '**/services/**',
      '**/actions/**',
      '**/dto/**',
    ]),
  ),
  forbid(['src/app/**'], {
    regex: String.raw`features/[^/]+/(?!index\.ts$).+`,
    message: 'Pages use a feature only through its index.ts.',
  }),
  forbid(['src/common/**'], {
    group: ['**/features/**', '@/app/**'],
    message: 'Common code does not know the features.',
  }),
);
