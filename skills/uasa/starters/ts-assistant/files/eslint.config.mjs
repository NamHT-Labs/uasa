import js from '@eslint/js';
import tseslint from 'typescript-eslint';

const OTHER_MODULE = {
  regex: String.raw`^(\.\./){2,}(?!shared/)[^./][^/]*/(domain|application|infrastructure|http)/`,
  message: 'Use another module only through its index.ts.',
};

/** The import rules of docs/ARCHITECTURE.md: what the files of one layer must not import. */
function layer(name, message, forbidden) {
  return {
    files: [`src/modules/*/${name}/**`],
    rules: {
      'no-restricted-imports': ['error', { patterns: [{ group: forbidden, message }, OTHER_MODULE] }],
    },
  };
}

export default tseslint.config(
  { ignores: ['dist/**', 'coverage/**', '.claude/**'] },
  js.configs.recommended,
  {
    files: ['**/*.ts'],
    extends: [...tseslint.configs.recommendedTypeChecked],
    languageOptions: { parserOptions: { projectService: true } },
  },
  layer('domain', 'Domain code is pure: no other layer, no framework, no I/O.', [
    '**/application/**',
    '**/infrastructure/**',
    '**/http/**',
    '**/prompts/**',
    '@anthropic-ai/*',
    'fastify',
    'zod',
    'node:*',
  ]),
  layer('application', 'Application code knows ports, not adapters, prompts or HTTP.', [
    '**/infrastructure/**',
    '**/http/**',
    '**/prompts/**',
    '@anthropic-ai/*',
    'fastify',
  ]),
  layer('infrastructure', 'Adapters do not know HTTP.', ['**/http/**', 'fastify']),
  layer('http', 'Routes call the application layer, never an adapter or a model.', [
    '**/infrastructure/**',
    '**/prompts/**',
    '@anthropic-ai/*',
  ]),
  {
    files: ['src/*.ts', 'src/modules/*/index.ts', 'evals/**'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              regex: String.raw`^(\./modules|\.\./src/modules|\.\.)/[^./][^/]*/(domain|application|infrastructure|http)/`,
              message: 'Use a module only through its index.ts.',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['src/shared/**', 'src/config/**'],
    rules: {
      'no-restricted-imports': [
        'error',
        { patterns: [{ group: ['**/modules/**'], message: 'Shared code does not know the modules.' }] },
      ],
    },
  },
);
