import tseslint from 'typescript-eslint';
import importPlugin from 'eslint-plugin-import';

/** Respect package boundaries; the backend may use @iron-bro/db/restricted but not source internals. */
export default tseslint.config(
    { ignores: ['dist/**', 'node_modules/**'] },
    {
        files: ['**/*.ts'],
        languageOptions: {
            ecmaVersion: 'latest',
            parser: tseslint.parser,
            sourceType: 'module',
        },
        plugins: {
            '@typescript-eslint': tseslint.plugin,
            import: importPlugin,
        },
        rules: {
            'import/no-relative-packages': 'error',
            '@typescript-eslint/consistent-type-imports': [
                'error',
                { prefer: 'type-imports', fixStyle: 'separate-type-imports' },
            ],
            'no-restricted-imports': [
                'error',
                {
                    paths: [
                        {
                            name: '@iron-bro/db/src',
                            message: 'Use @iron-bro/db/safe or @iron-bro/db/restricted public entrypoints.',
                        },
                        {
                            name: '@iron-bro/api/src',
                            message: 'Use @iron-bro/api or @iron-bro/api/mcp public entrypoints.',
                        },
                        {
                            name: '@iron-bro/contracts/src',
                            message: 'Use @iron-bro/contracts/api or @iron-bro/contracts/mcp public entrypoints.',
                        },
                    ],
                    patterns: [
                        {
                            group: ['@iron-bro/db/src/**', '@iron-bro/api/src/**', '@iron-bro/contracts/src/**'],
                            message: 'Do not import private package sources; use public exports.',
                        },
                        {
                            group: ['../../frontend/**', '../../../frontend/**'],
                            message: 'Backend runtime code must not import frontend implementation details.',
                        },
                    ],
                },
            ],
        },
    },
);
