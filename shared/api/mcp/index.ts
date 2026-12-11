import {
    GetThresholdsApi_Request_Schema,
    GetThresholdsApi_Response_Schema,
    SetThresholdsApi_Request_Schema,
    SetThresholdsApi_Response_Schema,
    GetReviewProfilesApi_Request_Schema,
    GetReviewProfilesApi_Response_Schema,
    SaveReviewProfileApi_Request_Schema,
    SaveReviewProfileApi_Response_Schema,
    StartReviewApi_Request_Schema,
    StartReviewApi_Response_Schema,
    NextBatchApi_Request_Schema,
    NextBatchApi_Response_Schema,
    GetCurrentReviewSessionApi_Request_Schema,
    GetCurrentReviewSessionApi_Response_Schema,
    GetPendingSignalsApi_Request_Schema,
    GetPendingSignalsApi_Response_Schema,
    CloseReviewApi_Request_Schema,
    CloseReviewApi_Response_Schema,
    AnonymizeReviewSessionApi_Request_Schema,
    AnonymizeReviewSessionApi_Response_Schema,
    GetReviewSessionResultsApi_Request_Schema,
    GetReviewSessionResultsApi_Response_Schema,
    GetReviewSessionApi_Request_Schema,
    GetReviewSessionApi_Response_Schema,
    GetPrivateSetsApi_Request_Schema,
    GetPrivateSetsApi_Response_Schema,
    SavePrivateSetApi_Request_Schema,
    SavePrivateSetApi_Response_Schema,
    DeletePrivateSetApi_Request_Schema,
    DeletePrivateSetApi_Response_Schema,
    CreateReviewCiTokenApi_Request_Schema,
    CreateReviewCiTokenApi_Response_Schema,
    RevokeReviewCiTokenApi_Request_Schema,
    RevokeReviewCiTokenApi_Response_Schema,
    GetSignalApi_Request_Schema,
    GetSignalApi_Response_Schema,
    GetSetsApi_Request_Schema,
    GetSetsApi_Response_Schema,
    ReportApi_Request_Schema,
    ReportApi_Response_Schema,
    AddSignalApi_Request_Schema,
    AddSignalApi_Response_Schema,
    ProposeSignalPublicationApi_Request_Schema,
    ProposeSignalPublicationApi_Response_Schema,
    SubmitFeedbackApi_Request_Schema,
    SubmitFeedbackApi_Response_Schema,
} from '@iron-bro/contracts/api';
import type {
    GetThresholdsApi_Request,
    SetThresholdsApi_Request,
    GetReviewProfilesApi_Request,
    SaveReviewProfileApi_Request,
    StartReviewApi_Request,
    NextBatchApi_Request,
    GetCurrentReviewSessionApi_Request,
    GetPendingSignalsApi_Request,
    CloseReviewApi_Request,
    AnonymizeReviewSessionApi_Request,
    GetReviewSessionResultsApi_Request,
    GetReviewSessionApi_Request,
    GetPrivateSetsApi_Request,
    SavePrivateSetApi_Request,
    DeletePrivateSetApi_Request,
    CreateReviewCiTokenApi_Request,
    RevokeReviewCiTokenApi_Request,
    GetSignalApi_Request,
    GetSetsApi_Request,
    ReportApi_Request,
    AddSignalApi_Request,
    ProposeSignalPublicationApi_Request,
    SubmitFeedbackApi_Request,
} from '@iron-bro/contracts/api';
import { postMcpApi } from './client';
import type { McpApiContext } from './client';
import { mcpApiRoutes } from './routes';
export { McpApiError } from './client';
export type { McpApiContext } from './client';
export { mcpApiBase, mcpApiRoutes } from './routes';
export const getSignalMcp = (input: GetSignalApi_Request, context: McpApiContext) =>
    postMcpApi(context, mcpApiRoutes.getSignal, GetSignalApi_Request_Schema.parse(input), GetSignalApi_Response_Schema);

export const getSets = (context: McpApiContext, input: GetSetsApi_Request = {}) =>
    postMcpApi(context, mcpApiRoutes.getSets, GetSetsApi_Request_Schema.parse(input), GetSetsApi_Response_Schema);
