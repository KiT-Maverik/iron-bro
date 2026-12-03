import assert from 'node:assert/strict';
import { test } from 'node:test';
import { PublicationSeed_Schema } from '../../shared/db/src/schemas/publication.schema.js';
import {
    publicationSeeds,
    publicationSlugs,
    isPublicationSlug,
    unresolvedPublicationIds,
    type PublicationSlug,
} from './index.js';

test('published bibliography has validated, unique, canonical citation identities', () => {
    assert.ok(publicationSeeds.length >= 27, 'include the 21 curated books and six standard sources');
    assert.ok(publicationSeeds.filter((seed) => seed.type === 'book').length >= 21);
    assert.ok(publicationSeeds.filter((seed) => seed.type === 'article').length >= 6);

    const slugs = new Set<string>();
    const identities = new Map<string, string>();
    for (const source of publicationSeeds) {
        PublicationSeed_Schema.parse(source);
        assert.ok(!slugs.has(source.slug), `Duplicate editorial publication slug: ${source.slug}`);
        slugs.add(source.slug);
        assert.ok(!/^submitted-[a-f0-9]{64}$/.test(source.slug), 'proposal IDs are reserved');
        assert.ok(isPublicationSlug(source.slug));
        assert.equal(unresolvedPublicationIds[source.slug], null);

        if (source.url) {
            const key = JSON.stringify([source.type, new URL(source.url).href]);
            assert.ok(!identities.has(key), `Duplicate (type, URL): ${source.slug} and ${identities.get(key)}`);
            identities.set(key, source.slug);
        }
    }

    const typedSlugs: readonly PublicationSlug[] = publicationSlugs;
    assert.deepEqual(new Set(typedSlugs), slugs);
    assert.deepEqual(new Set(Object.keys(unresolvedPublicationIds)), slugs);
});
