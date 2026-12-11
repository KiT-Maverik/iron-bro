import { mcpApiRoutes } from '@iron-bro/api/mcp';
import { GetNewsApi_Request_Schema, GetNewsApi_Response_Schema } from '@iron-bro/contracts/api';
import { consumeAgentNews } from '../../../services/news/news.service.js';
import { createMcpRoute } from '../createMcpRoute.js';

/** News is consumed for the authenticated Iron Bro only; the caller cannot supply an ID. */
export const getNewsRouter = createMcpRoute(
    mcpApiRoutes.getNews,
    GetNewsApi_Request_Schema,
    GetNewsApi_Response_Schema,
    async (_input, userId) => consumeAgentNews(userId),
);
