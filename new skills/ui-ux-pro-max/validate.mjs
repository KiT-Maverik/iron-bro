/** Lightweight source-scope consistency checks; run with node (no external dependencies). */
import { readFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = dirname(fileURLToPath(import.meta.url));
const review = JSON.parse(readFileSync(join(root, 'SOURCE-REVIEW.json'), 'utf8'));
const rawPub = readFileSync(join(root, 'publications.ts'), 'utf8');
const publications = [...rawPub.matchAll(/slug: '([^']+)'[\\s\\S]*?url: '(https:\\/\\/[^']+)'/g)].map(([, slug, url]) => ({ slug, url }));
if (publications.length === 0) throw new Error('No publication metadata found');
const publicationSlugs = new Set(publications.map(x => x.slug));
if (publicationSlugs.size !== publications.length) throw new Error('Duplicate publication slug');
if (new Set(publications.map(x => x.url)).size !== publications.length) throw new Error('Duplicate source URL');
const files = readdirSync(join(root, 'candidates')).filter(n => n.endsWith('.ts') && n !== 'index.ts');
const seen = new Set();
const required = ['name', 'summary', 'source', 'category', 'areas', 'architectureStyles', 'languages', 'frameworks', 'runtimes', 'ecosystems', 'tools', 'agentEnvironments', 'problem', 'consequences', 'detection', 'remediation', 'exceptions', 'supportingPublications', 'reporter'];
for (const f of files) {
  const content = readFileSync(join(root, 'candidates', f), 'utf8');
  const slug = content.match(/slug: "([a-z0-9-]+)"/)?.[1];
  if (!slug || `${slug}.ts` !== f || seen.has(slug)) throw new Error('Invalid/duplicate candidate slug: ' + f);
  seen.add(slug);
  if (!content.includes('satisfies PublishedSignalSeed')) throw new Error('Missing typed seed: ' + f);
  for (const field of required) if (!content.includes(`  ${field}:`)) throw new Error(`Missing ${field}: ${f}`);
  const refs = content.match(/supportingPublications: (\\[[^\\n]*\\])/ )?.[1];
  if (!refs) throw new Error('Missing publications: ' + f);
  const slugs = JSON.parse(refs);
  if (!slugs.length || slugs.some(s => !publicationSlugs.has(s))) throw new Error('Unresolved publication: ' + f);
  if (!content.includes(review.analysisSnapshotSha)) throw new Error('Wrong provenance SHA: ' + f);
  if (!content.includes('reporter: null') || !content.includes("source: 'ai'")) throw new Error('Attribution mismatch: ' + f);
}
if (review.candidateCount !== files.length) throw new Error('Count mismatch: '+files.length);
const index = readFileSync(join(root,'candidates','index.ts'),'utf8');
for (const slug of seen) if (!index.includes(`'./${slug}.js'`)) throw new Error('Index missing '+slug);
if (review.publicationCount !== publications.length) throw new Error('Publication count mismatch');
console.log(`PASS: ${files.length} candidates, ${publications.length} unique publications, index, required fields and provenance SHA`);
