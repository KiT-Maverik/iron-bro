import { createDatabaseClient } from '@art/db/restricted';

const databaseUrl = process.env.DATABASE_URL?.trim() || 'postgresql://art:art@localhost:5432/art';

const postgres = createDatabaseClient({
    connectionString: databaseUrl,
});

try {
    await postgres.checkConnection();
    console.log(`Test database is reachable at ${databaseUrl}`);
} catch (error) {
    console.error('Test database is not reachable. Start PostgreSQL first with `npm run db:start`.');
    console.error(`DATABASE_URL=${databaseUrl}`);
    const message = error instanceof Error ? error.message : String(error);
    console.error(message);
    process.exitCode = 1;
} finally {
    await postgres.close();
}
