import { createServer } from 'node:http';

import { createApp } from './app.js';
import { config } from './config.js';
import { closeDatabaseConnection, verifyDatabaseConnection } from './lib/postgres.js';
import { dispatchPendingAuthMail } from './services/auth/mailOutbox.js';
import { cleanupRegistrationDrafts } from './services/agentIdentity/registrationCore.service.js';
import {
    anonymizeDueClosedReviews,
    replayAnonymizationTombstones,
    closeAnonymizationLedgerConnection,
} from './services/mcp/reviewAnonymization.service.js';

try {
    await verifyDatabaseConnection();
    // A PITR restoration must replay independent tombstones BEFORE any HTTP/MCP reads.
    // Fail startup closed if the ledger is absent or unavailable.
    await replayAnonymizationTombstones();
    console.log('Iron Bro backend connected to PostgreSQL');
} catch (error) {
    console.error('Iron Bro backend failed to connect to PostgreSQL', error);
    process.exit(1);
}

// Run on all replicas; row locks and serializable transactions make workers
// concurrent-safe. A separate scheduler can invoke the same function if desired.
let workerActive = false;
const runRetention = async () => {
    if (process.env.IRON_BRO_ANONYMIZATION_ENABLED !== '1' || workerActive) return;
    workerActive = true;
    try {
        const completed = await anonymizeDueClosedReviews();
        if (completed) console.info('Closed-review retention completed', { count: completed });
    } catch {
        // Never print SQL errors, IDs, stack traces or report bodies in retention logs.
        console.error('Closed-review retention unavailable; will retry');
    } finally {
        workerActive = false;
    }
};
const retentionTimer = setInterval(() => {
    void runRetention();
}, 5 * 60_000);
retentionTimer.unref();
void runRetention();

// Durable OTP delivery; never emit sensitive mail payloads to logs.
let drainingAuthMail = false;
const authMailTimer = setInterval(() => {
    if (
        drainingAuthMail ||
        !process.env.IRON_BRO_AUTH_MAIL_KEY ||
        !process.env.IRON_BRO_RESEND_API_KEY ||
        !process.env.IRON_BRO_EMAIL_FROM
    ) return;
    drainingAuthMail = true;
    void dispatchPendingAuthMail()
        .catch(() => console.error('Authentication mail delivery temporarily unavailable'))
        .finally(() => { drainingAuthMail = false; });
}, 1000);
authMailTimer.unref();

const app = createApp();
const server = createServer(app);

// All draft access paths enforce expiry independently; this job only reclaims storage.
const cleanDrafts = () => {
    void cleanupRegistrationDrafts().catch(() => console.error('Registration draft cleanup failed'));
};
const cleanupTimer = process.env.IRON_BRO_REGISTRATION_V2_ENABLED === 'true'
    ? setInterval(cleanDrafts, 5 * 60_000) : null;
cleanupTimer?.unref();
if (cleanupTimer) cleanDrafts();

const shutdown = async (signal: 'SIGINT' | 'SIGTERM') => {
    console.log(`${signal} received, shutting down Iron Bro backend...`);
    clearInterval(retentionTimer);
    if (cleanupTimer) clearInterval(cleanupTimer);
    clearInterval(authMailTimer);
    await closeAnonymizationLedgerConnection();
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
