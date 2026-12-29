import js from '@eslint/js';
import tseslint from 'typescript-eslint';

const FOLDERS = 'controllers|dto|validators|services|repositories|entities|mappers|constants';

const OTHER_MODULE = {
  regex: String.raw`^(\.\./){2,}(?!common/)[^./][^/]*/(${FOLDERS})/`,
  message: 'Use another module only through its index.ts.',
};

/** The import rules of docs/ARCHITECTURE.md: what the files of one folder must not import. */
function folder(name, message, forbidden) {
  return {
    files: [`src/modules/*/${name}/**`],
    rules: {
      'no-restricted-imports': ['error', { patterns: [{ group: forbidden, message }, OTHER_MODULE] }],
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
  folder('entities', 'Entities are pure: no other folder, no framework, no I/O.', [
    ...UPWARD,
    'fastify',
    'zod',
    'node:*',
  ]),
  folder('constants', 'Constants import nothing of the module.', [...UPWARD, '**/entities/**']),
  folder('validators', 'Validators know rules, not the rest of the module.', [...UPWARD, 'fastify']),
  folder('services', 'Services know the repository interface, not its implementation and not HTTP.', [
    '**/controllers/**',
    '**/mappers/**',
    '**/dto/**',
    '**/in-memory-*',
    'fastify',
  ]),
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
    files: ['src/*.ts', 'src/modules/*/index.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              regex: String.raw`^(\./modules|\.\.)/[^./][^/]*/(${FOLDERS})/`,
              message: 'Use a module only through its index.ts.',
            },
          ],
        },
      ],
    },
  },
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
