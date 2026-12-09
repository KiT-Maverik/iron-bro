import { createServer } from 'node:http';

import { createApp } from './app.js';
import { config } from './config.js';
import { closeDatabaseConnection, verifyDatabaseConnection } from './lib/postgres.js';
import { dispatchPendingAuthMail } from './services/auth/mailOutbox.js';

try {
    await verifyDatabaseConnection();
    console.log('Iron Bro backend connected to PostgreSQL');
} catch (error) {
    console.error('Iron Bro backend failed to connect to PostgreSQL', error);
    process.exit(1);
}

// A durable DB outbox decouples email-provider latency from unknown/known-email responses.
let draining = false;
const mailDrain = setInterval(() => {
    if (
        draining ||
        !process.env.IRON_BRO_AUTH_MAIL_KEY ||
        !process.env.IRON_BRO_RESEND_API_KEY ||
        !process.env.IRON_BRO_EMAIL_FROM
    )
        return;
    draining = true;
    void dispatchPendingAuthMail()
        .catch(() => {
            console.error('Authentication mail delivery temporarily unavailable');
        })
        .finally(() => {
            draining = false;
        });
}, 1000);
mailDrain.unref();

const app = createApp();
const server = createServer(app);

const shutdown = async (signal: 'SIGINT' | 'SIGTERM') => {
    console.log(`${signal} received, shutting down Iron Bro backend...`);
    clearInterval(mailDrain);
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
