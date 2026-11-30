import assert from 'node:assert/strict';
import test from 'node:test';

import {
    applyTestEnv,
    createTestClient,
    readArtLikes,
    readArts,
    resetTestDb,
    seedTestDbFromMockData,
} from '../auth/testUtils';

applyTestEnv();

type ArtRow = {
    id: string;
    description: string;
    tags: string[];
    title: string;
    previewUrl: string;
    published: boolean;
    ownerId: string;
    style: string[];
};

type ArtLikeRow = {
    artId: string;
    userId: string;
};

type ResponseItem = {
    id: string;
    description: string;
    likesCount: number;
    isLiked: boolean;
    previewUrl: string;
    tags: string[];
    title: string;
    style: string[];
};

const compareStrings = (left: string, right: string): number => left.localeCompare(right);

const buildExpectedItems = (arts: ArtRow[], artLikes: ArtLikeRow[], ownerId: string): ResponseItem[] => {
    const likesCountByArtId = artLikes.reduce<Map<string, number>>((map, like) => {
        map.set(like.artId, (map.get(like.artId) ?? 0) + 1);
        return map;
    }, new Map());

    return arts
        .filter((art) => art.published && art.ownerId === ownerId)
        .map<ResponseItem>((art) => ({
            id: art.id,
            description: art.description,
            isLiked: false,
            likesCount: likesCountByArtId.get(art.id) ?? 0,
            previewUrl: art.previewUrl,
            tags: art.tags,
            title: art.title,
            style: art.style,
        }))
        .sort((left, right) => {
            const likesComparison = right.likesCount - left.likesCount;
            return likesComparison !== 0 ? likesComparison : compareStrings(left.id, right.id);
        });
};

test('list arts supports filtering, sorting, and pagination', async () => {
    await resetTestDb();
    await seedTestDbFromMockData();

    const arts = await readArts();
    const artLikes = await readArtLikes();
    const ownerId = arts.find((art) => art.published)?.ownerId;

    assert.ok(ownerId);

    const expectedItems = buildExpectedItems(arts, artLikes, ownerId);
    const expectedPage = expectedItems.slice(0, 2);
    const expectedPagesQty = expectedItems.length === 0 ? 0 : Math.ceil(expectedItems.length / 2);

    const client = await createTestClient();
    const response = await client.get(
        `/api/arts?filters[0][field]=ownerId&filters[0][operator]=equals&filters[0][value]=${ownerId}&limit=2&page=1&sortBy=likesCount&sortDirection=DESC`,
    );

    assert.equal(response.status, 200);
    assert.equal(response.body.currentPage, 1);
    assert.equal(response.body.limit, 2);
    assert.equal(response.body.count, expectedItems.length);
    assert.equal(response.body.pagesQty, expectedPagesQty);
    assert.deepEqual(response.body.content, expectedPage);
});

test('list arts returns sorting validation errors separately', async () => {
    await resetTestDb();
    await seedTestDbFromMockData();

    const client = await createTestClient();
    const response = await client.get('/api/arts').query({ sortBy: 'not-a-real-sort-field' });

    assert.equal(response.status, 400);
    assert.equal(response.body.error, 'Invalid sorting');
    assert.equal(response.body.code, 'invalidSorting');
    assert.deepEqual(response.body.sortableFields, ['likesCount', 'ownerId', 'title']);
});

test('list arts returns pagination validation errors separately', async () => {
    await resetTestDb();
    await seedTestDbFromMockData();

    const client = await createTestClient();
    const response = await client.get('/api/arts').query({ page: '0' });

    assert.equal(response.status, 400);
    assert.equal(response.body.error, 'Invalid pagination');
    assert.equal(response.body.code, 'invalidPagination');
});

test('list arts returns filtering validation errors separately', async () => {
    await resetTestDb();
    await seedTestDbFromMockData();

    const client = await createTestClient();
    const response = await client.get(
        '/api/arts?filters[0][field]=unknown&filters[0][operator]=equals&filters[0][value]=x',
    );

    assert.equal(response.status, 400);
    assert.equal(response.body.error, 'Invalid filters');
    assert.equal(response.body.code, 'invalidFilters');
    assert.deepEqual(response.body.filterableFields, ['ownerId']);
});
