import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { readFile, readdir } from 'node:fs/promises';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { SignalAuthoring_Schema } from '../shared/db/src/schemas/signalAuthoring.schema.js';
import { PublicationSeed_Schema } from '../shared/db/src/schemas/publication.schema.js';
import { isSignalSetSlug } from './signal-sets/index.js';
import { publicationSeeds } from './publications/index.js';

import { loadReviewedCatalog } from './loadReviewedCatalog.js';
import { normalizeTrustedSignalSeed } from './importCatalog.js';
import { newPublicationSeeds } from './publications/new-publications.js';
import { newSignalSeeds } from './new-signals/index.js';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const strict = process.argv.includes('--strict');
const sourceCount = 759;

async function walk(dir: string): Promise<string[]> {
    if (!existsSync(dir)) return [];
    const results: string[] = [];
    for (const entry of await readdir(dir, { withFileTypes: true })) {
        const full = join(dir, entry.name);
        if (entry.isDirectory()) results.push(...(await walk(full)));
        else if (entry.isFile()) results.push(relative(root, full).replaceAll('\\', '/'));
    }
    return results;
}

function fields(source: string): Record<string, string> {
    const main = source.replace(/^---\s*\n[\s\S]*?\n---\s*\n/, '');
    const sections = main.split(/^## /m);
    const result: Record<string, string> = {};
    for (const section of sections.slice(1)) {
        const index = section.indexOf('\n');
        if (index < 0) continue;
        result[section.slice(0, index).trim().toLowerCase()] = section.slice(index + 1).trim();
    }
    return result;
}

async function run(): Promise<void> {
    const paths = new Map<string, number>();
    const expected = new Map<string, string>();
    for (let agent = 1; agent <= 8; agent++) {
        const id = String(agent).padStart(2, '0');
        const assignment = JSON.parse(
            await readFile(join(root, 'docs/signal-migration', `agent-${id}.json`), 'utf8'),
        ) as { sources: string[]; sourceCount: number };
        assert.equal(assignment.sources.length, assignment.sourceCount, `agent ${agent}: manifest count`);
        for (const source of assignment.sources) {
            assert.ok(!paths.has(source), `Duplicate source assignment ${source}`);
            paths.set(source, agent);
            expected.set(source.replace(/^signals\//, 'db-migrations/signals/').replace(/\.md$/, '.ts'), source);
        }
    }
    assert.equal(paths.size, sourceCount, 'The 759-source frozen inventory must remain complete');

    const allSignalPaths = await walk(join(root, 'db-migrations/signals'));
    const found = allSignalPaths.filter((path) => path.endsWith('.ts'));
    const provenanceFiles = allSignalPaths.filter((path) => path.endsWith('.notes.md'));
    const extras = found.filter((path) => !expected.has(path));
    assert.deepEqual(extras, [], 'Unassigned signal seed files must not be imported');

    const sourceSlugs = new Map<string, string>();
    const knownPublications = new Set<string>(publicationSeeds.map((source) => source.slug));
    let creatorSignals = 0;
    let withCreatorNotes = 0;
    let citationLinks = 0;
    let setLinks = 0;
    let preservedFields = 0;
    const unresolved = new Map<string, string[]>();
    const editorialWarnings: string[] = [];
    const candidateFiles = (await walk(join(root, 'db-migrations/publications/candidates'))).filter((p) =>
        p.endsWith('.ts'),
    );
    const candidateSlugs = new Set<string>();
    const candidateIdentities = new Map<string, string>();
    const duplicateCandidateIdentities = new Set<string>();
    let redundantCandidateAliases = 0;
    const consolidation = JSON.parse(
        await readFile(join(root, 'docs/signal-migration/publication-consolidation.json'), 'utf8'),
    ) as {
        candidateCount: number;
        canonicalCount: number;
        duplicateUrlGroups: number;
        aliasesRemapped: number;
    };
    for (const path of candidateFiles) {
        const module = (await import(pathToFileURL(join(root, path)).href)) as { default: unknown };
        const seed = PublicationSeed_Schema.parse(module.default);
        assert.ok(!candidateSlugs.has(seed.slug), `Duplicate publication candidate slug: ${seed.slug}`);
        candidateSlugs.add(seed.slug);
        if (seed.url) {
            const identity = JSON.stringify([seed.type, new URL(seed.url).href]);
            const prior = candidateIdentities.get(identity);
            if (prior && prior !== seed.slug) {
                redundantCandidateAliases++;
                duplicateCandidateIdentities.add(identity);
            }
            candidateIdentities.set(identity, seed.slug);
        }
    }
    for (const path of found) {
        const sourcePath = expected.get(path);
        assert.ok(sourcePath, `Missing source assignment for ${path}`);
        const [raw, module] = await Promise.all([
            readFile(join(root, sourcePath), 'utf8'),
            import(pathToFileURL(join(root, path)).href) as Promise<{
                default: unknown;
                signalSetSlugs: unknown;
            }>,
        ]);
        const signal = SignalAuthoring_Schema.parse(normalizeTrustedSignalSeed(module.default));
        assert.ok(Array.isArray(module.signalSetSlugs), `${path}: signalSetSlugs export must be an array`);
        const sets = module.signalSetSlugs as string[];
        assert.equal(new Set(sets).size, sets.length, `${path}: duplicate Signal Set memberships`);
        for (const slug of sets) {
            assert.ok(isSignalSetSlug(slug), `${path}: unknown Signal Set ${slug}`);
            assert.notEqual(slug, 'unclebob-signals', `${path}: aggregate must be derived by importer`);
            setLinks++;
        }
        const previous = sourceSlugs.get(signal.slug);
        assert.ok(!previous, `Duplicate signal slug "${signal.slug}": ${previous} and ${path}`);
        sourceSlugs.set(signal.slug, path);
        const originalSource = raw.match(/^source:\s*(ai|human)\s*$/m)?.[1];
        if (originalSource) assert.equal(signal.source, originalSource, `${path}: source attribution changed`);
        const annotations = fields(raw);
        const notesPath = path.replace(/\.ts$/, '.notes.md');
        const hasNotes = allSignalPaths.includes(notesPath);
        const notes = hasNotes ? await readFile(join(root, notesPath), 'utf8') : '';
        if (hasNotes) assert.ok(notes.includes(sourcePath), `${notesPath}: original source path lost`);
        const historicalId = raw
            .match(/^id:\s*([^\r\n]+)/m)?.[1]
            ?.trim()
            .replace(/^['"]|['"]$/g, '');
        if (strict) {
            assert.ok(hasNotes, `${path}: missing source provenance note`);
            assert.ok(historicalId && notes.includes(historicalId), `${notesPath}: historical source ID lost`);
        }
        if ('creator attribution' in annotations) {
            creatorSignals++;
            assert.ok(hasNotes, `${path}: creator attribution requires an adjacent note`);
            assert.ok(notes.includes('**Contributor:** Микурлов.'), `${notesPath}: contributor marker lost`);
            for (const line of annotations['creator attribution']
                .split('\n')
                .map((value) => value.trim())
                .filter((value) => value.startsWith('**'))) {
                assert.ok(notes.includes(line), `${notesPath}: lost original creator provenance: ${line}`);
            }
            withCreatorNotes++;
        }
        for (const key of ['problem', 'consequences', 'detection', 'recommendations', 'exceptions'] as const) {
            const original = annotations[key === 'recommendations' ? 'remediation' : key];
            const published = signal[key];
            assert.ok(published && published.length >= 24, `${path}: insufficient ${key}`);
            if (original && original.length > 100) {
                preservedFields++;
                if (published.length < original.length * 0.3)
                    editorialWarnings.push(
                        `${path}: ${key} shrank from ${original.length} to ${published.length} characters`,
                    );
            }
        }
        if (signal.supportingPublications) {
            for (const slug of signal.supportingPublications) {
                citationLinks++;
                if (!knownPublications.has(slug)) {
                    const sites = unresolved.get(slug) ?? [];
                    sites.push(path);
                    unresolved.set(slug, sites);
                    if (!candidateSlugs.has(slug))
                        editorialWarnings.push(`${path}: missing publication seed/candidate: ${slug}`);
                }
            }
        }
    }
    if (strict) {
        assert.equal(found.length, sourceCount, 'All 759 source signals must be merged');
        assert.equal(provenanceFiles.length, sourceCount, 'All 759 source records require provenance notes');
        assert.equal(unresolved.size, 0, 'Publication candidates must be consolidated into canonical registry');
        assert.equal(creatorSignals, 88, 'All 88 creator-attributed sources must be preserved');
        assert.equal(candidateFiles.length, consolidation.candidateCount, 'Staged bibliography candidates changed');
        assert.equal(
            knownPublications.size,
            consolidation.canonicalCount + newPublicationSeeds.length,
            'Canonical bibliography count changed',
        );
        const catalog = await loadReviewedCatalog();
        const nativePaths = (await walk(join(root, 'db-migrations/new-signals'))).filter(
            (path) => path.endsWith('.ts') && path !== 'db-migrations/new-signals/index.ts',
        );
        assert.deepEqual(nativePaths.sort(), newSignalSeeds.map((entry) => entry.sourcePath).sort());
        for (const entry of newSignalSeeds) {
            for (const slug of entry.setSlugs) assert.ok(isSignalSetSlug(slug));
            for (const slug of entry.signal.supportingPublications ?? []) assert.ok(knownPublications.has(slug));
        }
        for (const seed of newPublicationSeeds) PublicationSeed_Schema.parse(seed);
        assert.equal(catalog.entries.length, sourceCount + newSignalSeeds.length);
        assert.ok(catalog.creatorSlugs.has('frontend-react-missing-error-boundaries'));
        assert.ok(catalog.creatorSlugs.has('frontend-responsive-layout-breaks-at-supported-viewports'));
        assert.ok(catalog.creatorSlugs.has('frontend-repeated-untokenized-design-values'));
        assert.ok(catalog.creatorSlugs.has('frontend-text-scaling-breaks-ui'));
        assert.ok(catalog.creatorSlugs.has('frontend-unbounded-text-overflow-breaks-layout'));
        assert.ok(catalog.creatorSlugs.has('frontend-incomplete-async-ui-states'));
        assert.ok(catalog.creatorSlugs.has('frontend-duplicate-action-submission'));
        assert.ok(catalog.creatorSlugs.has('frontend-form-data-lost-after-failed-submission'));
        assert.ok(catalog.creatorSlugs.has('frontend-unsaved-changes-silently-discarded'));
        assert.ok(catalog.creatorSlugs.has('frontend-uncontrolled-search-request-frequency'));
        assert.ok(catalog.creatorSlugs.has('frontend-insufficient-interactive-target-size'));
        assert.ok(catalog.creatorSlugs.has('ci-formatting-autofix-deferred-until-after-merge'));
        assert.ok(catalog.creatorSlugs.has('api-client-controlled-pagination-size-without-server-cap'));
        assert.ok(catalog.creatorSlugs.has('frontend-inconsistent-spacing-and-sizing-scale'));
        assert.equal(catalog.creatorSlugs.size, 102, 'Creator UUID inventory: 88 historical + 14 native');
        assert.equal(newSignalSeeds.length, 21, 'Expected all 21 native signal seeds');
        assert.equal(newSignalSeeds.filter((entry) => entry.contributor === 'mikurlov').length, 14);
        assert.equal(newSignalSeeds.filter((entry) => entry.contributor === null).length, 7);
        for (const entry of newSignalSeeds) {
            assert.equal(entry.signal.source, entry.contributor === 'mikurlov' ? 'human' : 'ai');
        }
        assert.equal(
            duplicateCandidateIdentities.size,
            consolidation.duplicateUrlGroups,
            'Publication source URL duplication no longer matches consolidation report',
        );
        assert.equal(
            redundantCandidateAliases,
            consolidation.aliasesRemapped,
            'Staged publication aliases were added or lost without reconciliation',
        );
        assert.deepEqual(
            editorialWarnings,
            [],
            'Potential source content loss or orphan references need editorial review',
        );
    }
    assert.equal(creatorSignals, withCreatorNotes, 'Every creator footer must have a provenance note');
    const report = {
        expected: sourceCount,
        importedSeedFiles: found.length,
        provenanceFiles: provenanceFiles.length,
        pendingSignalFiles: sourceCount - found.length,
        creatorSignals,
        withCreatorNotes,
        preservedFields,
        setLinks,
        citationLinks,
        curatedPublications: knownPublications.size,
        publicationCandidates: candidateFiles.length,
        documentedDuplicateUrlGroups: duplicateCandidateIdentities.size,
        documentedCandidateAliases: redundantCandidateAliases,
        unresolvedPublicationSlugs: unresolved.size,
        candidateSlugCoverage: [...unresolved.keys()].filter((x) => candidateSlugs.has(x)).length,
        editorialWarnings: editorialWarnings.length,
        strict,
    };
    console.log('Signal migration integrity:', JSON.stringify(report));
    for (const warning of editorialWarnings.slice(0, 100)) console.warn('REVIEW:', warning);
    if (editorialWarnings.length > 100)
        console.warn(`REVIEW: ${editorialWarnings.length - 100} further warnings (details require editorial review)`);
}
run().catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
});
