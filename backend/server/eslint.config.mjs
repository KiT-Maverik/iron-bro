import tseslint from 'typescript-eslint';
import importPlugin from 'eslint-plugin-import';

/** Respect package boundaries; the backend may use @art/db/restricted but not source internals. */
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
                {prefer: 'type-imports', fixStyle: 'separate-type-imports'},
            ],
            'no-restricted-imports': [
                'error',
                {
                    paths: [
                        {
                            name: '@art/db/src',
                            message: 'Use @art/db/safe or @art/db/restricted public entrypoints.',
                        },
                        {
                            name: '@art/api/src',
                            message: 'Use @art/api or @art/api/mcp public entrypoints.',
                        },
                        {
                            name: '@art/contracts/src',
                            message: 'Use @art/contracts/api or @art/contracts/mcp public entrypoints.',
                        },
                    ],
                    patterns: [
                        {
                            group: ['@art/db/src/**', '@art/api/src/**', '@art/contracts/src/**'],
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
