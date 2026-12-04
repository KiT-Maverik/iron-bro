import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { format } from 'prettier';

const paths = [
    ['frontend/web/app/sets/SignalSetDetail.tsx', '../app/sets/SignalSetDetail.tsx'],
    ['frontend/web/app/sets/[id]/page.tsx', '../app/sets/[id]/page.tsx'],
] as const;

test('temporary formatter diagnostic', async () => {
    const results: { path: string; formatted: string }[] = [];
    for (const [path, relativePath] of paths) {
        const input = await readFile(new URL(relativePath, import.meta.url), 'utf8');
        const formatted = await format(input, {
            parser: 'typescript',
            singleQuote: true,
            semi: true,
            trailingComma: 'all',
            tabWidth: 4,
            useTabs: false,
            printWidth: 120,
        });
        results.push({ path, formatted });
    }
    // The CI dot reporter prints errors, but suppresses ordinary test console output.
    throw new Error('FORMAT_JSON_' + JSON.stringify(results));
});
