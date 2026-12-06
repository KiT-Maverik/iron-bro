import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { SignalAuthoring_Schema } from '../shared/db/src/schemas/signalAuthoring.schema.js';

import { newSignalSeeds } from './new-signals/index.js';
import { normalizeTrustedSignalSeed } from './importCatalog.js';

const root = fileURLToPath(new URL('../', import.meta.url));
const contributor = /\*\*Contributor:\*\*\s*Микурлов\./;

function hasCreatorAttribution(markdown: string): boolean {
    // PR #85 notes preserve the exact contributor marker in different formats:
    // standalone footers, renamed sections, and inline source annotations.
    // Match the marker itself, not a line or a heading.
    return contributor.test(markdown);
}

/** Load the frozen PR #85 inventory and resolve creator attribution by source path, never legacy ID. */
export async function loadReviewedCatalog() {
    const entries = [];
    const creatorSlugs = new Set<string>();
    const sourcePaths = new Set<string>();
    const signalSlugs = new Set<string>();
    for (let agent = 1; agent <= 8; agent++) {
        const id = String(agent).padStart(2, '0');
        const assignment = JSON.parse(
            await readFile(join(root, 'docs/signal-migration', `agent-${id}.json`), 'utf8'),
        ) as { sources: string[]; sourceCount: number };
        assert.equal(assignment.sources.length, assignment.sourceCount, `Agent ${id}: manifest count`);
        for (const sourcePath of assignment.sources) {
            assert.match(sourcePath, /^signals\/[^.]+\.md$/, 'Expected a frozen signal source path');
            assert.ok(!sourcePaths.has(sourcePath), `Duplicate source path: ${sourcePath}`);
            sourcePaths.add(sourcePath);
            const relativeTarget = sourcePath.replace(/^signals\//, 'db-migrations/signals/').replace(/\.md$/, '.ts');
            const target = join(root, relativeTarget);
            const [module, source, notes] = await Promise.all([
                import(pathToFileURL(target).href) as Promise<{ default: unknown; signalSetSlugs: string[] }>,
                readFile(join(root, sourcePath), 'utf8'),
                readFile(target.replace(/\.ts$/, '.notes.md'), 'utf8'),
            ]);
            const signal = SignalAuthoring_Schema.parse(normalizeTrustedSignalSeed(module.default));
            assert.ok(!signalSlugs.has(signal.slug), `Duplicate signal slug: ${signal.slug}`);
            signalSlugs.add(signal.slug);
            const attributed = hasCreatorAttribution(source);
            assert.equal(hasCreatorAttribution(notes), attributed, `Creator provenance mismatch: ${sourcePath}`);
            if (attributed) creatorSlugs.add(signal.slug);
            entries.push({ signal, setSlugs: module.signalSetSlugs, sourcePath });
        }
    }
    assert.equal(entries.length, 759, 'Expected the complete frozen signal inventory');
    assert.equal(creatorSlugs.size, 88, 'Expected all 88 creator-attributed signals');
    for (const entry of newSignalSeeds) {
        const signal = SignalAuthoring_Schema.parse(normalizeTrustedSignalSeed(entry.signal));
        assert.ok(!signalSlugs.has(signal.slug), `Duplicate signal slug: ${signal.slug}`);
        signalSlugs.add(signal.slug);
        if (entry.contributor === 'mikurlov') creatorSlugs.add(signal.slug);
        entries.push({ signal, setSlugs: [...entry.setSlugs], sourcePath: entry.sourcePath });
    }
    return { entries, creatorSlugs };
}
