import { builtinModules } from 'node:module';
import js from '@eslint/js';
import next from '@next/eslint-plugin-next';
import reactHooks from 'eslint-plugin-react-hooks';
import tseslint from 'typescript-eslint';

const OTHER_FEATURE = {
  regex: String.raw`^(@/features|(\.\./){2,})/?[^./][^/]*/(?!index\.ts$).+`,
  message: 'Use another feature only through its index.ts.',
};

const WIRE_FORMAT = {
  group: ['@*/contracts'],
  message: 'Only data/ knows what an API sends; it hands on the types of domain/.',
};

/** Every module of Node.js, with or without `node:`. */
const NODE_MODULES = String.raw`^(node:|(${builtinModules.join('|')})$)`;

/** The import rules of docs/ARCHITECTURE.md: what files must not import. */
function forbid(files, ...patterns) {
  return { files, rules: { 'no-restricted-imports': ['error', { patterns }] } };
}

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
  forbid(['src/features/*/*.{ts,tsx}'], OTHER_FEATURE, WIRE_FORMAT),
  forbid(
    ['src/features/*/domain/**'],
    OTHER_FEATURE,
    WIRE_FORMAT,
    {
      regex: NODE_MODULES,
      message: 'Domain code is pure: no Node.js modules.',
    },
    {
      group: [
        'react',
        'react-dom',
        'next',
        'next/**',
        'server-only',
        '**/data/**',
        '**/components/**',
        '**/actions.ts',
      ],
      message: 'Domain code is pure: no React, no Next.js, no data access.',
    },
  ),
  forbid(['src/features/*/data/**'], OTHER_FEATURE, {
    group: ['react', '**/components/**', '**/actions.ts'],
    message: 'Data access knows nothing about the interface.',
  }),
  forbid(['src/features/*/components/**'], OTHER_FEATURE, WIRE_FORMAT, {
    group: ['**/data/**', '**/actions.ts'],
    message: 'Components get data as props; the board of the feature loads it.',
  }),
  forbid(['src/app/**'], WIRE_FORMAT, {
    regex: String.raw`features/[^/]+/(?!index\.ts$).+`,
    message: 'Pages use a feature only through its index.ts.',
  }),
  forbid(['src/shared/**'], {
    group: ['**/features/**', '@/app/**'],
    message: 'Shared code does not know the features.',
  }),
);
