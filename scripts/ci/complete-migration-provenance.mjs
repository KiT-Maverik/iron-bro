#!/usr/bin/env node
/**
 * One-time, source-preserving migration utility.
 * Creates missing provenance notes from the original Markdown while preserving raw metadata.
 * Never invents a reporter identity, publication approval, signal UUID or DB index.
 */
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const repo = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const write = process.argv.includes('--write');
const standardSections = new Set(['problem', 'consequences', 'detection', 'remediation', 'exceptions']);
let created = 0;
const missing = [];

for (let agent = 1; agent <= 8; agent++) {
    const id = String(agent).padStart(2, '0');
    const manifest = JSON.parse(
        await readFile(join(repo, 'docs/signal-migration', 'agent-' + id + '.json'), 'utf8'),
    );
    for (const sourcePath of manifest.sources) {
        const target = sourcePath.replace(/^signals\//, 'db-migrations/signals/').replace(/\.md$/, '.ts');
        const notePath = join(repo, target.replace(/\.ts$/, '.notes.md'));
        assert.ok(existsSync(join(repo, target)), 'Missing typed seed: ' + target);
        if (existsSync(notePath)) continue;

        const source = await readFile(join(repo, sourcePath), 'utf8');
        const frontmatter = source.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/);
        assert.ok(frontmatter, 'Missing source frontmatter: ' + sourcePath);
        const record = frontmatter[1];
        const idMatch = record.match(/^id:\s*(.+)$/m);
        assert.ok(idMatch, 'Missing historical ID: ' + sourcePath);
        const originalId = idMatch[1].trim().replace(/^['"]|['"]$/g, '');
        const sourceSections = [...source.matchAll(/^## ([^\r\n]+)\r?\n/gm)];
        const extraSections = sourceSections.flatMap((section, i) => {
            if (standardSections.has(section[1].trim().toLowerCase())) return [];
            const end = sourceSections[i + 1]?.index ?? source.length;
            return [source.slice(section.index, end).trim()];
        });
        const note = [
            '# Migration provenance — ' + originalId,
            '',
            '- Original source path: ' + sourcePath,
            '- Historical source ID: ' + originalId,
            '- Source attribution, basis, literature annotations, and original citations below are source assertions, not authenticated reporter identities, verified incidents, or publication approvals.',
            '- Database-managed UUIDs and category indexes must be allocated only by the trusted importer.',
            '',
            '## Original source frontmatter (verbatim)',
            '',
            '~~~yaml',
            record.trimEnd(),
            '~~~',
            ...(extraSections.length ? ['', '## Original out-of-schema sections', '', ...extraSections] : []),
            '',
        ].join('\n');

        missing.push({ sourcePath, notePath });
        if (write) {
            await mkdir(dirname(notePath), { recursive: true });
            await writeFile(notePath, note);
        }
        created++;
    }
}
console.log(
    'Provenance coverage:',
    JSON.stringify({ expected: 759, formerlyMissing: missing.length, created: write ? created : 0, write }),
);
if (!write && missing.length) {
    for (const row of missing.slice(0, 20)) console.log('MISSING: ' + row.sourcePath);
    process.exitCode = 1;
}
