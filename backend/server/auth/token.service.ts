import { randomUUID, createHash } from 'node:crypto';

import { SignJWT, jwtVerify, errors as joseErrors } from 'jose';

import { error } from '@services';

import { config } from '../config.js';

const accessSecret = new TextEncoder().encode(config.jwtAccessSecret);
const refreshSecret = new TextEncoder().encode(config.jwtRefreshSecret);
const algorithm = 'HS256';

type TokenPayload = {
    sessionId: string;
    userId: string;
};

type VerifiedToken = TokenPayload & {
    jti: string;
};

const toHttpAuthError = (): never => error.basic('unauthorized', 'auth/token.service').throw();

const parseVerifiedToken = (payload: Record<string, unknown>): VerifiedToken => {
    if (typeof payload.sub !== 'string' || typeof payload.sid !== 'string' || typeof payload.jti !== 'string') {
        throw toHttpAuthError();
    }

    return {
        jti: payload.jti,
        sessionId: payload.sid,
        userId: payload.sub,
    };
};

const signToken = async (
    payload: TokenPayload,
    secret: Uint8Array,
    tokenUse: 'access' | 'refresh',
    expiresInSeconds: number,
): Promise<string> =>
    await new SignJWT({ sid: payload.sessionId, tokenUse })
        .setProtectedHeader({ alg: algorithm, typ: 'JWT' })
        .setSubject(payload.userId)
        .setIssuer(config.jwtIssuer)
        .setAudience(config.jwtAudience)
        .setJti(randomUUID())
        .setIssuedAt()
        .setExpirationTime(`${expiresInSeconds}s`)
        .sign(secret);

const verifyToken = async (
    token: string,
    secret: Uint8Array,
    expectedTokenUse: 'access' | 'refresh',
): Promise<VerifiedToken> => {
    try {
        const { payload, protectedHeader } = await jwtVerify(token, secret, {
            algorithms: [algorithm],
            audience: config.jwtAudience,
            issuer: config.jwtIssuer,
        });

        if (protectedHeader.alg !== algorithm || payload.tokenUse !== expectedTokenUse) {
            throw toHttpAuthError();
        }

        return parseVerifiedToken(payload as Record<string, unknown>);
    } catch (error) {
        if (error instanceof joseErrors.JWTExpired || error instanceof joseErrors.JOSEError) {
            throw toHttpAuthError();
        }

        throw error;
    }
};

export const issueAccessToken = async (payload: TokenPayload): Promise<string> =>
    await signToken(payload, accessSecret, 'access', config.accessTokenTtlSeconds);

export const issueRefreshToken = async (payload: TokenPayload): Promise<string> =>
    await signToken(payload, refreshSecret, 'refresh', config.refreshTokenTtlSeconds);

export const verifyAccessToken = async (token: string): Promise<VerifiedToken> =>
    await verifyToken(token, accessSecret, 'access');

export const verifyRefreshToken = async (token: string): Promise<VerifiedToken> =>
    await verifyToken(token, refreshSecret, 'refresh');

export const hashRefreshToken = (refreshToken: string): string =>
    createHash('sha256').update(refreshToken).digest('hex');
