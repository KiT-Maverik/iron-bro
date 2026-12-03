import 'dotenv/config';

/** Retired Art password/JWT configuration is intentionally not reused for OAuth identities. */
export const config = {
    databaseUrl: process.env.DATABASE_URL?.trim() ?? '',
    internalApiKey: process.env.IRON_BRO_INTERNAL_API_KEY?.trim() ?? '',
    port: Number.parseInt(process.env.PORT ?? '4000', 10),
} as const;
