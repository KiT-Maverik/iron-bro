import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../../', import.meta.url));
const packagePath = 'tools/mcp-public';
const manifest = JSON.parse(readFileSync(join(root, packagePath, 'package.json'), 'utf8'));
const packageName = manifest.name;
const forbiddenDependencies = new Set([
    '@iron-bro/db',
    '@iron-bro/contracts',
    '@iron-bro/api',
    'drizzle-orm',
    'drizzle-kit',
    'pg',
    'postgres',
    '@neondatabase/serverless',
]);
const allowedFiles = new Set(['package.json', 'README.md', 'dist/index.js', 'dist/index.d.ts']);
const temp = mkdtempSync(join(tmpdir(), 'iron-bro-public-mcp-'));

function run(command, args, cwd = root) {
    const result = spawnSync(command, args, { cwd, encoding: 'utf8', timeout: 180000 });
    if (result.error || result.status !== 0) {
        throw new Error(
            command +
                ' ' +
                args.join(' ') +
                ' failed:\n' +
                (result.error?.stack ?? '') +
                '\n' +
                result.stdout +
                '\n' +
                result.stderr,
        );
    }
    return result.stdout.trim();
}
function inspectPackFiles(files, label) {
    assert.deepEqual(
        [...files].sort(),
        [...allowedFiles].sort(),
        label + ' contains missing or unexpected files (including DB internals)',
    );
    for (const path of files) {
        assert(
            !/(^|\/)(src|node_modules|migrations|scripts|db|restricted)(\/|$)/i.test(path),
            'Unsafe npm tar path: ' + path,
        );
    }
}
function inspectDependencyTree(dependencies, location = 'consumer') {
    for (const [name, value] of Object.entries(dependencies ?? {})) {
        assert(!forbiddenDependencies.has(name), 'Forbidden installed dependency at ' + location + ': ' + name);
        inspectDependencyTree(value.dependencies, location + '/' + name);
    }
}