export const report = (input: ReportApi_Request, context: McpApiContext) =>
    postMcpApi(context, mcpApiRoutes.report, ReportApi_Request_Schema.parse(input), ReportApi_Response_Schema);
export const submitFeedback = (input: SubmitFeedbackApi_Request, context: McpApiContext) =>
    postMcpApi(
        context,
        mcpApiRoutes.submitFeedback,
        SubmitFeedbackApi_Request_Schema.parse(input),
        SubmitFeedbackApi_Response_Schema,
    );
export const addSignal = (input: AddSignalApi_Request, context: McpApiContext) =>
    postMcpApi(context, mcpApiRoutes.addSignal, AddSignalApi_Request_Schema.parse(input), AddSignalApi_Response_Schema);
export const proposeSignalPublication = (input: ProposeSignalPublicationApi_Request, context: McpApiContext) =>
    postMcpApi(
        context,
        mcpApiRoutes.proposeSignalPublication,
        ProposeSignalPublicationApi_Request_Schema.parse(input),
        ProposeSignalPublicationApi_Response_Schema,
    );

export const getThresholds = (input: GetThresholdsApi_Request, context: McpApiContext) =>
    postMcpApi(
        context,
        mcpApiRoutes.getThresholds,
        GetThresholdsApi_Request_Schema.parse(input),
        GetThresholdsApi_Response_Schema,
    );
export const setThresholds = (input: SetThresholdsApi_Request, context: McpApiContext) =>
    postMcpApi(
        context,
        mcpApiRoutes.setThresholds,
        SetThresholdsApi_Request_Schema.parse(input),
        SetThresholdsApi_Response_Schema,
    );

export const getReviewProfiles = (input: GetReviewProfilesApi_Request, context: McpApiContext) =>
    postMcpApi(
        context,
        mcpApiRoutes.getReviewProfiles,
        GetReviewProfilesApi_Request_Schema.parse(input),
        GetReviewProfilesApi_Response_Schema,
    );
export const saveReviewProfile = (input: SaveReviewProfileApi_Request, context: McpApiContext) =>
    postMcpApi(
        context,
        mcpApiRoutes.saveReviewProfile,
        SaveReviewProfileApi_Request_Schema.parse(input),
        SaveReviewProfileApi_Response_Schema,
    );

export const getReviewSession = (input: GetReviewSessionApi_Request, context: McpApiContext) =>
    postMcpApi(
        context,
        mcpApiRoutes.getReviewSession,
        GetReviewSessionApi_Request_Schema.parse(input),
        GetReviewSessionApi_Response_Schema,
    );
export const getReviewSessionResults = (input: GetReviewSessionResultsApi_Request, context: McpApiContext) =>
    postMcpApi(
        context,
        mcpApiRoutes.getReviewSessionResults,
        GetReviewSessionResultsApi_Request_Schema.parse(input),
        GetReviewSessionResultsApi_Response_Schema,
    );
export const getPrivateSets = (input: GetPrivateSetsApi_Request, context: McpApiContext) =>
    postMcpApi(
        context,
        mcpApiRoutes.getPrivateSets,
        GetPrivateSetsApi_Request_Schema.parse(input),
        GetPrivateSetsApi_Response_Schema,
    );
export const savePrivateSet = (input: SavePrivateSetApi_Request, context: McpApiContext) =>
    postMcpApi(
        context,
        mcpApiRoutes.savePrivateSet,
        SavePrivateSetApi_Request_Schema.parse(input),
        SavePrivateSetApi_Response_Schema,
    );
export const deletePrivateSet = (input: DeletePrivateSetApi_Request, context: McpApiContext) =>
    postMcpApi(
        context,
        mcpApiRoutes.deletePrivateSet,
        DeletePrivateSetApi_Request_Schema.parse(input),
        DeletePrivateSetApi_Response_Schema,
    );

export const createReviewCiToken = (input: CreateReviewCiTokenApi_Request, context: McpApiContext) =>
    postMcpApi(
        context,
        mcpApiRoutes.createReviewCiToken,
        CreateReviewCiTokenApi_Request_Schema.parse(input),
        CreateReviewCiTokenApi_Response_Schema,
    );
