import { createServer } from 'node:http';

import { createApp } from '../app.js';

const run = async () => {
    const app = createApp();
    const server = createServer(app);

    await new Promise<void>((resolve) => {
        server.listen(0, resolve);
    });

    const address = server.address();
    if (!address || typeof address === 'string') {
        throw new Error('Failed to start smoke server');
    }

    const baseUrl = `http://127.0.0.1:${address.port}`;

    const healthResponse = await fetch(`${baseUrl}/health`);
    if (healthResponse.status !== 200) {
        throw new Error(`Health endpoint failed with status ${healthResponse.status}`);
    }

    const usersResponse = await fetch(`${baseUrl}/api/users`);
    if (usersResponse.status !== 200) {
        throw new Error(`Users endpoint failed with status ${usersResponse.status}`);
    }

    server.close();

    // eslint-disable-next-line no-console
    console.log('Smoke check passed');
};

run().catch((error) => {
    // eslint-disable-next-line no-console
    console.error(error);
    process.exitCode = 1;
});
