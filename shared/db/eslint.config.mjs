import tseslint from 'typescript-eslint';
import importPlugin from 'eslint-plugin-import';

const restrictedIndexSourceSelector = String.raw`[source.value=/(\.restricted|\/restricted)(\.js)?$/]`;
const unsafeSchemasSourceSelector = String.raw`[source.value=/(^|\/)unsafe-schemas(\.js|\.ts)?$/]`;
const noRestrictedInSafeIndexesMessage =
    'Safe indexes must not depend on restricted indexes. Re-export or import only safe entrypoints.';
const noUnsafeSchemasImportsMessage =
    'unsafe-schemas is script-only input. Import it only from scripts/generateSafeSchemas/generateSafeSchemas.utils.ts';

export default tseslint.config(
    {
        ignores: ['dist/**', 'node_modules/**', 'drizzle/**'],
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
                    patterns: [
                        // Inside the db package, discourage importing from other packages
                        // Backend code should come from their own packages, not cross-package
                        {
                            group: ['@iron-bro/server/**'],
                            message: 'Database package should not depend on server code.',
                        },
                    ],
                },
            ],
        },
    },
    {
        files: ['src/**/index.safe.ts'],
        rules: {
            'no-restricted-syntax': [
                'error',
                {
                    selector: `ImportDeclaration${restrictedIndexSourceSelector}`,
                    message: noRestrictedInSafeIndexesMessage,
                },
                {
                    selector: `ExportNamedDeclaration${restrictedIndexSourceSelector}`,
                    message: noRestrictedInSafeIndexesMessage,
                },
                {
                    selector: `ExportAllDeclaration${restrictedIndexSourceSelector}`,
                    message: noRestrictedInSafeIndexesMessage,
                },
                {
                    selector: `ImportExpression${restrictedIndexSourceSelector}`,
                    message: noRestrictedInSafeIndexesMessage,
                },
            ],
        },
    },
    {
        files: ['**/*.ts', '**/*.tsx'],
        ignores: ['scripts/generateSafeSchemas/generateSafeSchemas.utils.ts'],
        rules: {
            'no-restricted-syntax': [
                'error',
                {
                    selector: `ImportDeclaration${unsafeSchemasSourceSelector}`,
                    message: noUnsafeSchemasImportsMessage,
                },
                {
                    selector: `ExportNamedDeclaration${unsafeSchemasSourceSelector}`,
                    message: noUnsafeSchemasImportsMessage,
                },
                {
                    selector: `ExportAllDeclaration${unsafeSchemasSourceSelector}`,
                    message: noUnsafeSchemasImportsMessage,
                },
                {
                    selector: `ImportExpression${unsafeSchemasSourceSelector}`,
                    message: noUnsafeSchemasImportsMessage,
                },
            ],
        },
    },
);
