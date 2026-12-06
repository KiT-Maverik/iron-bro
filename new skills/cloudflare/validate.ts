/**
 * Source-local draft verification. Never writes to a database or registers signals.
 * Run after generating shared DB Zod schemas/build outputs.
 */
import { SignalAuthoring_Schema } from '../../shared/db/src/schemas/signalAuthoring.schema.js';
import { PublicationSeed_Schema } from '../../shared/db/src/schemas/publication.schema.js';
import { candidates } from './candidates/index.js';
import { cloudflarePublicationSeeds } from './publications.js';

const SOURCE_SHA = '47dfc2ce969bf62acf8bc231198ade4bb02712e0';
const SOURCE_PREFIX = `https://github.com/cloudflare/skills/blob/${SOURCE_SHA}/`;
const signalSlugs = new Set<string>();
const publicationSlugs = new Set<string>();
const publicationUrls = new Set<string>();

for (const draft of cloudflarePublicationSeeds) {
    const publication = PublicationSeed_Schema.parse(draft);
    if (publicationSlugs.has(publication.slug)) {
        throw new Error(`Duplicate source publication slug: ${publication.slug}`);
    }
    if (!publication.url || !publication.url.startsWith(SOURCE_PREFIX) || !publication.url.endsWith('/SKILL.md')) {
        throw new Error(`Publication does not link to a pinned source skill: ${publication.slug}`);
    }
    if (publicationUrls.has(publication.url)) {
        throw new Error(`Duplicate source publication URL: ${publication.url}`);
    }
    publicationSlugs.add(publication.slug);
    publicationUrls.add(publication.url);
}

for (const draft of candidates) {
    const signal = SignalAuthoring_Schema.parse(draft);
    if (signalSlugs.has(signal.slug)) {
        throw new Error(`Duplicate candidate slug: ${signal.slug}`);
    }
    signalSlugs.add(signal.slug);
    if (signal.source !== 'ai' || signal.reporter !== null) {
        throw new Error(`Invalid automated source attribution: ${signal.slug}`);
    }
    if (!signal.supportingPublications?.length) {
        throw new Error(`Missing supporting publications: ${signal.slug}`);
    }
    for (const publicationSlug of signal.supportingPublications) {
        if (!publicationSlugs.has(publicationSlug)) {
            throw new Error(`Unresolved publication slug ${publicationSlug} for candidate ${signal.slug}`);
        }
    }
}

console.log(`Valid draft Cloudflare candidates: ${signalSlugs.size}; pinned publications: ${publicationSlugs.size}`);