export const revokeReviewCiToken = (input: RevokeReviewCiTokenApi_Request, context: McpApiContext) =>
    postMcpApi(
        context,
        mcpApiRoutes.revokeReviewCiToken,
        RevokeReviewCiTokenApi_Request_Schema.parse(input),
        RevokeReviewCiTokenApi_Response_Schema,
    );

export const startReview = (input: StartReviewApi_Request, context: McpApiContext) =>
    postMcpApi(
        context,
        mcpApiRoutes.startReview,
        StartReviewApi_Request_Schema.parse(input),
        StartReviewApi_Response_Schema,
    );
export const nextBatch = (input: NextBatchApi_Request, context: McpApiContext) =>
    postMcpApi(context, mcpApiRoutes.nextBatch, NextBatchApi_Request_Schema.parse(input), NextBatchApi_Response_Schema);
export const getCurrentReviewSession = (context: McpApiContext) =>
    postMcpApi(
        context,
        mcpApiRoutes.getCurrentReviewSession,
        GetCurrentReviewSessionApi_Request_Schema.parse({}),
        GetCurrentReviewSessionApi_Response_Schema,
    );
export const getPendingSignals = (input: GetPendingSignalsApi_Request, context: McpApiContext) =>
    postMcpApi(
        context,
        mcpApiRoutes.getPendingSignals,
        GetPendingSignalsApi_Request_Schema.parse(input),
        GetPendingSignalsApi_Response_Schema,
    );
export const closeReview = (input: CloseReviewApi_Request, context: McpApiContext) =>
    postMcpApi(
        context,
        mcpApiRoutes.closeReview,
        CloseReviewApi_Request_Schema.parse(input),
        CloseReviewApi_Response_Schema,
    );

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
import type {
    CreateSignalComment_Input,
    GetSignalComments_Input,
    VoteSignalComment_Input,
    DeleteSignalComment_Input,
    ReportSignalComment_Input,
} from '@iron-bro/contracts/mcp';

export const createSignalComment = (input: CreateSignalComment_Input, context: McpApiContext) =>
    postMcpApi(
        context,
        mcpApiRoutes.createSignalComment,
        CreateSignalCommentApi_Request_Schema.parse(input),
        CreateSignalCommentApi_Response_Schema,
    );
export const getSignalComments = (input: GetSignalComments_Input, context: McpApiContext) =>
    postMcpApi(
        context,
        mcpApiRoutes.getSignalComments,
        GetSignalCommentsApi_Request_Schema.parse(input),
        GetSignalCommentsApi_Response_Schema,
    );
export const voteSignalComment = (input: VoteSignalComment_Input, context: McpApiContext) =>
    postMcpApi(
        context,
        mcpApiRoutes.voteSignalComment,
        VoteSignalCommentApi_Request_Schema.parse(input),
        VoteSignalCommentApi_Response_Schema,
    );
export const deleteSignalComment = (input: DeleteSignalComment_Input, context: McpApiContext) =>
    postMcpApi(
        context,
        mcpApiRoutes.deleteSignalComment,
        DeleteSignalCommentApi_Request_Schema.parse(input),
        DeleteSignalCommentApi_Response_Schema,
    );
export const reportSignalComment = (input: ReportSignalComment_Input, context: McpApiContext) =>
    postMcpApi(
        context,
        mcpApiRoutes.reportSignalComment,
        ReportSignalCommentApi_Request_Schema.parse(input),
        ReportSignalCommentApi_Response_Schema,
    );

export const anonymizeReviewSession = (input: AnonymizeReviewSessionApi_Request, context: McpApiContext) =>
    postMcpApi(
        context,
        mcpApiRoutes.anonymizeReviewSession,
        AnonymizeReviewSessionApi_Request_Schema.parse(input),
        AnonymizeReviewSessionApi_Response_Schema,
    );

import { GetNewsApi_Request_Schema, GetNewsApi_Response_Schema } from '@iron-bro/contracts/api';
export const getNews = (context: McpApiContext) =>
    postMcpApi(context, mcpApiRoutes.getNews, GetNewsApi_Request_Schema.parse({}), GetNewsApi_Response_Schema);
