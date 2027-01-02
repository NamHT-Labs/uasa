import { builtinModules } from 'node:module';
import js from '@eslint/js';
import tseslint from 'typescript-eslint';

const OTHER_MODULE = {
  regex: String.raw`^(\.\./){2,}(?!shared/)[^./][^/]*/(domain|application|infrastructure|http)/`,
  message: 'Use another module only through its index.ts.',
};

/** Every part of Node.js, with and without `node:`. */
const NODE = String.raw`^(node:|(${builtinModules.join('|')})(/|$))`;

/** The ways around a layer: the own index.ts, which has the adapters, and the files that assemble the application. */
const AROUND = String.raw`^(\.\./){1,2}index\.[jt]s$|^(\.\./){3,}((app|main)\.[jt]s$|config/)`;

const NO_DYNAMIC_IMPORT = {
  selector: 'ImportExpression, TSImportType',
  message: 'Import at the top of the file: the border rules do not see import().',
};

/** The import rules of docs/ARCHITECTURE.md: what the files of one layer must not import. */
function layer(name, message, forbidden, ...alsoForbidden) {
  const patterns = [AROUND, ...alsoForbidden].map((regex) => ({ regex, message }));
  return {
    files: [`src/modules/*/${name}/**`],
    rules: {
      'no-restricted-imports': [
        'error',
        { patterns: [{ group: forbidden, message }, ...patterns, OTHER_MODULE] },
      ],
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
  {
    // Everything, also a folder that does not exist yet. The blocks below replace this for the folders they name.
    files: ['src/**', 'evals/**'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              regex: String.raw`((^|/)modules/[^/]+|^\.\./[^./][^/]*)/(domain|application|infrastructure|http)/`,
              message: 'Use a module only through its index.ts.',
            },
          ],
        },
      ],
      'no-restricted-syntax': ['error', NO_DYNAMIC_IMPORT],
    },
  },
  layer(
    'domain',
    'Domain code is pure: no other layer, no framework, no I/O.',
    [
      '**/application/**',
      '**/infrastructure/**',
      '**/http/**',
      '**/prompts/**',
      '@anthropic-ai/*',
      'fastify',
      'zod',
    ],
    NODE,
  ),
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
    files: ['src/shared/**', 'src/config/**'],
    rules: {
      'no-restricted-imports': [
        'error',
        { patterns: [{ group: ['**/modules/**'], message: 'Shared code does not know the modules.' }] },
      ],
    },
  },
);
