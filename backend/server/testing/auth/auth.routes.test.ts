import assert from 'node:assert/strict';
import test from 'node:test';

import { SignJWT } from 'jose';

import { authSessionsRepository } from '@db/repositories';

import {
    applyTestEnv,
    createTestClient,
    getSetCookieHeader,
    getTestEnv,
    readArtLikes,
    readArts,
    readAuthSessions,
    readProductLikes,
    readProducts,
    readUserCredentials,
    readUsers,
    resetTestDb,
    seedTestDbFromMockData,
} from './testUtils';

const refreshCookieName = 'art_refresh_token';
const missingArtId = '11111111-1111-4111-8111-111111111111';
const missingProductId = '22222222-2222-4222-8222-222222222222';

applyTestEnv();

const registerAndCaptureSession = async () => {
    const client = await createTestClient();
    const registerResponse = await client.post('/api/auth/register').send({
        displayName: 'Auth User',
        email: 'auth@example.com',
        password: 'Sup3rSecurePassphrase!',
    });

    assert.equal(registerResponse.status, 201);

    const refreshCookie = getSetCookieHeader(registerResponse.headers['set-cookie'], refreshCookieName);

    return {
        accessToken: registerResponse.body.accessToken as string,
        client,
        refreshCookie,
        response: registerResponse,
    };
};

const registerAndCaptureIdentity = async (
    client: Awaited<ReturnType<typeof createTestClient>>,
    email: string,
    displayName: string,
) => {
    const response = await client.post('/api/auth/register').send({
        displayName,
        email,
        password: 'Sup3rSecurePassphrase!',
    });

    assert.equal(response.status, 201);

    return {
        accessToken: response.body.accessToken as string,
        userId: response.body.user.id as string,
    };
};

const findEntityById = <TEntity extends { id: string }>(items: TEntity[], entityId: string): TEntity => {
    const entity = items.find((item) => item.id === entityId);
    assert.ok(entity);
    return entity;
};

const getSeededPublishedArtId = async (): Promise<string> => {
    const arts = await readArts();
    const publishedArt = arts.find((art) => art.published);

    assert.ok(publishedArt);
    return publishedArt.id;
};

const getSeededProductFixture = async (): Promise<{ artId: string; id: string }> => {
    const products = await readProducts();
    const product = products[0];

    assert.ok(product);
    return product;
};

test('registration succeeds, hides auth-only fields, and duplicate email fails', async () => {
    await resetTestDb();

    const client = await createTestClient();
    const firstResponse = await client.post('/api/auth/register').send({
        displayName: 'Auth User',
        email: 'AUTH@example.com',
        password: 'Sup3rSecurePassphrase!',
    });
    const secondResponse = await client.post('/api/auth/register').send({
        displayName: 'Duplicate User',
        email: 'auth@example.com',
        password: 'Sup3rSecurePassphrase!',
    });
    const credentialRows = await readUserCredentials();
    const userRows = await readUsers();

    assert.equal(firstResponse.status, 201);
    assert.equal(typeof firstResponse.body.accessToken, 'string');
    assert.equal(typeof firstResponse.body.user.id, 'string');
    assert.equal('email' in firstResponse.body.user, false);
    assert.equal('passwordHash' in firstResponse.body.user, false);
    assert.equal(credentialRows.length, 1);
    assert.equal('email' in credentialRows[0], false);
    assert.match(credentialRows[0].passwordHash, /^\$argon2id\$/);
    assert.equal(userRows.length, 1);
    assert.equal(userRows[0].email, 'auth@example.com');
    assert.equal(secondResponse.status, 409);
    assert.equal(secondResponse.body.error, 'Email already in use');
});

test('login succeeds for valid credentials and fails safely for wrong password or unknown user', async () => {
    await resetTestDb();

    const client = await createTestClient();
    await client.post('/api/auth/register').send({
        displayName: 'Auth User',
        email: 'auth@example.com',
        password: 'Sup3rSecurePassphrase!',
    });

    const successResponse = await client.post('/api/auth/login').send({
        email: 'auth@example.com',
        password: 'Sup3rSecurePassphrase!',
    });
    const wrongPasswordResponse = await client.post('/api/auth/login').send({
        email: 'auth@example.com',
        password: 'WrongPass1!',
    });
    const unknownUserResponse = await client.post('/api/auth/login').send({
        email: 'missing@example.com',
        password: 'WrongPass1!',
    });

    assert.equal(successResponse.status, 200);
    assert.equal(typeof successResponse.body.accessToken, 'string');
    assert.equal(successResponse.body.user.displayName, 'Auth User');
    assert.equal('email' in successResponse.body.user, false);
    assert.equal(wrongPasswordResponse.status, 401);
    assert.equal(wrongPasswordResponse.body.error, 'Invalid credentials');
    assert.equal(unknownUserResponse.status, 401);
    assert.equal(unknownUserResponse.body.error, 'Invalid credentials');
});

