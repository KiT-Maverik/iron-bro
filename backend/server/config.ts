import 'dotenv/config';
const DEFAULT_DATABASE_URL = 'postgresql://art:art@localhost:5432/art';

const requireEnv = (name: string): string => {
    const value = process.env[name]?.trim();

    if (!value) {
        throw new Error(`Missing required environment variable: ${name}`);
    }

    return value;
};

const parseInteger = (value: string | undefined, fallback: number): number => {
    const parsed = Number.parseInt(value ?? '', 10);
    return Number.isFinite(parsed) ? parsed : fallback;
};

const corsOrigins = process.env.CORS_ORIGIN?.split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

const isProduction = process.env.NODE_ENV === 'production';
const databaseUrl =
    process.env.DATABASE_URL?.trim() || (isProduction ? requireEnv('DATABASE_URL') : DEFAULT_DATABASE_URL);

export const config = {
    accessTokenTtlSeconds: parseInteger(process.env.JWT_ACCESS_TTL_SECONDS, 60 * 15),
    corsOrigins,
    databaseUrl,
    jwtAccessSecret: requireEnv('JWT_ACCESS_SECRET'),
    jwtAudience: requireEnv('JWT_AUDIENCE'),
    jwtIssuer: requireEnv('JWT_ISSUER'),
    jwtRefreshSecret: requireEnv('JWT_REFRESH_SECRET'),
    passwordPepper: requireEnv('PASSWORD_PEPPER'),
    port: Number.parseInt(process.env.PORT ?? '4000', 10),
    refreshTokenCookieName: 'art_refresh_token',
    refreshTokenCookieSameSite: isProduction ? 'none' : 'lax',
    refreshTokenTtlSeconds: parseInteger(process.env.JWT_REFRESH_TTL_SECONDS, 60 * 60 * 24 * 30),
    secureCookies: isProduction,
} as const;
