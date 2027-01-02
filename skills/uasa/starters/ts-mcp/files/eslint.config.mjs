import { builtinModules } from 'node:module';
import js from '@eslint/js';
import tseslint from 'typescript-eslint';

const OTHER_MODULE = {
  regex: String.raw`^(\.\./){2,}(?!shared/)[^./][^/]*/(domain|application|infrastructure|mcp)/`,
  message: 'Use another module only through its index.ts.',
};

/** Every part of Node.js, with and without `node:`. */
const NODE = String.raw`^(node:|(${builtinModules.join('|')})(/|$))`;

/** The ways around a layer: the own index.ts, which has the adapters, and the files that assemble the application. */
const AROUND = String.raw`^(\.\./){1,2}index\.[jt]s$|^(\.\./){3,}((app|main|serve)\.[jt]s$|config/)`;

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
    files: ['src/**'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              regex: String.raw`((^|/)modules/[^/]+|^\.\./[^./][^/]*)/(domain|application|infrastructure|mcp)/`,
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
    'Domain code is pure: no other layer, no protocol, no I/O.',
    ['**/application/**', '**/infrastructure/**', '**/mcp/**', '@modelcontextprotocol/*', 'jose', 'zod'],
    NODE,
  ),
  layer('application', 'Application code knows ports, not adapters or the protocol.', [
    '**/infrastructure/**',
    '**/mcp/**',
    '@modelcontextprotocol/*',
    'jose',
  ]),
  layer('infrastructure', 'Adapters do not know the protocol.', ['**/mcp/**', '@modelcontextprotocol/*']),
  layer('mcp', 'Tools call the application layer, never an adapter.', ['**/infrastructure/**']),
  {
    files: ['src/modules/*/mcp/**'],
    rules: {
      'no-restricted-syntax': [
        'error',
        NO_DYNAMIC_IMPORT,
        {
          selector:
            "CallExpression[callee.property.name='registerTool'] > ObjectExpression:not(:has(> Property[key.name='scopeChallenge']))",
          message: 'Every tool names the scope it needs: scopeChallenge.',
        },
        {
          selector:
            'CallExpression[callee.property.name=/^(object|strictObject|looseObject|extend|safeExtend)$/] > ObjectExpression > Property[key.name=/^(user|owner|tenant|account|role|scope)(s|_?([Ii]d|[Nn]ame|[Ee]mail)s?)?$/]',
          message: 'Who is asking comes from the token, never from an argument.',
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
