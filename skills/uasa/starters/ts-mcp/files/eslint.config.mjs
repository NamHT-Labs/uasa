import js from '@eslint/js';
import tseslint from 'typescript-eslint';

const OTHER_MODULE = {
  regex: String.raw`^(\.\./){2,}(?!shared/)[^./][^/]*/(domain|application|infrastructure|mcp)/`,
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
  layer('domain', 'Domain code is pure: no other layer, no protocol, no I/O.', [
    '**/application/**',
    '**/infrastructure/**',
    '**/mcp/**',
    '@modelcontextprotocol/*',
    'jose',
    'zod',
    'node:*',
  ]),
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
        {
          selector:
            "CallExpression[callee.property.name='registerTool'] > ObjectExpression:not(:has(> Property[key.name='scopeChallenge']))",
          message: 'Every tool names the scope it needs: scopeChallenge.',
        },
        {
          selector:
            "CallExpression[callee.property.name='object'] > ObjectExpression > Property[key.name=/^(user|owner|tenant|account|role|scope)(s|Id|_id)?$/]",
          message: 'Who is asking comes from the token, never from an argument.',
        },
      ],
    },
  },
  {
    files: ['src/*.ts', 'src/modules/*/index.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              regex: String.raw`^(\./modules|\.\.)/[^./][^/]*/(domain|application|infrastructure|mcp)/`,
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
