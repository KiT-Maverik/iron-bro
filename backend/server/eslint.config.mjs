import tseslint from 'typescript-eslint';
import importPlugin from 'eslint-plugin-import';

export default tseslint.config(
    {
        ignores: ['dist/**', 'node_modules/**'],
    },
    {
        files: ['**/*.ts', '**/*.tsx'],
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
                {
                    prefer: 'type-imports',
                    fixStyle: 'separate-type-imports',
                },
            ],
            'no-restricted-imports': [
                'error',
                {
                    paths: [
                        // Block direct src imports (use package exports)
                        {
                            name: '@art/contracts/src',
                            message:
                                'Do not import contracts internals directly. Use @art/contracts or specific package exports.',
                        },
                        {
                            name: '@art/api/src',
                            message: 'Do not import api internals directly. Use @art/api or specific package exports.',
                        },
                        {
                            name: '@art/db/src',
                            message:
                                'Do not import database internals directly. Use package exports (@art/db/schemas, @art/db/constraints, @art/db/tables).',
                        },
                    ],
                    patterns: [
                        // Block deep package src imports (should use package exports)
                        {
                            group: ['@art/contracts/src/**', '@art/contracts/src/**/*'],
                            message:
                                'Do not bypass package exports with direct source imports. Use @art/contracts or specific package exports.',
                        },
                        {
                            group: ['@art/api/src/**', '@art/api/src/**/*'],
                            message:
                                'Do not bypass package exports with direct source imports. Use @art/api or specific package exports.',
                        },
                        {
                            group: ['@art/db/src/**', '@art/db/src/**/*'],
                            message:
                                'Do not bypass package exports with direct source imports. Use @art/db/schemas, @art/db/constraints, or @art/db/tables.',
                        },
                        // Block deep relative src imports from contracts
                        {
                            group: ['../../shared/contracts/src/**', '../../shared/contracts/src/**/*'],
                            message:
                                'Do not bypass package exports with direct source imports. Use @art/contracts or specific package exports.',
                        },
                        // Block deep relative src imports from api
                        {
                            group: ['../../shared/api/src/**', '../../shared/api/src/**/*'],
                            message:
                                'Do not bypass package exports with direct source imports. Use @art/api or specific package exports.',
                        },
                        // Block deep relative src imports from api-hooks
                        {
                            group: ['../../shared/api-hooks/src/**', '../../shared/api-hooks/src/**/*'],
                            message:
                                'Do not bypass package exports with direct source imports. Use @art/api-hooks or specific package exports.',
                        },
                        // Block deep relative src imports from db (unless using official exports like /tables, /schemas)
                        {
                            group: ['../../shared/db/src/**', '../../shared/db/src/**/*'],
                            message:
                                'Do not bypass package exports with direct source imports. Use @art/db/schemas, @art/db/constraints, or @art/db/tables.',
                        },
                        // Block relative imports from frontend
                        {
                            group: ['../../frontend/**', '../../frontend/**/*'],
                            message: 'Server code should not import frontend code.',
                        },
                    ],
                },
            ],
        },
    },
);
