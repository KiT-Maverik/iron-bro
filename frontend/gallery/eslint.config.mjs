import { globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';
import tseslint from 'typescript-eslint';
import importPlugin from 'eslint-plugin-import';
import { getRestrictedImportsConfig } from '../../eslint-rules.mjs';

export default tseslint.config(
    ...nextVitals,
    ...nextTs,
    globalIgnores([
        // Default ignores of eslint-config-next:
        '.next/**',
        'out/**',
        'build/**',
        'next-env.d.ts',
    ]),
    // Add architectural boundary rules
    {
        files: ['**/*.ts', '**/*.tsx'],
        languageOptions: {
            parser: tseslint.parser,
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
                }),
            ],
        },
    },
);