test('authentication middleware accepts valid tokens and rejects malformed, expired, and wrong-signature tokens', async () => {
    await resetTestDb();

    const { accessToken } = await registerAndCaptureSession();
    const client = await createTestClient();
    const validResponse = await client.get('/api/auth/me').set('Authorization', `Bearer ${accessToken}`);
    const malformedResponse = await client.get('/api/auth/me').set('Authorization', 'Bearer malformed-token');

    const secret = new TextEncoder().encode(getTestEnv().JWT_ACCESS_SECRET);
    const wrongSecret = new TextEncoder().encode('wrong-secret');
    const expiredToken = await new SignJWT({ sid: 'expired-session', tokenUse: 'access' })
        .setProtectedHeader({ alg: 'HS256', typ: 'JWT' })
        .setSubject('expired-user')
        .setIssuer(getTestEnv().JWT_ISSUER)
        .setAudience(getTestEnv().JWT_AUDIENCE)
        .setJti('expired-jti')
        .setIssuedAt(Math.floor(Date.now() / 1000) - 60)
        .setExpirationTime(Math.floor(Date.now() / 1000) - 1)
        .sign(secret);
    const wrongSignatureToken = await new SignJWT({ sid: 'wrong-signature-session', tokenUse: 'access' })
        .setProtectedHeader({ alg: 'HS256', typ: 'JWT' })
        .setSubject('wrong-signature-user')
        .setIssuer(getTestEnv().JWT_ISSUER)
        .setAudience(getTestEnv().JWT_AUDIENCE)
        .setJti('wrong-signature-jti')
        .setIssuedAt()
        .setExpirationTime('15m')
        .sign(wrongSecret);

    const expiredResponse = await client.get('/api/auth/me').set('Authorization', `Bearer ${expiredToken}`);
    const wrongSignatureResponse = await client
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${wrongSignatureToken}`);

    assert.equal(validResponse.status, 200);
    assert.equal(validResponse.body.displayName, 'Auth User');
    assert.equal('email' in validResponse.body, false);
    assert.equal(malformedResponse.status, 401);
    assert.equal(expiredResponse.status, 401);
    assert.equal(wrongSignatureResponse.status, 401);
});

test('refresh rotates the refresh token and invalidates the old cookie', async () => {
    await resetTestDb();

    const { client, refreshCookie } = await registerAndCaptureSession();
    const firstRefreshResponse = await client.post('/api/auth/refresh').set('Cookie', refreshCookie);
    const rotatedRefreshCookie = getSetCookieHeader(firstRefreshResponse.headers['set-cookie'], refreshCookieName);
    const reuseOldCookieResponse = await client.post('/api/auth/refresh').set('Cookie', refreshCookie);
    const secondRefreshResponse = await client.post('/api/auth/refresh').set('Cookie', rotatedRefreshCookie);

    assert.equal(firstRefreshResponse.status, 200);
    assert.equal(typeof firstRefreshResponse.body.accessToken, 'string');
    assert.notEqual(rotatedRefreshCookie, refreshCookie);
    assert.equal(reuseOldCookieResponse.status, 401);
    assert.equal(reuseOldCookieResponse.body.error, 'Invalid refresh session');
    assert.equal(secondRefreshResponse.status, 200);
});

test('revoked and expired refresh sessions are rejected and logout revokes the session', async () => {
    await resetTestDb();

    const { client, refreshCookie } = await registerAndCaptureSession();
    const [storedSession] = await readAuthSessions();

    await authSessionsRepository.writeAll([
        {
            ...storedSession,
            revokedOn: new Date().toISOString(),
        },
    ]);
    const revokedResponse = await client.post('/api/auth/refresh').set('Cookie', refreshCookie);

    await authSessionsRepository.writeAll([
        {
            ...storedSession,
            expiresOn: new Date(Date.now() - 60_000).toISOString(),
            revokedOn: null,
        },
    ]);
    const expiredResponse = await client.post('/api/auth/refresh').set('Cookie', refreshCookie);

    await authSessionsRepository.writeAll([storedSession]);
    const logoutResponse = await client.post('/api/auth/logout').set('Cookie', refreshCookie);
    const postLogoutRefreshResponse = await client.post('/api/auth/refresh').set('Cookie', refreshCookie);
    const postLogoutCookie = getSetCookieHeader(logoutResponse.headers['set-cookie'], refreshCookieName);

    assert.equal(revokedResponse.status, 401);
    assert.equal(revokedResponse.body.error, 'Invalid refresh session');
    assert.equal(expiredResponse.status, 401);
    assert.equal(expiredResponse.body.error, 'Invalid refresh session');
    assert.equal(logoutResponse.status, 200);
    assert.equal(logoutResponse.body.success, true);
    assert.match(postLogoutCookie, /^art_refresh_token=$/);
    assert.equal(postLogoutRefreshResponse.status, 401);
});

test('art likes are authenticated, idempotent, personalized, and isolated per user', async () => {
    await resetTestDb();
    await seedTestDbFromMockData();

    const publishedArtId = await getSeededPublishedArtId();

    const client = await createTestClient();
    const firstUser = await registerAndCaptureIdentity(client, 'likes-user-a@example.com', 'Likes User A');
    const secondUser = await registerAndCaptureIdentity(client, 'likes-user-b@example.com', 'Likes User B');

    const unauthenticatedLikeResponse = await client.put(`/api/users/me/likes/arts/${publishedArtId}`);
    const missingArtResponse = await client
        .put(`/api/users/me/likes/arts/${missingArtId}`)
        .set('Authorization', `Bearer ${firstUser.accessToken}`);
    const firstLikeResponse = await client
        .put(`/api/users/me/likes/arts/${publishedArtId}`)
        .set('Authorization', `Bearer ${firstUser.accessToken}`);
    const duplicateLikeResponse = await client
        .put(`/api/users/me/likes/arts/${publishedArtId}`)
        .set('Authorization', `Bearer ${firstUser.accessToken}`);
    const secondUserUnlikeResponse = await client
        .delete(`/api/users/me/likes/arts/${publishedArtId}`)
        .set('Authorization', `Bearer ${secondUser.accessToken}`);

    const artLikesAfterSecondUserUnlike = await readArtLikes();
    const unauthenticatedArtLikesResponse = await client.get('/api/users/me/likes/arts');
    const firstUserArtLikesResponse = await client
        .get('/api/users/me/likes/arts')
        .set('Authorization', `Bearer ${firstUser.accessToken}`);
    const secondUserArtLikesResponse = await client
        .get('/api/users/me/likes/arts')
        .set('Authorization', `Bearer ${secondUser.accessToken}`);
    const publicListResponse = await client.get('/api/arts');
    const currentUserArtResponse = await client
        .get(`/api/arts/${publishedArtId}`)
        .set('Authorization', `Bearer ${firstUser.accessToken}`);
    const otherUserArtResponse = await client
        .get(`/api/arts/${publishedArtId}`)
        .set('Authorization', `Bearer ${secondUser.accessToken}`);

    assert.equal(unauthenticatedLikeResponse.status, 401);
    assert.equal(missingArtResponse.status, 404);
    assert.equal(missingArtResponse.body.error, 'Art not found');
    assert.equal(firstLikeResponse.status, 200);
    assert.equal(firstLikeResponse.body.isLikedByCurrentUser, true);
    assert.equal(firstLikeResponse.body.likesCount, 1);
    assert.equal(duplicateLikeResponse.status, 200);
    assert.equal(duplicateLikeResponse.body.likesCount, 1);
    assert.equal(secondUserUnlikeResponse.status, 200);
    assert.equal(secondUserUnlikeResponse.body.isLikedByCurrentUser, false);
    assert.equal(secondUserUnlikeResponse.body.likesCount, 1);
    assert.equal(artLikesAfterSecondUserUnlike.length, 1);
    assert.equal(artLikesAfterSecondUserUnlike[0].artId, publishedArtId);
    assert.equal(artLikesAfterSecondUserUnlike[0].userId, firstUser.userId);
    assert.equal(unauthenticatedArtLikesResponse.status, 401);
    assert.equal(firstUserArtLikesResponse.status, 200);
    assert.equal(firstUserArtLikesResponse.body.length, 1);
    assert.equal(firstUserArtLikesResponse.body[0].artId, publishedArtId);
    assert.equal(firstUserArtLikesResponse.body[0].userId, firstUser.userId);
    assert.equal(secondUserArtLikesResponse.status, 200);
    assert.equal(secondUserArtLikesResponse.body.length, 0);

    assert.equal(publicListResponse.status, 200);
    assert.equal(Array.isArray(publicListResponse.body.content), true);
    assert.equal(publicListResponse.body.currentPage, 1);
    assert.equal(publicListResponse.body.limit, publicListResponse.body.count);
    assert.equal(publicListResponse.body.pagesQty, 1);

    const publicArt = findEntityById(
        publicListResponse.body.content as Array<{ id: string; isLiked: boolean; likesCount: number }>,
        publishedArtId,
    );

    assert.equal(publicArt.likesCount, 1);
    assert.equal(publicArt.isLiked, false);
    assert.equal(currentUserArtResponse.status, 200);
    assert.equal(currentUserArtResponse.body.likesCount, 1);
    assert.equal(currentUserArtResponse.body.isLikedByCurrentUser, true);
    assert.equal(otherUserArtResponse.status, 200);
    assert.equal(otherUserArtResponse.body.likesCount, 1);
    assert.equal(otherUserArtResponse.body.isLikedByCurrentUser, false);

    const firstUnlikeResponse = await client
        .delete(`/api/users/me/likes/arts/${publishedArtId}`)
        .set('Authorization', `Bearer ${firstUser.accessToken}`);
    const duplicateUnlikeResponse = await client
        .delete(`/api/users/me/likes/arts/${publishedArtId}`)
        .set('Authorization', `Bearer ${firstUser.accessToken}`);
    const artLikesAfterFullUnlike = await readArtLikes();
    const finalPublicArtResponse = await client.get(`/api/arts/${publishedArtId}`);

    assert.equal(firstUnlikeResponse.status, 200);
    assert.equal(firstUnlikeResponse.body.isLikedByCurrentUser, false);
    assert.equal(firstUnlikeResponse.body.likesCount, 0);
    assert.equal(duplicateUnlikeResponse.status, 200);
    assert.equal(duplicateUnlikeResponse.body.likesCount, 0);
    assert.equal(artLikesAfterFullUnlike.length, 0);
    assert.equal(finalPublicArtResponse.status, 200);
    assert.equal(finalPublicArtResponse.body.likesCount, 0);
    assert.equal(finalPublicArtResponse.body.isLikedByCurrentUser, false);
});

test('product likes use a separate table and personalize product read models', async () => {
    await resetTestDb();
    await seedTestDbFromMockData();

    const { artId: artWithProductsId, id: publishedProductId } = await getSeededProductFixture();

    const client = await createTestClient();
    const firstUser = await registerAndCaptureIdentity(
        client,
        'product-likes-user-a@example.com',
        'Product Likes User A',
    );
    const secondUser = await registerAndCaptureIdentity(
        client,
        'product-likes-user-b@example.com',
        'Product Likes User B',
    );

    const unauthenticatedLikeResponse = await client.put(`/api/users/me/likes/products/${publishedProductId}`);
    const missingProductResponse = await client
        .put(`/api/users/me/likes/products/${missingProductId}`)
        .set('Authorization', `Bearer ${firstUser.accessToken}`);
    const firstLikeResponse = await client
        .put(`/api/users/me/likes/products/${publishedProductId}`)
        .set('Authorization', `Bearer ${firstUser.accessToken}`);
    const duplicateLikeResponse = await client
        .put(`/api/users/me/likes/products/${publishedProductId}`)
        .set('Authorization', `Bearer ${firstUser.accessToken}`);
    const secondUserUnlikeResponse = await client
        .delete(`/api/users/me/likes/products/${publishedProductId}`)
        .set('Authorization', `Bearer ${secondUser.accessToken}`);

    const productLikesAfterSecondUserUnlike = await readProductLikes();
    const artLikesRemainSeparate = await readArtLikes();
    const unauthenticatedProductLikesResponse = await client.get('/api/users/me/likes/products');
    const firstUserProductLikesResponse = await client
        .get('/api/users/me/likes/products')
        .set('Authorization', `Bearer ${firstUser.accessToken}`);
    const secondUserProductLikesResponse = await client
        .get('/api/users/me/likes/products')
        .set('Authorization', `Bearer ${secondUser.accessToken}`);
    const publicProductsResponse = await client.get('/api/products');
    const currentUserProductResponse = await client
        .get(`/api/products/${publishedProductId}`)
        .set('Authorization', `Bearer ${firstUser.accessToken}`);
    const otherUserProductResponse = await client
        .get(`/api/products/${publishedProductId}`)
        .set('Authorization', `Bearer ${secondUser.accessToken}`);
    const scopedProductsResponse = await client
        .get(`/api/arts/${artWithProductsId}/products/`)
        .set('Authorization', `Bearer ${firstUser.accessToken}`);
    const artProductResponse = await client
        .get(`/api/arts/product/${publishedProductId}`)
        .set('Authorization', `Bearer ${firstUser.accessToken}`);

    assert.equal(unauthenticatedLikeResponse.status, 401);
    assert.equal(missingProductResponse.status, 404);
    assert.equal(missingProductResponse.body.error, 'Product not found');
    assert.equal(firstLikeResponse.status, 200);
    assert.equal(firstLikeResponse.body.isLikedByCurrentUser, true);
    assert.equal(firstLikeResponse.body.likesCount, 1);
    assert.equal(duplicateLikeResponse.status, 200);
    assert.equal(duplicateLikeResponse.body.likesCount, 1);
    assert.equal(secondUserUnlikeResponse.status, 200);
    assert.equal(secondUserUnlikeResponse.body.likesCount, 1);
    assert.equal(productLikesAfterSecondUserUnlike.length, 1);
    assert.equal(productLikesAfterSecondUserUnlike[0].productId, publishedProductId);
    assert.equal(productLikesAfterSecondUserUnlike[0].userId, firstUser.userId);
    assert.equal(artLikesRemainSeparate.length, 0);
    assert.equal(unauthenticatedProductLikesResponse.status, 401);
    assert.equal(firstUserProductLikesResponse.status, 200);
    assert.equal(firstUserProductLikesResponse.body.length, 1);
    assert.equal(firstUserProductLikesResponse.body[0].productId, publishedProductId);
    assert.equal(firstUserProductLikesResponse.body[0].userId, firstUser.userId);
    assert.equal(secondUserProductLikesResponse.status, 200);
    assert.equal(secondUserProductLikesResponse.body.length, 0);

    const publicProduct = findEntityById(
        publicProductsResponse.body as Array<{ id: string; isLikedByCurrentUser: boolean; likesCount: number }>,
        publishedProductId,
    );
    const scopedProduct = findEntityById(
        scopedProductsResponse.body as Array<{ id: string; isLikedByCurrentUser: boolean; likesCount: number }>,
        publishedProductId,
    );

    assert.equal(publicProductsResponse.status, 200);
    assert.equal(publicProduct.likesCount, 1);
    assert.equal(publicProduct.isLikedByCurrentUser, false);
    assert.equal(currentUserProductResponse.status, 200);
    assert.equal(currentUserProductResponse.body.likesCount, 1);
    assert.equal(currentUserProductResponse.body.isLikedByCurrentUser, true);
    assert.equal(otherUserProductResponse.status, 200);
    assert.equal(otherUserProductResponse.body.isLikedByCurrentUser, false);
    assert.equal(scopedProductsResponse.status, 200);
    assert.equal(scopedProduct.likesCount, 1);
    assert.equal(scopedProduct.isLikedByCurrentUser, true);
    assert.equal(artProductResponse.status, 200);
    assert.equal(artProductResponse.body.likesCount, 1);
    assert.equal(artProductResponse.body.isLikedByCurrentUser, true);

    const firstUnlikeResponse = await client
        .delete(`/api/users/me/likes/products/${publishedProductId}`)
        .set('Authorization', `Bearer ${firstUser.accessToken}`);
    const duplicateUnlikeResponse = await client
        .delete(`/api/users/me/likes/products/${publishedProductId}`)
        .set('Authorization', `Bearer ${firstUser.accessToken}`);
    const productLikesAfterFullUnlike = await readProductLikes();
    const finalPublicProductResponse = await client.get(`/api/products/${publishedProductId}`);

    assert.equal(firstUnlikeResponse.status, 200);
    assert.equal(firstUnlikeResponse.body.isLikedByCurrentUser, false);
    assert.equal(firstUnlikeResponse.body.likesCount, 0);
    assert.equal(duplicateUnlikeResponse.status, 200);
    assert.equal(duplicateUnlikeResponse.body.likesCount, 0);
    assert.equal(productLikesAfterFullUnlike.length, 0);
    assert.equal(finalPublicProductResponse.status, 200);
    assert.equal(finalPublicProductResponse.body.likesCount, 0);
    assert.equal(finalPublicProductResponse.body.isLikedByCurrentUser, false);
});
