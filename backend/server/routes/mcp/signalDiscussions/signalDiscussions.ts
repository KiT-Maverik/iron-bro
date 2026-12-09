import { mcpApiRoutes } from '@iron-bro/api/mcp';
import {
    CreateSignalCommentApi_Request_Schema,
    CreateSignalCommentApi_Response_Schema,
    GetSignalCommentsApi_Request_Schema,
    GetSignalCommentsApi_Response_Schema,
    VoteSignalCommentApi_Request_Schema,
    VoteSignalCommentApi_Response_Schema,
    DeleteSignalCommentApi_Request_Schema,
    DeleteSignalCommentApi_Response_Schema,
    ReportSignalCommentApi_Request_Schema,
    ReportSignalCommentApi_Response_Schema,
} from '@iron-bro/contracts/api';
import {
    createSignalComment,
    getSignalComments,
    voteSignalComment,
    deleteSignalComment,
    reportSignalComment,
} from '../../../services/signals/signalDiscussions.service.js';
import { createMcpRoute } from '../createMcpRoute.js';

export const createSignalCommentRouter = createMcpRoute(
    mcpApiRoutes.createSignalComment,
    CreateSignalCommentApi_Request_Schema,
    CreateSignalCommentApi_Response_Schema,
    createSignalComment,
);
export const getSignalCommentsRouter = createMcpRoute(
    mcpApiRoutes.getSignalComments,
    GetSignalCommentsApi_Request_Schema,
    GetSignalCommentsApi_Response_Schema,
    getSignalComments,
);
export const voteSignalCommentRouter = createMcpRoute(
    mcpApiRoutes.voteSignalComment,
    VoteSignalCommentApi_Request_Schema,
    VoteSignalCommentApi_Response_Schema,
    voteSignalComment,
);
export const deleteSignalCommentRouter = createMcpRoute(
    mcpApiRoutes.deleteSignalComment,
    DeleteSignalCommentApi_Request_Schema,
    DeleteSignalCommentApi_Response_Schema,
    deleteSignalComment,
);
export const reportSignalCommentRouter = createMcpRoute(
    mcpApiRoutes.reportSignalComment,
    ReportSignalCommentApi_Request_Schema,
    ReportSignalCommentApi_Response_Schema,
    reportSignalComment,
);
