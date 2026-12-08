import assert from 'node:assert/strict';
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { resolve, sep } from 'node:path';
import { build } from 'esbuild';
import { generatePublicTypes } from './generate-types.mjs';

const directory = resolve(import.meta.dirname, '..');
const dist = resolve(directory, 'dist');
await rm(dist, { recursive: true, force: true });
await mkdir(dist, { recursive: true });

const result = await build({
    absWorkingDir: directory,
    entryPoints: ['index.ts'],
    outfile: 'dist/index.js',
    bundle: true,
    platform: 'node',
    format: 'esm',
    target: 'node22',
    packages: 'bundle',
    external: ['zod', 'zod/*'],
    metafile: true,
    sourcemap: false,
    legalComments: 'none',
    logLevel: 'warning',
});

// The public bundle may embed PUBLIC wire validators (generated Zod and
// constants). It must never embed backend, DB tables or internal MCP transport.
const forbidden = [
    /(?:^|\/)backend\//,
    /(?:^|\/)frontend\/web\/mcp\//,
    /(?:^|\/)shared\/api\/dist\/mcp\//,
    /(?:^|\/)shared\/db\/dist\/(?!index\.safe\.js$|constants\/|schemas\/|errors\/reportRequired\.error\.js$)/,
    /(?:^|\/)node_modules\/(?:pg|drizzle-orm|drizzle-kit|postgres)(?:\/|$)/,
];
for (const input of Object.keys(result.metafile.inputs)) {
    const path = input.split(sep).join('/');
    if (path.endsWith('/shared/db/dist/tables/index.safe.js')) {
        // Compiled JS from a TS 'export type' barrel must have no runtime behavior.
        const contents = (await readFile(resolve(directory, input), 'utf8'))
            .replace(/^\/\/# sourceMappingURL=.*$/gm, '')
            .trim();
        assert(
            ['', 'export {};', 'export {}'].includes(contents),
            'DB safe type-only barrel acquired runtime code',
        );
        continue;
    }
    assert(!forbidden.some((expression) => expression.test(path)), 'Forbidden public MCP bundle input: ' + path);
}
const output = Object.values(result.metafile.outputs).find((entry) => entry.exports.includes('MCP_TOOL_DEFINITIONS'));
assert(output, 'The public MCP tool registry must be exported');
for (const imported of output.imports) {
    assert(
        imported.external && (imported.path === 'zod' || imported.path.startsWith('zod/')),
        'Unexpected production runtime import in public bundle: ' + imported.path,
    );
}
const source = await readFile(resolve(dist, 'index.js'), 'utf8');
for (const token of ['x-ironbro-internal-key', 'serviceToken', 'DATABASE_URL', '@iron-bro/db/restricted']) {
    assert(!source.includes(token), 'Internal server token/code leaked into public MCP bundle: ' + token);
}

await writeFile(resolve(dist, 'index.d.ts'), generatePublicTypes(), 'utf8');
console.log(
    'Public MCP bundle: ' + Object.keys(result.metafile.inputs).length + ' source modules; only zod is external.',
);
