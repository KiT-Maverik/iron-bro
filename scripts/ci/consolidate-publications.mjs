#!/usr/bin/env node
/** PR #85: deterministic, auditable bibliography identity normalization; no DB writes. */
import assert from 'node:assert/strict';
import { readFile, writeFile, readdir, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join, relative, resolve } from 'node:path';
import { PublicationSeed_Schema } from '../../shared/db/src/schemas/publication.schema.js';
import { curatedBookPublicationSeeds } from '../../db-migrations/publications/curated-books.js';
import { curatedStandardPublicationSeeds } from '../../db-migrations/publications/curated-standards.js';

const repo = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const pubDir = join(repo, 'db-migrations/publications');
const candidatesDir = join(pubDir, 'candidates');
const reportFile = join(repo, 'docs/signal-migration/publication-consolidation.json');
const doWrite = process.argv.includes('--write');

async function walk(dir) {
    if (!existsSync(dir)) return [];
    const result = [];
    for (const entry of await readdir(dir, { withFileTypes: true })) {
        const path = join(dir, entry.name);
        if (entry.isDirectory()) result.push(...(await walk(path)));
        else if (entry.isFile()) result.push(path);
    }
    return result.sort();
}
const identity = (s) =>
    s.url ? JSON.stringify([s.type, new URL(s.url).href]) : JSON.stringify(['NO_URL', s.type, s.slug]);
const weight = (row) => {
    const slug = row.seed.slug;
    return (/^agent\d+-/.test(slug) ? 100000 : 0) + (slug.startsWith('article-') ? 500 : 0) + slug.length;
};
const discrepancy = (winner, challenger) => {
    const differences = [];
    for (const key of ['title', 'year', 'publisher', 'authors']) {
        const a = winner.seed[key],
            b = challenger.seed[key];
        if (a == null || b == null) continue;
        if (JSON.stringify(a).normalize('NFKC').toLowerCase() !== JSON.stringify(b).normalize('NFKC').toLowerCase())
            differences.push({ field: key, chosen: a, competing: b });
    }
    return differences;
};

