import { defineConfig, globalIgnores } from 'eslint/config';
import globals from 'globals';
import eslintJs from '@eslint/js';
import eslintTs from 'typescript-eslint';
import { fixupPluginRules } from '@eslint/compat';
import prettier from 'eslint-plugin-prettier/recommended';
import importPlugin from 'eslint-plugin-import';
import pluginJest from 'eslint-plugin-jest';

export default defineConfig(
  globalIgnores(['**/build/']),

  {
    files: ['**/*.ts'],

    extends: [eslintJs.configs.recommended, eslintTs.configs.recommended],
    plugins: {
      import: fixupPluginRules(importPlugin)
    },
    settings: {
      'import/resolver': {
        typescript: {
          alwaysTryTypes: true
        },
        node: {
          extensions: ['.js', '.ts']
        }
      }
    },

    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser
    },

    rules: {
      semi: 'error',
      eqeqeq: 'error',
      'no-plusplus': 'error',
      'no-console': 'error',

      'no-unused-vars': 'off',
      '@typescript-eslint/no-unused-vars': [
        'error',
        {
          vars: 'all',
          args: 'after-used',
          caughtErrors: 'none',
          ignoreRestSiblings: true,
          argsIgnorePattern: '^_'
        }
      ],

      'object-shorthand': ['error', 'always'],
      'no-fallthrough': ['error', { commentPattern: 'break[\\s\\w]*omitted' }],
      'no-multiple-empty-lines': ['error', { max: 2, maxEOF: 0 }],
      'arrow-body-style': ['error', 'as-needed'],
      'import/no-unresolved': ['error', { caseSensitive: true }],
      'import/order': [
        'error',
        {
          groups: ['builtin', 'external', 'internal', ['parent', 'sibling', 'index'], 'object', 'type'],

          'newlines-between': 'always',

          alphabetize: {
            order: 'asc',
            caseInsensitive: true
          }
        }
      ],
      'import/first': 'error',
      'import/no-unresolved': ['error', { commonjs: true }],
      'import/no-default-export': 'off',
      'import/no-anonymous-default-export': 'off',
      '@typescript-eslint/consistent-type-imports': [
        'error',
        {
          prefer: 'type-imports',
          fixStyle: 'separate-type-imports'
        }
      ],
      'import/no-duplicates': [
        'error',
        {
          'prefer-inline': false
        }
      ]
    }
  },
  {
    files: ['**/*.test.ts'],

    plugins: {
      jest: pluginJest
    },

    languageOptions: {
      globals: pluginJest.environments.globals.globals
    },

    rules: {
      'jest/no-disabled-tests': 'warn',
      'jest/no-focused-tests': 'error',
      'jest/no-identical-title': 'error',
      'jest/prefer-to-have-length': 'warn',
      'jest/valid-expect': 'error'
    }
  },

  prettier
);
