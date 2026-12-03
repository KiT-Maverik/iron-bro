import {
    GetReviewProfilesApi_Request_Schema, GetReviewProfilesApi_Response_Schema,
    SaveReviewProfileApi_Request_Schema, SaveReviewProfileApi_Response_Schema,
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
    GetReporterProfileApi_Request_Schema,
    GetReporterProfileApi_Response_Schema,
    CreateReporterProfileApi_Request_Schema,
    CreateReporterProfileApi_Response_Schema,
} from '@iron-bro/contracts/api';
import type {
    GetReviewProfilesApi_Request, SaveReviewProfileApi_Request,
    GetSignalsApi_Request,
    GetSignalsPremiumApi_Request,
    ReportApi_Request,
    AddSignalApi_Request,
    GetReporterProfileApi_Request,
    CreateReporterProfileApi_Request,
} from '@iron-bro/contracts/api';
import { postMcpApi } from './client';
import type { McpApiContext } from './client';
import { mcpApiRoutes } from './routes';
export { McpApiError } from './client';
export type { McpApiContext } from './client';
export { mcpApiBase, mcpApiRoutes } from './routes';
export const getSets = (context: McpApiContext) =>
    postMcpApi(context, mcpApiRoutes.getSets, GetSetsApi_Request_Schema.parse({}), GetSetsApi_Response_Schema);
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
export const addSignal = (input: AddSignalApi_Request, context: McpApiContext) =>
    postMcpApi(context, mcpApiRoutes.addSignal, AddSignalApi_Request_Schema.parse(input), AddSignalApi_Response_Schema);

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

export const getReviewProfiles = (input: GetReviewProfilesApi_Request, context: McpApiContext) =>
    postMcpApi(context, mcpApiRoutes.getReviewProfiles, GetReviewProfilesApi_Request_Schema.parse(input), GetReviewProfilesApi_Response_Schema);
export const saveReviewProfile = (input: SaveReviewProfileApi_Request, context: McpApiContext) =>
    postMcpApi(context, mcpApiRoutes.saveReviewProfile, SaveReviewProfileApi_Request_Schema.parse(input), SaveReviewProfileApi_Response_Schema);
