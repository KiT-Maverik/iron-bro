import type { Express } from 'express';
import request from 'supertest';

import type { Art, ArtLike, Product, ProductLike, User } from '@art/db/safe';
import type { AuthSessionRecord, UserCredentialRecord } from '@auth/auth.schemas.js';

import {
    artLikesRepository,
    artsRepository,
    authSessionsRepository,
    productLikesRepository,
    productsRepository,
    resetRepositories,
    userCredentialsRepository,
    usersRepository,
} from '@db/repositories';
import { seedAll } from '../mocks/seeder';

const testEnv = {
    CORS_ORIGIN: 'http://localhost:3000',
    DATABASE_URL: 'postgresql://art:art@localhost:5432/art',
    JWT_ACCESS_SECRET: 'test-access-secret',
    JWT_ACCESS_TTL_SECONDS: '900',
    JWT_AUDIENCE: 'art-api',
    JWT_ISSUER: 'art-server',
    JWT_REFRESH_SECRET: 'test-refresh-secret',
    JWT_REFRESH_TTL_SECONDS: '2592000',
    NODE_ENV: 'test',
    PASSWORD_PEPPER: 'test-pepper',
    PORT: '4000',
} as const;

export const applyTestEnv = (): void => {
    process.env.CORS_ORIGIN = testEnv.CORS_ORIGIN;
    process.env.DATABASE_URL = testEnv.DATABASE_URL;
    process.env.JWT_ACCESS_SECRET = testEnv.JWT_ACCESS_SECRET;
    process.env.JWT_ACCESS_TTL_SECONDS = testEnv.JWT_ACCESS_TTL_SECONDS;
    process.env.JWT_AUDIENCE = testEnv.JWT_AUDIENCE;
    process.env.JWT_ISSUER = testEnv.JWT_ISSUER;
    process.env.JWT_REFRESH_SECRET = testEnv.JWT_REFRESH_SECRET;
    process.env.JWT_REFRESH_TTL_SECONDS = testEnv.JWT_REFRESH_TTL_SECONDS;
    process.env.NODE_ENV = testEnv.NODE_ENV;
    process.env.PASSWORD_PEPPER = testEnv.PASSWORD_PEPPER;
    process.env.PORT = testEnv.PORT;
};

export const loadServer = async (): Promise<Express> => {
    const { createApp } = await import('../../app');
    return createApp();
};

export const createTestClient = async () => {
    const app = await loadServer();
    return request(app);
};

export const resetTestDb = async (): Promise<void> => {
    await resetRepositories();
};

export const seedTestDbFromMockData = async (): Promise<void> => {
    await seedAll();
};

export const readUsers = async (): Promise<User[]> => await usersRepository.readAll();

export const readUserCredentials = async (): Promise<UserCredentialRecord[]> =>
    await userCredentialsRepository.readAll();

export const readAuthSessions = async (): Promise<AuthSessionRecord[]> => await authSessionsRepository.readAll();

export const readArts = async (): Promise<Art[]> => await artsRepository.readAll();

export const readProducts = async (): Promise<Product[]> => await productsRepository.readAll();

export const readArtLikes = async (): Promise<ArtLike[]> => await artLikesRepository.readAll();

export const readProductLikes = async (): Promise<ProductLike[]> => await productLikesRepository.readAll();

export const getSetCookieHeader = (header: string | string[] | undefined, cookieName: string): string => {
    const cookieHeaders = Array.isArray(header) ? header : header ? [header] : [];
    const matchingCookie = cookieHeaders.find((cookie) => cookie.startsWith(`${cookieName}=`));

    if (!matchingCookie) {
        throw new Error(`Missing ${cookieName} cookie`);
    }

    return matchingCookie.split(';', 1)[0];
};

export const getTestEnv = () => testEnv;
