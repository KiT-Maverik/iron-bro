import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const snapshot = '5a37a6329fbad3666c3207392a6a7c0110e92efb';
const categories = new Set(['AIE','ARC','CDQ','MNT','CRS','SEC','PRF','RLB','TST','ALY','UXP','OBS','EFC']);
const areas = new Set(['frontend','backend','api','database','data-pipelines','tests','ci-cd','infrastructure','mobile','tooling','repository','documentation','dependencies','agent-workflows','mcp','prompts','agent-context','agent-skills','rag','agent-personas','model-integration','cross-cutting','types']);
const facets = ['architectureStyles','languages','frameworks','runtimes','ecosystems','tools','agentEnvironments'];
// Resolved via Addy Osmani's source-local publications.ts after cross-source dedup.
const externalPublicationSlugs = new Set(['addy-osmani-agent-skill-accessibility-engineering', 'addy-osmani-agent-skill-frontend-ui-engineering']);
const requiredText = ['slug','name','summary','problem','consequences','detection','recommendations','exceptions'];
const errors = [];

function loadEmbeddedJSON(path, leading, trailing) {
  const text = readFileSync(path, 'utf8');
  const start = text.indexOf(leading);
  const end = text.indexOf(trailing, start + leading.length);
  if (start === -1 || end === -1) throw new Error('Unexpected seed structure: ' + path);
  return JSON.parse(text.slice(start + leading.length, end));
}
function check(condition, message) { if (!condition) errors.push(message); }

const pubs = loadEmbeddedJSON(join(root, 'publications.ts'), 'export const vercelPublicationSeeds = ', ' as const satisfies');
const publicationSlugs = new Set(), publicationURLs = new Set();
for (const p of pubs) {
  check(/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(p.slug), 'invalid publication slug: ' + p.slug);
  check(!publicationSlugs.has(p.slug), 'duplicate publication slug: ' + p.slug);
  check(!publicationURLs.has(p.url), 'duplicate publication URL: ' + p.url);
  check(p.type === 'article' && typeof p.title === 'string' && p.title.trim(), 'bad publication metadata: ' + p.slug);
  check(p.url === 'https://github.com/vercel-labs/agent-skills/blob/' + snapshot + '/skills/' +
    p.slug.replace('vercel-agent-skill-', '') + '/SKILL.md', 'not an exact pinned source SKILL.md URL: ' + p.slug);
  publicationSlugs.add(p.slug); publicationURLs.add(p.url);
}
const entries = readdirSync(join(root, 'candidates')).filter(x => x.endsWith('.ts') && x !== 'index.ts');
const slugs = new Set();
for (const file of entries) {
  const path = join(root, 'candidates', file);
  const text = readFileSync(path, 'utf8');
  const signal = loadEmbeddedJSON(path, 'const candidate = ', ' satisfies PublishedSignalSeed;');
  const provenance = loadEmbeddedJSON(path, 'export const provenance = ', ' as const;');
  const slug = signal.slug;
  check(/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) && slug.length <= 160, 'bad slug: ' + slug);
  check(slug + '.ts' === file, 'filename mismatch: ' + slug);
  check(!slugs.has(slug), 'duplicate candidate: ' + slug);
  slugs.add(slug);
  check(text.includes("import type { PublishedSignalSeed }") && text.includes('satisfies PublishedSignalSeed'),
    'missing type constraint: ' + slug);
  for (const key of requiredText) check(typeof signal[key] === 'string' && signal[key].trim().length > 0,
    'empty field ' + key + ' in ' + slug);
  check(categories.has(signal.category), 'bad category: ' + slug);
  check(Array.isArray(signal.areas) && signal.areas.length > 0 && signal.areas.every(x => areas.has(x)),
    'invalid areas: ' + slug);
  if (signal.areas?.includes('cross-cutting')) check(signal.areas.length === 1, 'cross-cutting mixed: ' + slug);
  for (const key of facets) {
    check(Array.isArray(signal[key]) && signal[key].every(x => typeof x === 'string'), 'bad facet: ' + key + ' ' + slug);
    if (signal[key]?.includes('agnostic')) check(signal[key].length === 1, 'mixed agnostic: ' + key + ' ' + slug);
  }
  check(signal.source === 'ai' && signal.reporter === null, 'invalid attribution: ' + slug);
  check(Array.isArray(signal.supportingPublications) && signal.supportingPublications.length > 0,
    'missing publications: ' + slug);
  for (const pub of signal.supportingPublications ?? [])
    check(publicationSlugs.has(pub) || externalPublicationSlugs.has(pub), 'unresolved publication ' + pub + ' in ' + slug);
  check(provenance.repository === 'vercel-labs/agent-skills' && provenance.commit === snapshot &&
    provenance.status === 'awaiting-editorial-review', 'wrong provenance: ' + slug);
  check(Array.isArray(provenance.sourcePaths) && provenance.sourcePaths.length > 0 &&
    provenance.sourcePaths.every(x => x.startsWith('skills/') && x.endsWith('.md')),
    'bad evidence paths: ' + slug);
  for (const key of ['id','index','reporterUserId','createdAt','updatedAt']) check(!(key in signal), 'DB field ' + key + ' in ' + slug);
}
check(slugs.size === 39, 'expected 39 candidates, found ' + slugs.size);
check(publicationSlugs.size === 7, 'expected 7 source publications, found ' + publicationSlugs.size);
const index = readFileSync(join(root, 'candidates/index.ts'), 'utf8');
for (const slug of slugs) check(index.includes("'./" + slug + ".js'"), 'missing index import: ' + slug);
if (errors.length > 0) {
  for (const error of errors) console.error('FAIL ' + error);
  process.exitCode = 1;
} else {
  console.log('PASS: ' + slugs.size + ' candidates, ' + publicationSlugs.size +
    ' pinned publications; slugs, mandatory fields, taxonomy, facets, provenance and registry references are structurally consistent.');
}
