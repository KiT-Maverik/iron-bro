import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';

import { serverName } from '@mcp/constants';
import type { Tool } from '@types';

import { initServerRuntime } from './server.utils';
import * as tools from './tools';

// TODO: Evaluate whether we need an MCP tool that assists with pull-request review workflows.
// TODO: Evaluate whether we need an MCP tool integration for browser DevTools workflows.

const server = new McpServer({
    name: serverName,
    version: '1.0.0',
});

for (const tool of Object.values(tools) as Tool[]) {
    server.registerTool(
        tool.name,
        {
            description: tool.description,
            inputSchema: tool.inputSchema,
            outputSchema: tool.outputSchema,
        },
        tool.handler,
    );
}

const startServer = async () => {
    await initServerRuntime();
    const transport = new StdioServerTransport();
    await server.connect(transport);
    console.error('MCP test server is running on stdio.');
};

startServer().catch((error) => {
    console.error('Failed to start MCP test server.');
    console.error(error);
    process.exit(1);
});