try {
    assert.deepEqual(Object.keys(manifest.dependencies), ['zod'], 'Public runtime package may depend only on Zod');
    assert(!manifest.private, 'Public npm distribution must not accidentally be an unpublishable private package');

    const dry = JSON.parse(run('npm', ['pack', '--dry-run', '--json', '--workspace', packageName]));
    assert.equal(dry.length, 1);
    inspectPackFiles(
        dry[0].files.map((file) => file.path),
        'npm pack --dry-run',
    );

    const packed = JSON.parse(run('npm', ['pack', '--json', '--workspace', packageName, '--pack-destination', temp]));
    assert.equal(packed.length, 1);
    inspectPackFiles(
        packed[0].files.map((file) => file.path),
        'npm pack',
    );
    const archive = join(temp, packed[0].filename);
    const entries = run('tar', ['-tzf', archive]).split('\n');
    inspectPackFiles(
        entries.map((entry) => entry.replace(/^package\//, '')),
        'real .tgz',
    );

    const js = run('tar', ['-xOzf', archive, 'package/dist/index.js']);
    const declarations = run('tar', ['-xOzf', archive, 'package/dist/index.d.ts']);
    const shippedManifest = JSON.parse(run('tar', ['-xOzf', archive, 'package/package.json']));
    assert.deepEqual(Object.keys(shippedManifest.dependencies), ['zod']);
    for (const content of [js, declarations]) {
        for (const marker of [
            '@iron-bro/db',
            '@iron-bro/contracts',
            '@iron-bro/api',
            'x-ironbro-internal-key',
            'serviceToken',
            'DATABASE_URL',
            'drizzle-orm',
            'node_modules/pg',
            'index.restricted',
        ]) {
            assert(!content.includes(marker), 'Forbidden implementation reference in packed artifact: ' + marker);
        }
    }
    assert.match(declarations, /export type McpToolInput</, 'Public MCP tool input types must ship');
    assert.match(declarations, /export declare function listSignalSets/, 'Public HTTP API declarations must ship');

    const consumer = join(temp, 'consumer');
    mkdirSync(consumer);
    writeFileSync(
        join(consumer, 'package.json'),
        JSON.stringify({
            name: 'iron-bro-public-mcp-smoke',
            private: true,
            type: 'module',
        }),
    );
    run(
        'npm',
        ['install', '--omit=dev', '--no-package-lock', '--ignore-scripts', '--no-audit', '--no-fund', archive],
        consumer,
    );
    const tree = JSON.parse(run('npm', ['ls', '--omit=dev', '--all', '--json'], consumer));
    inspectDependencyTree(tree.dependencies);

    const scopeDir = join(consumer, 'node_modules', '@iron-bro');
    if (readdirSync(join(consumer, 'node_modules')).includes('@iron-bro')) {
        assert.deepEqual(readdirSync(scopeDir), ['mcp-public'], 'Only the public Iron Bro package may be installed');
    }

    const runtime = String.raw`import assert from 'node:assert/strict';
import * as pkg from '@iron-bro/mcp-public';
assert(pkg.MCP_TOOL_DEFINITIONS.get_sets, 'MCP schema registry missing');
assert(pkg.MCP_TOOL_DEFINITIONS.start_review, 'Review schemas missing');
assert(pkg.GetSets_Input_Schema.safeParse({}).success, 'Canonical MCP schema not functional');
assert(pkg.ListSignalSets_Input_Schema.safeParse({}).success, 'Public catalog schema not exported');
assert.equal(typeof pkg.GetSignalSet_Output_Schema.parse, 'function');
assert.equal(typeof pkg.IRON_BRO_MCP_INSTRUCTIONS, 'string');
const result = await pkg.listSignalSets({
    baseUrl: 'https://public.example.test',
    fetcher: async (request, init) => {
        assert.equal(new URL(request).hostname, 'public.example.test');
        assert.equal(init.method, 'GET');
        assert(!new Headers(init.headers).has('x-ironbro-internal-key'));
        return new Response(JSON.stringify({ sets: [], totalCount: 0 }), {
            status: 200, headers: { 'content-type': 'application/json' },
        });
    },
});
assert.deepEqual(result, { sets: [], totalCount: 0 });
assert.equal(typeof pkg.getSignalSet, 'function');`;
    run('node', ['--input-type=module', '--eval', runtime], consumer);

    const types = String.raw`import { GetSets_Input_Schema, ListSignalSets_Input_Schema, MCP_TOOL_DEFINITIONS, listSignalSets } from '@iron-bro/mcp-public';
import type { GetSets_Input, McpToolName, McpToolInput, PublicApiOptions } from '@iron-bro/mcp-public';
const name: McpToolName = 'get_sets';
const input: McpToolInput<'get_sets'> = {};
const parsed: GetSets_Input = GetSets_Input_Schema.parse(input);
const publicQuery = ListSignalSets_Input_Schema.parse({});
const options: PublicApiOptions = { baseUrl: 'https://public.example.test' };
void [name, parsed, publicQuery, options, MCP_TOOL_DEFINITIONS.get_sets, listSignalSets];`;
    writeFileSync(join(consumer, 'types.mts'), types);
    writeFileSync(
        join(consumer, 'tsconfig.json'),
        JSON.stringify({
            compilerOptions: {
                target: 'ES2022',
                module: 'NodeNext',
                moduleResolution: 'NodeNext',
                strict: true,
                skipLibCheck: false,
                noEmit: true,
                lib: ['ES2022', 'DOM'],
                types: [],
            },
            include: ['types.mts'],
        }),
    );
    run('node', [resolve(root, 'node_modules/typescript/bin/tsc'), '-p', 'tsconfig.json'], consumer);

    console.log('Public MCP npm isolation verified: dry-run, tarball, install tree, runtime, TypeScript.');
} finally {
    rmSync(temp, { recursive: true, force: true });
}
