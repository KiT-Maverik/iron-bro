import tseslint from 'typescript-eslint';
import importPlugin from 'eslint-plugin-import';
import { getRestrictedImportsConfig } from '../../eslint-rules.mjs';

export default tseslint.config(
    {
        ignores: ['dist/**', 'node_modules/**', '**/docs/testing/coverage/**', '**/docs/testing/generated/**'],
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
                getRestrictedImportsConfig({
                    includeDb: true,
                    includeServer: true,
                    includeSrcImports: true,
                    includeAuthSchemas: true,
                }),
            ],
        },
    },
);
