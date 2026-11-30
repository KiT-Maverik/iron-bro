import { createServer } from 'node:http';

import { createApp } from './app.js';
import { config } from './config.js';
import { closeDatabaseConnection, verifyDatabaseConnection } from '@lib/postgres.js';

try {
    await verifyDatabaseConnection();
    console.log('@art/server connected to PostgreSQL');
} catch (error) {
    console.error('@art/server failed to connect to PostgreSQL', error);
    process.exit(1);
}

const app = createApp();
const server = createServer(app);

const shutdown = async (signal: 'SIGINT' | 'SIGTERM') => {
    console.log(`${signal} received, shutting down @art/server...`);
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
    console.log(`@art/server listening on http://localhost:${config.port}`);
});
