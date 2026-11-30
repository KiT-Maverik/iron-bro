import 'dotenv/config';

import { defineConfig } from 'drizzle-kit';

export default defineConfig({
    schema: './src/tables/index.restricted.ts',
    out: './drizzle/migrations',
    dialect: 'postgresql',
    dbCredentials: {
        url: process.env.DATABASE_URL || 'postgresql://art:art@localhost:5432/art',
    },
});
