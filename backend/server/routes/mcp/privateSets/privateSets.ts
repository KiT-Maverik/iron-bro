import { mcpApiRoutes } from '@iron-bro/api/mcp';
import {
    GetPrivateSetsApi_Request_Schema,
    SavePrivateSetApi_Request_Schema,
    DeletePrivateSetApi_Request_Schema,
    GetPrivateSetsApi_Response_Schema,
    SavePrivateSetApi_Response_Schema,
    DeletePrivateSetApi_Response_Schema,
} from '@iron-bro/contracts/api';
import { getPrivateSets, savePrivateSet, deletePrivateSet } from '../../../services/mcp/privateSet.service.js';
import { createMcpRoute } from '../createMcpRoute.js';
export const getPrivateSetsRouter = createMcpRoute(
    mcpApiRoutes.getPrivateSets,
    GetPrivateSetsApi_Request_Schema,
    GetPrivateSetsApi_Response_Schema,
    getPrivateSets,
);
export const savePrivateSetRouter = createMcpRoute(
    mcpApiRoutes.savePrivateSet,
    SavePrivateSetApi_Request_Schema,
    SavePrivateSetApi_Response_Schema,
    savePrivateSet,
);
export const deletePrivateSetRouter = createMcpRoute(
    mcpApiRoutes.deletePrivateSet,
    DeletePrivateSetApi_Request_Schema,
    DeletePrivateSetApi_Response_Schema,
    deletePrivateSet,
);
