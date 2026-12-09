import { createServer } from 'node:http';

import { createApp } from './app.js';
import { config } from './config.js';
import { closeDatabaseConnection, verifyDatabaseConnection } from './lib/postgres.js';
import { cleanupRegistrationDrafts } from './services/agentIdentity/registrationCore.service.js';

try {
    await verifyDatabaseConnection();
    console.log('Iron Bro backend connected to PostgreSQL');
} catch (error) {
    console.error('Iron Bro backend failed to connect to PostgreSQL', error);
    process.exit(1);
}

const app = createApp();
const server = createServer(app);

// Best-effort, multi-instance-safe cleanup (SELECT ... FOR UPDATE SKIP LOCKED).
// Fixed one-hour expiry is enforced by every request even if this job is delayed.
const cleanDrafts = () => {
    void cleanupRegistrationDrafts().catch(() => {
        // No draft identifiers, emails or tokens in cleanup logs.
        console.error('Registration draft cleanup failed');
    });
};
const cleanupTimer = process.env.IRON_BRO_REGISTRATION_V2_ENABLED === 'true'
    ? setInterval(cleanDrafts, 5 * 60_000) : null;
cleanupTimer?.unref();
if (cleanupTimer) cleanDrafts();

const shutdown = async (signal: 'SIGINT' | 'SIGTERM') => {
    console.log(`${signal} received, shutting down Iron Bro backend...`);
    if (cleanupTimer) clearInterval(cleanupTimer);
    await closeDatabaseConnection();
    server.close(() => {
        process.exit(0);
    });
};

process.once('SIGINT', () => {
    void shutdown('SIGINT');
});

process.once('SIGTERM', () => {
    void shutdown('SIGTERM');
});

server.listen(config.port, () => {
    console.log(`Iron Bro backend listening on http://localhost:${config.port}`);
});
