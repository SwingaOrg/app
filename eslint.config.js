// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config')
const expoConfig = require('eslint-config-expo/flat')
const eslintPluginPrettierRecommended = require('eslint-plugin-prettier/recommended')
const unusedImports = require('eslint-plugin-unused-imports')

module.exports = defineConfig([
  expoConfig,
  eslintPluginPrettierRecommended,
  {
    plugins: {
      'unused-imports': unusedImports,
    },
    ignores: ['dist/*', '.agents/*'],
    settings: {
      'import/resolver': {
        typescript: { project: './jsconfig.json' },
        node: true,
      },
    },
    rules: {
      semi: ['error', 'never'],
      'import/order': [
        'warn',
        {
          groups: [
            'builtin', // Node.js built-in modules (e.g., fs, path)
            'external', // External dependencies (e.g., react, react-native)
            'internal', // Aliased imports (e.g., @/components)
            'parent', // Imports from parent directories (e.g., ../values/constants)
            'sibling', // Imports from sibling files (e.g., ./helpers)
            'index', // Imports from index files (e.g., ./index)
          ],
          pathGroups: [
            {
              pattern: '@/**', // Custom alias group (e.g., @/components)
              group: 'internal',
              position: 'before',
            },
            {
              pattern: '@old/**',
              group: 'internal',
              position: 'before',
            },
          ],
          pathGroupsExcludedImportTypes: ['builtin', 'external'], // Exclude from reordering
          alphabetize: {
            order: 'asc', // Alphabetical order
            caseInsensitive: true, // Ignore case sensitivity when sorting
          },
          'newlines-between': 'always', // Add new lines between groups
        },
      ],
      'unused-imports/no-unused-imports': 'warn',
      'react/display-name': 'off',
      'react-hooks/refs': 'off',
      'react-hooks/set-state-in-effect': 'off',
      'prettier/prettier': ['warn'],
    },
  },
])
