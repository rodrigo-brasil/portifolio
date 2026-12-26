import js from '@eslint/js';
import react from 'eslint-plugin-react';
import reactHooks from 'eslint-plugin-react-hooks';
import globals from 'globals';

const forSource = (config) => ({ files: ['src/**/*.{js,jsx}'], ...config });

export default [
  { ignores: ['dist'] },
  js.configs.recommended,
  forSource(react.configs.flat.recommended),
  forSource(react.configs.flat['jsx-runtime']),
  forSource({
    plugins: { 'react-hooks': reactHooks },
    rules: { ...reactHooks.configs.recommended.rules, 'react/prop-types': 'off' },
    settings: { react: { version: 'detect' } },
    languageOptions: { globals: globals.browser },
  }),
  {
    files: ['*.js', 'scripts/**', 'tests/**'],
    languageOptions: { globals: { ...globals.node, ...globals.browser } },
  },
];
