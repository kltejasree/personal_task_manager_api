import {FlatCompat} from '@eslint/eslintrc';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const compat = new FlatCompat({
  baseDirectory: __dirname,
});

export default [
  ...compat.extends('google'),

  {
    files: ['**/*.js'],

    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: {
        process: 'readonly',
        console: 'readonly',
        __dirname: 'readonly',
        __filename: 'readonly',
      },
    },

    rules: {
      'no-unused-vars': [
        'error',
        {
          vars: 'all',
          args: 'none',
          ignoreRestSiblings: true,
          varsIgnorePattern: '^_',
        },
      ],
      'new-cap': ['error', {
        capIsNew: false,
        newIsCap: true,
        capIsNewExceptions: ['Router'],
      }],
      'require-jsdoc': 'off',
      'valid-jsdoc': 'off',
    },
  },

  {
    ignores: [
      'node_modules/',
      'coverage/',
      'logs/',
      'dist/',
      '.dockerignore',
      'Dockerfile',
    ],
  },
];
