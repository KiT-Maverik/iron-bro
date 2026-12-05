import {
    GetThresholdsApi_Request_Schema,
    GetThresholdsApi_Response_Schema,
    SetThresholdsApi_Request_Schema,
    SetThresholdsApi_Response_Schema,
    GetReviewProfilesApi_Request_Schema,
    GetReviewProfilesApi_Response_Schema,
    SaveReviewProfileApi_Request_Schema,
    SaveReviewProfileApi_Response_Schema,
    StartReviewApi_Request_Schema, StartReviewApi_Response_Schema,
    NextBatchApi_Request_Schema, NextBatchApi_Response_Schema,
    GetCurrentReviewSessionApi_Request_Schema, GetCurrentReviewSessionApi_Response_Schema,
    GetPendingSignalsApi_Request_Schema, GetPendingSignalsApi_Response_Schema,
    CloseReviewApi_Request_Schema, CloseReviewApi_Response_Schema,
    GetReviewSignalsApi_Request_Schema,
    GetReviewSignalsApi_Response_Schema,
    GetReviewSessionApi_Request_Schema,
    GetReviewSessionApi_Response_Schema,
    CompleteReviewSessionApi_Request_Schema,
    CompleteReviewSessionApi_Response_Schema,
    GetSampledSignalsApi_Request_Schema,
    GetSampledSignalsApi_Response_Schema,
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
    CreateWebLoginCodeApi_Request_Schema,
    CreateWebLoginCodeApi_Response_Schema,
    GetSetsApi_Request_Schema,
    GetSetsApi_Response_Schema,
    GetSignalsApi_Request_Schema,
    GetSignalsApi_Response_Schema,
    GetSignalsPremiumApi_Request_Schema,
    GetSignalsPremiumApi_Response_Schema,
    ReportApi_Request_Schema,
    ReportApi_Response_Schema,
    AddSignalApi_Request_Schema,
    AddSignalApi_Response_Schema,
    ProposeSignalPublicationApi_Request_Schema,
    ProposeSignalPublicationApi_Response_Schema,
    SubmitFeedbackApi_Request_Schema,
    SubmitFeedbackApi_Response_Schema,
    GetReporterProfileApi_Request_Schema,
    GetReporterProfileApi_Response_Schema,
    CreateReporterProfileApi_Request_Schema,
    CreateReporterProfileApi_Response_Schema,
} from '@iron-bro/contracts/api';
import type {
    GetThresholdsApi_Request,
    SetThresholdsApi_Request,
    GetReviewProfilesApi_Request,
    SaveReviewProfileApi_Request,
    StartReviewApi_Request, NextBatchApi_Request,
    GetCurrentReviewSessionApi_Request, GetPendingSignalsApi_Request, CloseReviewApi_Request,
    GetReviewSignalsApi_Request,
    GetReviewSessionApi_Request,
    CompleteReviewSessionApi_Request,
    GetSampledSignalsApi_Request,
    GetPrivateSetsApi_Request,
    SavePrivateSetApi_Request,
    DeletePrivateSetApi_Request,
    CreateReviewCiTokenApi_Request,
    RevokeReviewCiTokenApi_Request,
    CreateWebLoginCodeApi_Request,
    GetSetsApi_Request,
    GetSignalsApi_Request,
    GetSignalsPremiumApi_Request,
    ReportApi_Request,
    AddSignalApi_Request,
    ProposeSignalPublicationApi_Request,
    SubmitFeedbackApi_Request,
    GetReporterProfileApi_Request,
    CreateReporterProfileApi_Request,
} from '@iron-bro/contracts/api';
import { postMcpApi } from './client';
import type { McpApiContext } from './client';
import { mcpApiRoutes } from './routes';
export { McpApiError } from './client';
export type { McpApiContext } from './client';
export { mcpApiBase, mcpApiRoutes } from './routes';
export const getSets = (context: McpApiContext, input: GetSetsApi_Request = {}) =>
    postMcpApi(context, mcpApiRoutes.getSets, GetSetsApi_Request_Schema.parse(input), GetSetsApi_Response_Schema);
