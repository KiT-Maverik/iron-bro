import { createServer } from 'node:http';

import { createApp } from './app.js';
import { config } from './config.js';
import { closeDatabaseConnection, verifyDatabaseConnection } from './lib/postgres.js';
import { dispatchPendingAuthMail } from './services/auth/mailOutbox.js';
import { cleanupRegistrationDrafts } from './services/agentIdentity/registrationCore.service.js';

try {
    await verifyDatabaseConnection();
    console.log('Iron Bro backend connected to PostgreSQL');
} catch (error) {
    console.error('Iron Bro backend failed to connect to PostgreSQL', error);
    process.exit(1);
}

// Durable OTP delivery decouples backend response latency from Resend.
let drainingAuthMail = false;
const authMailTimer = setInterval(() => {
    if (
        drainingAuthMail ||
        !process.env.IRON_BRO_AUTH_MAIL_KEY ||
        !process.env.IRON_BRO_RESEND_API_KEY ||
        !process.env.IRON_BRO_EMAIL_FROM
    )
        return;
    drainingAuthMail = true;
    void dispatchPendingAuthMail()
        .catch(() => {
            console.error('Authentication mail delivery temporarily unavailable');
        })
        .finally(() => {
            drainingAuthMail = false;
        });
}, 1000);
authMailTimer.unref();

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
const cleanupTimer =
    process.env.IRON_BRO_REGISTRATION_V2_ENABLED === 'true' ? setInterval(cleanDrafts, 5 * 60_000) : null;
cleanupTimer?.unref();
if (cleanupTimer) cleanDrafts();

const shutdown = async (signal: 'SIGINT' | 'SIGTERM') => {
    console.log(`${signal} received, shutting down Iron Bro backend...`);
    if (cleanupTimer) clearInterval(cleanupTimer);
    clearInterval(authMailTimer);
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
