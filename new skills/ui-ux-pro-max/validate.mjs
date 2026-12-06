/** Check source-scoped candidate references without third-party packages. */
import { readFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const metadata = JSON.parse(readFileSync(join(root, 'SOURCE-REVIEW.json'), 'utf8'));
const source = readFileSync(join(root, 'publications.ts'), 'utf8');
const publications = [...source.matchAll(/slug: '([^']+)'[\s\S]*?url: '(https:\/\/[^']+)'/g)]
  .map(([, slug, url]) => ({ slug, url }));

if (publications.length === 0) throw new Error('No publication metadata');
const publicationSlugs = new Set(publications.map((item) => item.slug));
if (publicationSlugs.size !== publications.length) throw new Error('Duplicate publication slug');
if (new Set(publications.map((item) => item.url)).size !== publications.length)
  throw new Error('Duplicate publication URL');

const files = readdirSync(join(root, 'candidates'))
  .filter((name) => name.endsWith('.ts') && name !== 'index.ts');
const required = [
  'name', 'summary', 'source', 'category', 'areas', 'architectureStyles',
  'languages', 'frameworks', 'runtimes', 'ecosystems', 'tools', 'agentEnvironments',
  'problem', 'consequences', 'detection', 'recommendations', 'exceptions',
  'supportingPublications', 'reporter',
];
const seen = new Set();
const index = readFileSync(join(root, 'candidates', 'index.ts'), 'utf8');

for (const file of files) {
  const content = readFileSync(join(root, 'candidates', file), 'utf8');
  const slug = content.match(/slug: "([a-z0-9-]+)"/)?.[1];
  if (!slug || file !== slug + '.ts' || seen.has(slug))
    throw new Error('Invalid/duplicate candidate slug: ' + file);
  seen.add(slug);
  if (!content.includes('satisfies PublishedSignalSeed'))
    throw new Error('Missing typed signal seed: ' + file);
  for (const field of required) {
    if (!content.includes('  ' + field + ':'))
      throw new Error('Missing ' + field + ' in ' + file);
  }
  const publicationLiteral = content.match(/supportingPublications: (\[[^\n]*\])/ )?.[1];
  if (!publicationLiteral) throw new Error('Missing publications: ' + file);
  const references = JSON.parse(publicationLiteral);
  if (!references.length || references.some((ref) => !publicationSlugs.has(ref)))
    throw new Error('Unresolved publication: ' + file);
  if (!content.includes(metadata.analysisSnapshotSha))
    throw new Error('Mismatched provenance SHA: ' + file);
  if (!content.includes('reporter: null') || !content.includes("source: 'ai'"))
    throw new Error('Attribution mismatch: ' + file);
  if (!index.includes("'./" + slug + ".js'"))
    throw new Error('Missing ESM registry import: ' + file);
}
if (metadata.candidateCount !== seen.size) throw new Error('Candidate count mismatch');
if (metadata.publicationCount !== publications.length) throw new Error('Publication count mismatch');
console.log('PASS: ' + seen.size + ' candidates, ' + publications.length +
  ' distinct source publications; fields, ESM imports and provenance verified');