export const getSignals = (input: GetSignalsApi_Request, context: McpApiContext) =>
    postMcpApi(
        context,
        mcpApiRoutes.getSignals,
        GetSignalsApi_Request_Schema.parse(input),
        GetSignalsApi_Response_Schema,
    );
export const getSignalsPremium = (input: GetSignalsPremiumApi_Request, context: McpApiContext) =>
    postMcpApi(
        context,
        mcpApiRoutes.getSignalsPremium,
        GetSignalsPremiumApi_Request_Schema.parse(input),
        GetSignalsPremiumApi_Response_Schema,
    );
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

export const getReporterProfile = (context: McpApiContext) =>
    postMcpApi(
        context,
        mcpApiRoutes.getReporterProfile,
        GetReporterProfileApi_Request_Schema.parse({}),
        GetReporterProfileApi_Response_Schema,
    );
export const createReporterProfile = (input: CreateReporterProfileApi_Request, context: McpApiContext) =>
    postMcpApi(
        context,
        mcpApiRoutes.createReporterProfile,
        CreateReporterProfileApi_Request_Schema.parse(input),
        CreateReporterProfileApi_Response_Schema,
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

export const getReviewSignals = (input: GetReviewSignalsApi_Request, context: McpApiContext) =>
    postMcpApi(
        context,
        mcpApiRoutes.getReviewSignals,
        GetReviewSignalsApi_Request_Schema.parse(input),
        GetReviewSignalsApi_Response_Schema,
    );
export const getReviewSession = (input: GetReviewSessionApi_Request, context: McpApiContext) =>
    postMcpApi(
        context,
        mcpApiRoutes.getReviewSession,
        GetReviewSessionApi_Request_Schema.parse(input),
        GetReviewSessionApi_Response_Schema,
    );
export const completeReviewSession = (input: CompleteReviewSessionApi_Request, context: McpApiContext) =>
    postMcpApi(
        context,
        mcpApiRoutes.completeReviewSession,
        CompleteReviewSessionApi_Request_Schema.parse(input),
        CompleteReviewSessionApi_Response_Schema,
    );

export const getSampledSignals = (input: GetSampledSignalsApi_Request, context: McpApiContext) =>
    postMcpApi(
        context,
        mcpApiRoutes.getSampledSignals,
        GetSampledSignalsApi_Request_Schema.parse(input),
        GetSampledSignalsApi_Response_Schema,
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

export const createWebLoginCode = (input: CreateWebLoginCodeApi_Request, context: McpApiContext) =>
    postMcpApi(
        context,
        mcpApiRoutes.createWebLoginCode,
        CreateWebLoginCodeApi_Request_Schema.parse(input),
        CreateWebLoginCodeApi_Response_Schema,
    );

export const startReview = (input: StartReviewApi_Request, context: McpApiContext) =>
    postMcpApi(context, mcpApiRoutes.startReview, StartReviewApi_Request_Schema.parse(input), StartReviewApi_Response_Schema);
export const nextBatch = (input: NextBatchApi_Request, context: McpApiContext) =>
    postMcpApi(context, mcpApiRoutes.nextBatch, NextBatchApi_Request_Schema.parse(input), NextBatchApi_Response_Schema);
export const getCurrentReviewSession = (context: McpApiContext) =>
    postMcpApi(context, mcpApiRoutes.getCurrentReviewSession, GetCurrentReviewSessionApi_Request_Schema.parse({}), GetCurrentReviewSessionApi_Response_Schema);
export const getPendingSignals = (input: GetPendingSignalsApi_Request, context: McpApiContext) =>
    postMcpApi(context, mcpApiRoutes.getPendingSignals, GetPendingSignalsApi_Request_Schema.parse(input), GetPendingSignalsApi_Response_Schema);
export const closeReview = (input: CloseReviewApi_Request, context: McpApiContext) =>
    postMcpApi(context, mcpApiRoutes.closeReview, CloseReviewApi_Request_Schema.parse(input), CloseReviewApi_Response_Schema);
