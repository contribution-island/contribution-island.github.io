import js from '@eslint/js';
import globals from 'globals';

export default [
  { ignores: ['dist'] },
  js.configs.recommended,
  {
    languageOptions: { globals: { ...globals.browser } },
    rules: {
      curly: ['error', 'all'],
      'one-var': ['error', 'never'],
      'no-empty': ['error', { allowEmptyCatch: true }],
    },
  },
  { files: ['tests/**', 'dev/**', '*.config.js'], languageOptions: { globals: globals.node } },
];
