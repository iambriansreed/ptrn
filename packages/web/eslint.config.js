import js from '@eslint/js';
import eslintConfigPrettier from 'eslint-config-prettier';
import { defineConfig, globalIgnores } from 'eslint/config';
import globals from 'globals';
import tsEslint from 'typescript-eslint';

import ptrn from '../../scripts/eslint/unique-exported-type-names.mjs';

export default defineConfig([
    { languageOptions: { globals: { ...globals.browser, ...globals.node } } },
    js.configs.recommended,
    ...tsEslint.configs.recommended,
    eslintConfigPrettier,
    {
        plugins: { ptrn },
        rules: { 'ptrn/unique-exported-type-names': ['error', { root: import.meta.dirname }] },
    },
    globalIgnores(['node_modules/**', 'dist/', 'test-results/', 'playwright-report/']),
]);
