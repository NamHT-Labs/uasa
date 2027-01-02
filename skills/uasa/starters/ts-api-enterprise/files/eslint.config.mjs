import { builtinModules } from 'node:module';
import js from '@eslint/js';
import tseslint from 'typescript-eslint';

const FOLDERS = 'controllers|dto|validators|services|repositories|entities|mappers|constants';

const OTHER_MODULE = {
  regex: String.raw`^(\.\./){2,}(?!common/)[^./][^/]*/(${FOLDERS})/`,
  message: 'Use another module only through its index.ts.',
};

/** Every part of Node.js, with and without `node:`. */
const NODE = String.raw`^(node:|(${builtinModules.join('|')})(/|$))`;

/** The ways around a folder: the own index.ts, which has the adapters, and the files that assemble the application. */
const AROUND = String.raw`^(\.\./){1,2}index\.[jt]s$|^(\.\./){3,}((app|main)\.[jt]s$|config/)`;

const NO_DYNAMIC_IMPORT = {
  selector: 'ImportExpression, TSImportType',
  message: 'Import at the top of the file: the border rules do not see import().',
};

/** The import rules of docs/ARCHITECTURE.md: what the files of one folder must not import. */
function folder(name, message, forbidden, ...alsoForbidden) {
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

const UPWARD = ['**/controllers/**', '**/services/**', '**/repositories/**', '**/mappers/**', '**/dto/**'];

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
    files: ['src/**'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              regex: String.raw`((^|/)modules/[^/]+|^\.\./[^./][^/]*)/(${FOLDERS})/`,
              message: 'Use a module only through its index.ts.',
            },
          ],
        },
      ],
      'no-restricted-syntax': ['error', NO_DYNAMIC_IMPORT],
    },
  },
  folder(
    'entities',
    'Entities are pure: no other folder, no framework, no I/O.',
    [...UPWARD, '**/validators/**', 'fastify', 'zod'],
    NODE,
  ),
  folder('constants', 'Constants import nothing of the module.', [
    ...UPWARD,
    '**/entities/**',
    '**/validators/**',
  ]),
  folder(
    'validators',
    'Validators know rules, not the rest of the module.',
    [...UPWARD, '**/entities/**', 'fastify'],
    NODE,
  ),
  folder('services', 'Services know the repository interface, not its implementation and not HTTP.', [
    '**/controllers/**',
    '**/mappers/**',
    '**/dto/**',
    '**/in-memory-*',
    'fastify',
  ]),
  {
    // The interface of a repository is a type. What a service imports from there as a value is an implementation.
    files: ['src/modules/*/services/**/*.ts'],
    rules: {
      '@typescript-eslint/no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['**/repositories/**'],
              allowTypeImports: true,
              message: 'Services know the repository interface, not its implementation: use `import type`.',
            },
          ],
        },
      ],
    },
  },
  folder('repositories', 'Repositories only store.', [
    '**/controllers/**',
    '**/services/**',
    '**/mappers/**',
    '**/dto/**',
    'fastify',
  ]),
  folder('dto', 'DTOs describe the wire and nothing else.', [
    '**/controllers/**',
    '**/services/**',
    '**/repositories/**',
    '**/entities/**',
    '**/mappers/**',
  ]),
  folder('mappers', 'Mappers translate between entities and DTOs.', [
    '**/controllers/**',
    '**/services/**',
    '**/repositories/**',
    'fastify',
  ]),
  folder('controllers', 'Controllers call services, never a repository.', ['**/repositories/**']),
  {
    files: ['src/common/**', 'src/config/**'],
    rules: {
      'no-restricted-imports': [
        'error',
        { patterns: [{ group: ['**/modules/**'], message: 'Common code does not know the modules.' }] },
      ],
    },
  },
);
