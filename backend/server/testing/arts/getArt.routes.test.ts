import assert from 'node:assert/strict';
import test from 'node:test';

import { applyTestEnv, createTestClient, resetTestDb } from '../auth/testUtils';

applyTestEnv();

const missingArtId = '11111111-1111-4111-8111-111111111111';

const registerAndCreateUnpublishedArt = async () => {
    const client = await createTestClient();
    const registerResponse = await client.post('/api/auth/register').send({
        displayName: 'Hidden Artist',
        email: 'hidden-artist@example.com',
        password: 'Sup3rSecurePassphrase!',
    });

    assert.equal(registerResponse.status, 201);

    const userId = registerResponse.body.user.id as string;
    const accessToken = registerResponse.body.accessToken as string;
    const createResponse = await client.post('/api/arts').send({
        authorId: userId,
        ownerId: userId,
        title: 'Private Draft Artwork',
        description: 'A private draft artwork used to verify unpublished visibility behavior.',
        style: ['minimalism'],
        tags: ['draft', 'private'],
        previewUrl: 'https://placehold.co/600x600/000000/FFFFFF?text=Private+Draft',
        published: false,
    });

    assert.equal(createResponse.status, 201);

    return {
        accessToken,
        artId: createResponse.body.id as string,
        client,
        userId,
    };
};

test('get art returns 404 for a missing art id', async () => {
    await resetTestDb();

    const client = await createTestClient();
    const response = await client.get(`/api/arts/${missingArtId}`);

    assert.equal(response.status, 404);
    assert.equal(response.body.error, 'Art not found');
});

test('get art hides unpublished art from anonymous visitors but returns it to the author', async () => {
    await resetTestDb();

    const { accessToken, artId, client, userId } = await registerAndCreateUnpublishedArt();
    const anonymousResponse = await client.get(`/api/arts/${artId}`);
    const authorResponse = await client.get(`/api/arts/${artId}`).set('Authorization', `Bearer ${accessToken}`);

    assert.equal(anonymousResponse.status, 404);
    assert.equal(anonymousResponse.body.error, 'Art not found');
    assert.equal(authorResponse.status, 200);
    assert.equal(authorResponse.body.id, artId);
    assert.equal(authorResponse.body.published, false);
    assert.equal(authorResponse.body.author.id, userId);
    assert.equal(authorResponse.body.owner.id, userId);
    assert.equal(authorResponse.body.likesCount, 0);
    assert.equal(authorResponse.body.isLikedByCurrentUser, false);
});
