import type { Request, Response } from 'express';
import { parse, serialize } from 'cookie';

import { config } from '../config.js';

const buildRefreshCookie = (value: string, maxAge: number): string =>
    serialize(config.refreshTokenCookieName, value, {
        httpOnly: true,
        maxAge,
        path: '/',
        sameSite: config.refreshTokenCookieSameSite,
        secure: config.secureCookies,
    });

export const readRefreshTokenCookie = (request: Request): string | null => {
    const cookieHeader = request.headers.cookie;

    if (!cookieHeader) {
        return null;
    }

    const cookies = parse(cookieHeader);
    return cookies[config.refreshTokenCookieName] ?? null;
};

export const writeRefreshTokenCookie = (response: Response, refreshToken: string): void => {
    response.append('Set-Cookie', buildRefreshCookie(refreshToken, config.refreshTokenTtlSeconds));
};

export const clearRefreshTokenCookie = (response: Response): void => {
    response.append('Set-Cookie', buildRefreshCookie('', 0));
};
