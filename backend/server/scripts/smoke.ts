import { createServer } from 'node:http';
import { createApp } from '../app.js';
import { apiModule, visitorRoute } from '@iron-bro/api';
import { mcpApiRoutes } from '@iron-bro/api/mcp';

const run = async () => {
    const server = createServer(createApp());
    await new Promise<void>((resolve) => server.listen(0, resolve));
    try {
        const address = server.address();
        if (!address || typeof address === 'string') throw new Error('Smoke server did not bind');
        const baseUrl = `http://127.0.0.1:${address.port}`;

        const health = await fetch(`${baseUrl}/health`);
        if (health.status !== 200) throw new Error(`Health check: ${health.status}`);

        const invalidList = await fetch(`${baseUrl}${apiModule.visitor}${visitorRoute.signal.index}?category=invalid`);
        if (invalidList.status !== 400) throw new Error(`Visitor list validation check: ${invalidList.status}`);

        const anonymousMcp = await fetch(`${baseUrl}${mcpApiRoutes.startReview}`, { method: 'POST' });
        if (anonymousMcp.status !== 401 && anonymousMcp.status !== 503) {
            throw new Error(`MCP authentication boundary check: ${anonymousMcp.status}`);
        }
        console.log('Iron Bro backend HTTP smoke check passed');
    } finally {
        await new Promise<void>((resolve, reject) => server.close((error) => (error ? reject(error) : resolve())));
    }
};

run().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});
