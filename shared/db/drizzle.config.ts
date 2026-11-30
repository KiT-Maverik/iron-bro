import { defineConfig } from 'drizzle-kit';

// Generation needs no connection. Push/Studio require an explicitly supplied DATABASE_URL.
const databaseUrl = process.env.DATABASE_URL;

export default defineConfig({
    schema: './src/tables/index.restricted.ts',
    out: './drizzle/migrations',
    dialect: 'postgresql',
    ...(databaseUrl ? { dbCredentials: { url: databaseUrl } } : {}),
});
