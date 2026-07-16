import { config } from '@repo/eslint-config/base';
import globals from 'globals';

/** @type {import("eslint").Linter.Config[]} */
export default [
    ...config,
    {
        languageOptions: {
            globals: globals.node,
        },
        rules: {
            // Express's error-handler signature requires all 4 params
            // (err, req, res, next) even when unused — matches this
            // codebase's existing `_req`/`_next` convention.
            '@typescript-eslint/no-unused-vars': [
                'warn',
                { argsIgnorePattern: '^_' },
            ],
        },
    },
];
