import assert from 'node:assert/strict';
import { readdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { SignalAuthoring_Schema } from '../../shared/db/src/schemas/signalAuthoring.schema.js';
import { PublicationSeed_Schema } from '../../shared/db/src/schemas/publication.schema.js';
import { candidates } from './candidates/index.js';
import { supabasePublicationSeeds } from './publications.js';

const upstreamSha = 'c9be0e931b7930f7d02126d04774d904c381e7d7';
const upstreamRepo = 'supabase/agent-skills';
const dirnameHere = dirname(fileURLToPath(import.meta.url));
const files = (await readdir(join(dirnameHere, 'candidates')))
  .filter((name) => name.endsWith('.ts') && name !== 'index.ts')
  .sort();
const publications = supabasePublicationSeeds.map((pub) => PublicationSeed_Schema.parse(pub));
const publicationSlugs = new Set(publications.map((pub) => pub.slug));
const publicationUrls = publications.map((pub) => pub.url);

assert.equal(publications.length, publicationSlugs.size, 'duplicate publication slug');
assert.equal(publicationUrls.length, new Set(publicationUrls).size, 'duplicate publication URL');
for (const pub of publications) {
  if (!pub.url) throw new Error(`publication ${pub.slug} needs a pinned source URL`);
  assert.ok(pub.url.startsWith(`https://github.com/${upstreamRepo}/blob/${upstreamSha}/`));
  assert.ok(pub.url.endsWith('/SKILL.md'), 'publication must link to pinned SKILL.md');
}

const slugs = new Set<string>();
for (const item of candidates) {
  const c = SignalAuthoring_Schema.parse(item);
  assert.ok(!slugs.has(c.slug), `duplicate signal: ${c.slug}`);
  slugs.add(c.slug);
  assert.equal(c.source, 'ai');
  assert.equal(c.reporter, null);
  assert.ok(c.summary.length >= 50 && !c.summary.endsWith('..'));
  for (const field of ['problem','consequences','detection','recommendations','exceptions'] as const) {
    assert.ok(c[field].length >= 70, `${c.slug}: weak ${field}`);
  }
  for (const source of c.supportingPublications ?? []) {
    assert.ok(publicationSlugs.has(source), `${c.slug}: unresolved source ${source}`);
  }
  assert.ok(c.supportingPublications?.length, `${c.slug}: no cited publication`);
  const module = await import(`./candidates/${c.slug}.js`);
  assert.equal(module.provenance.repository, upstreamRepo);
  assert.equal(module.provenance.commit, upstreamSha);
  assert.ok(module.provenance.sourcePaths.length > 0);
  for (const path of module.provenance.sourcePaths) assert.ok(path.startsWith('skills/'));
}
assert.deepEqual([...slugs].map((slug) => `${slug}.ts`).sort(), files, 'registry differs from candidate files');
process.stdout.write(`Validated ${slugs.size} candidates and ${publicationSlugs.size} pinned publication records.\\n`);
