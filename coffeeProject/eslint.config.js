
import js from '@eslint/js';

export default [
  js.configs.recommended,
  {
    files: ['**/*.js'],
    languageOptions: {
      globals: {
        // Node.js globals
        console: 'readonly',
        process: 'readonly',
        module: 'readonly',
        require: 'readonly',
        __dirname: 'readonly',

        // Browser globals
        window: 'readonly',
        fetch: 'readonly',
        document: 'readonly',
        alert: 'readonly',
        axios: 'readonly',
        localStorage: 'readonly',  

        // Mocha testing globals
        describe: 'readonly',
        it: 'readonly',
        before: 'readonly',
        after: 'readonly',
        beforeEach: 'readonly',   // ✅ add this
        global: 'readonly',   
      },
    },
    rules: {
      'no-unused-vars': 'warn',
      'no-console': 'off',
      eqeqeq: 'error',
      semi: ['error', 'always'],
      quotes: ['warn', 'single'],
    },
  },
];

