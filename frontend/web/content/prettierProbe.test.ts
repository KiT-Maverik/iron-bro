import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { format } from 'prettier';

test('temporary formatting diagnostic (remove after use)', async () => {
    const path = 'frontend/web/app/qa/qa.module.css';
    const input = await readFile(new URL('../app/qa/qa.module.css', import.meta.url), 'utf8');
    const formatted = await format(input, {
        parser: 'css',
        singleQuote: true,
        semi: true,
        trailingComma: 'all',
        tabWidth: 4,
        useTabs: false,
        printWidth: 120,
    });
    throw new Error('FORMAT_JSON_' + JSON.stringify({ path, formatted }));
});