async function main() {
    const baseline = [...curatedBookPublicationSeeds, ...curatedStandardPublicationSeeds].map((seed) => ({
        seed: PublicationSeed_Schema.parse(seed),
        source: 'baseline',
    }));
    const files = (await walk(candidatesDir)).filter((path) => path.endsWith('.ts'));
    const candidates = [];
    for (const file of files) {
        const module = await import(pathToFileURL(file).href);
        const seed = PublicationSeed_Schema.parse(module.default);
        assert.ok(file.endsWith('/' + seed.slug + '.ts'), 'Candidate slug/filename mismatch: ' + file);
        candidates.push({ seed, source: relative(pubDir, file).replaceAll('\\', '/') });
    }
    const bySlug = new Map(),
        byIdentity = new Map();
    for (const row of [...baseline, ...candidates]) {
        assert.ok(!bySlug.has(row.seed.slug), 'Duplicate publication slug ' + row.seed.slug);
        bySlug.set(row.seed.slug, row);
        const key = identity(row.seed),
            group = byIdentity.get(key) ?? [];
        group.push(row);
        byIdentity.set(key, group);
    }
    const winners = [],
        aliases = new Map(),
        duplicates = [],
        metadataConflicts = [];
    for (const [key, group] of byIdentity) {
        const winner =
            group.find((x) => x.source === 'baseline') ??
            [...group].sort((a, b) => weight(a) - weight(b) || a.seed.slug.localeCompare(b.seed.slug))[0];
        winners.push(winner);
        for (const row of group) {
            aliases.set(row.seed.slug, winner.seed.slug);
            if (row !== winner) {
                const differences = discrepancy(winner, row);
                if (differences.length)
                    metadataConflicts.push({
                        identity: JSON.parse(key),
                        canonical: winner.seed.slug,
                        alias: row.seed.slug,
                        differences,
                    });
            }
        }
        if (group.length > 1)
            duplicates.push({
                identity: JSON.parse(key),
                canonicalSlug: winner.seed.slug,
                allSlugs: group.map((x) => x.seed.slug),
                sourcePaths: group.map((x) => x.source),
            });
    }
    const accepted = winners
        .filter((x) => x.source !== 'baseline')
        .sort((a, b) => a.seed.slug.localeCompare(b.seed.slug));
    const signalFiles = (await walk(join(repo, 'db-migrations/signals'))).filter((path) => path.endsWith('.ts'));
    assert.equal(signalFiles.length, 759, 'Must have all 759 mapped signal seeds');
    const citationRegex = /supportingPublications:\s*\[([\s\S]*?)\](?=\s*,)/g;
    const missing = [],
        changed = [];
    let totalReferences = 0,
        remapped = 0,
        duplicateRefsRemoved = 0;
    for (const path of signalFiles) {
        const before = await readFile(path, 'utf8');
        let occurrences = 0;
        const after = before.replace(citationRegex, (full, body) => {
            occurrences++;
            const m = [...body.matchAll(/(['"])([a-z0-9]+(?:-[a-z0-9]+)*)\1/g)];
            const remainder = body.replace(/(['"])([a-z0-9]+(?:-[a-z0-9]+)*)\1\s*,?/g, '');
            assert.ok(!remainder.trim(), 'Unexpected citation expression: ' + relative(repo, path));
            assert.ok(m.length, 'Empty publication array: ' + relative(repo, path));
            const out = [];
            for (const item of m) {
                totalReferences++;
                const key = item[2],
                    target = aliases.get(key);
                if (!target) {
                    missing.push({ file: relative(repo, path), slug: key });
                    continue;
                }
                if (target !== key) remapped++;
                if (out.includes(target)) duplicateRefsRemoved++;
                else out.push(target);
            }
            return 'supportingPublications: [' + out.map((s) => JSON.stringify(s)).join(', ') + ']';
        });
        assert.ok(occurrences <= 1, 'Multiple citation properties: ' + path);
        if (before !== after) changed.push({ path, after });
    }
    assert.deepEqual(missing, [], 'All signal references must match curated baseline or source candidates');
    const imports = accepted.map((row, n) => ({
        ...row,
        name: 'publication' + String(n).padStart(3, '0'),
    }));
    const generated = [
        "import type { PublicationSeed } from '../../shared/db/src/schemas/publication.schema.js';",
        ...imports.map((x) => 'import ' + x.name + " from './" + x.source.replace(/\.ts$/, '.js') + "';"),
        '',
        '/** Exactly one source per (type, canonical URL). Aliases are in publication-consolidation.json. */',
        'export const approvedPublicationSeeds = [',
        ...imports.map((x) => '    ' + x.name + ','),
        '] as const satisfies readonly PublicationSeed[];',
        '',
    ].join('\n');
    const registry = [
        "import type { PublicationSeed } from '../../shared/db/src/schemas/publication.schema.js';",
        "import { curatedBookPublicationSeeds } from './curated-books.js';",
        "import { curatedStandardPublicationSeeds } from './curated-standards.js';",
        "import { approvedPublicationSeeds } from './approved-candidates.js';",
        '',
        '/** Canonical source bibliography; UUIDs are allocated by PostgreSQL. */',
        'export const publicationSeeds = [',
        '    ...curatedBookPublicationSeeds,',
        '    ...curatedStandardPublicationSeeds,',
        '    ...approvedPublicationSeeds,',
        '] as const satisfies readonly PublicationSeed[];',
        '',
        "export type PublicationSlug = (typeof publicationSeeds)[number]['slug'];",
        'export const publicationSlugs: readonly PublicationSlug[] = publicationSeeds.map((seed) => seed.slug);',
        'export const isPublicationSlug = (value: string): value is PublicationSlug =>',
        '    (publicationSlugs as readonly string[]).includes(value);',
        'export const unresolvedPublicationIds: Readonly<Record<PublicationSlug, null>> = Object.freeze(',
        '    Object.fromEntries(publicationSlugs.map((slug) => [slug, null])),',
        ') as Record<PublicationSlug, null>;',
        '',
    ].join('\n');
    const report = {
        schemaVersion: 1,
        basis: 'PR #85 source candidates, no external source/content truth verification',
        baselineCount: baseline.length,
        candidateCount: candidates.length,
        acceptedCandidateCount: accepted.length,
        canonicalCount: winners.length,
        duplicateUrlGroups: duplicates.length,
        aliasesRemapped: [...aliases].filter(([a, b]) => a !== b).length,
        metadataConflicts: metadataConflicts.length,
        signalCount: signalFiles.length,
        originalCitationReferences: totalReferences,
        remappedCitationReferences: remapped,
        citationDuplicatesRemoved: duplicateRefsRemoved,
        rewrittenSignalFiles: changed.length,
        duplicateIdentityDetails: duplicates,
        divergentMetadataDetails: metadataConflicts,
        editorialStatus:
            'Identity-based consolidation only; conflicting publication claims require human/agent verification',
    };
    if (doWrite) {
        for (const { path, after } of changed) await writeFile(path, after);
        await writeFile(join(pubDir, 'approved-candidates.ts'), generated);
        await writeFile(join(pubDir, 'index.ts'), registry);
        await mkdir(dirname(reportFile), { recursive: true });
        await writeFile(reportFile, JSON.stringify(report, null, 2) + '\n');
    }
    console.log(
        'Publication consolidation:',
        JSON.stringify({
            candidates: candidates.length,
            accepted: accepted.length,
            totalCanonical: winners.length,
            duplicateUrlGroups: duplicates.length,
            metadataConflicts: metadataConflicts.length,
            sourceSignals: signalFiles.length,
            references: totalReferences,
            remapped,
            duplicateRefsRemoved,
            changedSignals: changed.length,
            write: doWrite,
        }),
    );
}
main().catch((err) => {
    console.error(err);
    process.exitCode = 1;
});
