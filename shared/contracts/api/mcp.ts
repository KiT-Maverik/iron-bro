import type { z } from 'zod';
import {
    GetSets_Input_Schema,
    GetSignalMcp_Input_Schema,
    GetSignalMcp_Output_Schema,
    GetSets_Output_Schema,
    Report_Input_Schema,
    Report_Output_Schema,
    AddSignal_Input_Schema,
    AddSignal_Output_Schema,
    ProposeSignalPublication_Input_Schema,
    ProposeSignalPublication_Output_Schema,
    SubmitFeedback_Input_Schema,
    SubmitFeedback_Output_Schema,
    GetThresholds_Input_Schema,
    GetThresholds_Output_Schema,
    SetThresholds_Input_Schema,
    SetThresholds_Output_Schema,
    GetReviewProfiles_Input_Schema,
    GetReviewProfiles_Output_Schema,
    SaveReviewProfile_Input_Schema,
    SaveReviewProfile_Output_Schema,
    StartReview_Input_Schema,
    StartReview_Output_Schema,
    NextBatch_Input_Schema,
    NextBatch_Output_Schema,
    GetCurrentReviewSession_Input_Schema,
    GetCurrentReviewSession_Output_Schema,
    GetPendingSignals_Input_Schema,
    GetPendingSignals_Output_Schema,
    CloseReview_Input_Schema,
    CloseReview_Output_Schema,
    AnonymizeReviewSession_Input_Schema,
    AnonymizeReviewSession_Output_Schema,
    GetReviewSession_Input_Schema,
    GetReviewSession_Output_Schema,
    GetReviewSessionResults_Input_Schema,
    GetReviewSessionResults_Output_Schema,
    GetPrivateSets_Input_Schema,
    GetPrivateSets_Output_Schema,
    SavePrivateSet_Input_Schema,
    SavePrivateSet_Output_Schema,
    DeletePrivateSet_Input_Schema,
    DeletePrivateSet_Output_Schema,
    CreateReviewCiToken_Input_Schema,
    CreateReviewCiToken_Output_Schema,
    RevokeReviewCiToken_Input_Schema,
    RevokeReviewCiToken_Output_Schema,
} from '../mcp';

/** HTTP wire contracts reuse exactly the existing MCP tool schemas. */
export const GetSignalApi_Request_Schema = GetSignalMcp_Input_Schema;
export const GetSignalApi_Response_Schema = GetSignalMcp_Output_Schema;
export type GetSignalApi_Request = z.input<typeof GetSignalApi_Request_Schema>;
export type GetSignalApi_Response = z.output<typeof GetSignalApi_Response_Schema>;

export const GetSetsApi_Request_Schema = GetSets_Input_Schema;
export const GetSetsApi_Response_Schema = GetSets_Output_Schema;
export const ReportApi_Request_Schema = Report_Input_Schema;
export const ReportApi_Response_Schema = Report_Output_Schema;
export const SubmitFeedbackApi_Request_Schema = SubmitFeedback_Input_Schema;
export const SubmitFeedbackApi_Response_Schema = SubmitFeedback_Output_Schema;
export const AddSignalApi_Request_Schema = AddSignal_Input_Schema;
export const AddSignalApi_Response_Schema = AddSignal_Output_Schema;
export const ProposeSignalPublicationApi_Request_Schema = ProposeSignalPublication_Input_Schema;
export const ProposeSignalPublicationApi_Response_Schema = ProposeSignalPublication_Output_Schema;
export type GetSetsApi_Request = z.input<typeof GetSetsApi_Request_Schema>;
export type GetSetsApi_Response = z.output<typeof GetSetsApi_Response_Schema>;
export type ReportApi_Request = z.input<typeof ReportApi_Request_Schema>;
export type ReportApi_Response = z.output<typeof ReportApi_Response_Schema>;
export type SubmitFeedbackApi_Request = z.input<typeof SubmitFeedbackApi_Request_Schema>;
export type SubmitFeedbackApi_Response = z.output<typeof SubmitFeedbackApi_Response_Schema>;
export type AddSignalApi_Request = z.input<typeof AddSignalApi_Request_Schema>;
export type AddSignalApi_Response = z.output<typeof AddSignalApi_Response_Schema>;
export type ProposeSignalPublicationApi_Request = z.input<typeof ProposeSignalPublicationApi_Request_Schema>;
export type ProposeSignalPublicationApi_Response = z.output<typeof ProposeSignalPublicationApi_Response_Schema>;

export const GetThresholdsApi_Request_Schema = GetThresholds_Input_Schema;
export const GetThresholdsApi_Response_Schema = GetThresholds_Output_Schema;
export const SetThresholdsApi_Request_Schema = SetThresholds_Input_Schema;
export const SetThresholdsApi_Response_Schema = SetThresholds_Output_Schema;
export type GetThresholdsApi_Request = z.input<typeof GetThresholdsApi_Request_Schema>;
export type SetThresholdsApi_Request = z.input<typeof SetThresholdsApi_Request_Schema>;

export const GetReviewProfilesApi_Request_Schema = GetReviewProfiles_Input_Schema;
export const GetReviewProfilesApi_Response_Schema = GetReviewProfiles_Output_Schema;
export const SaveReviewProfileApi_Request_Schema = SaveReviewProfile_Input_Schema;
export const SaveReviewProfileApi_Response_Schema = SaveReviewProfile_Output_Schema;
export type GetReviewProfilesApi_Request = z.input<typeof GetReviewProfilesApi_Request_Schema>;
export type SaveReviewProfileApi_Request = z.input<typeof SaveReviewProfileApi_Request_Schema>;

export const GetReviewSessionResultsApi_Request_Schema = GetReviewSessionResults_Input_Schema;
export const GetReviewSessionResultsApi_Response_Schema = GetReviewSessionResults_Output_Schema;
export const GetReviewSessionApi_Request_Schema = GetReviewSession_Input_Schema;
export const GetReviewSessionApi_Response_Schema = GetReviewSession_Output_Schema;
export type GetReviewSessionResultsApi_Request = z.input<typeof GetReviewSessionResultsApi_Request_Schema>;
export type GetReviewSessionApi_Request = z.input<typeof GetReviewSessionApi_Request_Schema>;

export const GetPrivateSetsApi_Request_Schema = GetPrivateSets_Input_Schema;
export const GetPrivateSetsApi_Response_Schema = GetPrivateSets_Output_Schema;
export const SavePrivateSetApi_Request_Schema = SavePrivateSet_Input_Schema;
export const SavePrivateSetApi_Response_Schema = SavePrivateSet_Output_Schema;
export const DeletePrivateSetApi_Request_Schema = DeletePrivateSet_Input_Schema;
export const DeletePrivateSetApi_Response_Schema = DeletePrivateSet_Output_Schema;
export type GetPrivateSetsApi_Request = z.input<typeof GetPrivateSetsApi_Request_Schema>;
export type SavePrivateSetApi_Request = z.input<typeof SavePrivateSetApi_Request_Schema>;
export type DeletePrivateSetApi_Request = z.input<typeof DeletePrivateSetApi_Request_Schema>;

export const CreateReviewCiTokenApi_Request_Schema = CreateReviewCiToken_Input_Schema;
export const CreateReviewCiTokenApi_Response_Schema = CreateReviewCiToken_Output_Schema;
export const RevokeReviewCiTokenApi_Request_Schema = RevokeReviewCiToken_Input_Schema;
export const RevokeReviewCiTokenApi_Response_Schema = RevokeReviewCiToken_Output_Schema;
export type CreateReviewCiTokenApi_Request = z.input<typeof CreateReviewCiTokenApi_Request_Schema>;
export type RevokeReviewCiTokenApi_Request = z.input<typeof RevokeReviewCiTokenApi_Request_Schema>;

export const StartReviewApi_Request_Schema = StartReview_Input_Schema;
export const StartReviewApi_Response_Schema = StartReview_Output_Schema;
export const NextBatchApi_Request_Schema = NextBatch_Input_Schema;
export const NextBatchApi_Response_Schema = NextBatch_Output_Schema;
export const GetCurrentReviewSessionApi_Request_Schema = GetCurrentReviewSession_Input_Schema;
export const GetCurrentReviewSessionApi_Response_Schema = GetCurrentReviewSession_Output_Schema;
export const GetPendingSignalsApi_Request_Schema = GetPendingSignals_Input_Schema;
export const GetPendingSignalsApi_Response_Schema = GetPendingSignals_Output_Schema;
export const AnonymizeReviewSessionApi_Request_Schema = AnonymizeReviewSession_Input_Schema;
export const AnonymizeReviewSessionApi_Response_Schema = AnonymizeReviewSession_Output_Schema;
export type AnonymizeReviewSessionApi_Request = z.input<typeof AnonymizeReviewSessionApi_Request_Schema>;
export const CloseReviewApi_Request_Schema = CloseReview_Input_Schema;
export const CloseReviewApi_Response_Schema = CloseReview_Output_Schema;
export type StartReviewApi_Request = z.input<typeof StartReviewApi_Request_Schema>;
export type NextBatchApi_Request = z.input<typeof NextBatchApi_Request_Schema>;
export type GetCurrentReviewSessionApi_Request = z.input<typeof GetCurrentReviewSessionApi_Request_Schema>;
export type GetPendingSignalsApi_Request = z.input<typeof GetPendingSignalsApi_Request_Schema>;
export type CloseReviewApi_Request = z.input<typeof CloseReviewApi_Request_Schema>;

export {
    CreateSignalComment_Input_Schema as CreateSignalCommentApi_Request_Schema,
    CreateSignalComment_Output_Schema as CreateSignalCommentApi_Response_Schema,
    GetSignalComments_Input_Schema as GetSignalCommentsApi_Request_Schema,
    GetSignalComments_Output_Schema as GetSignalCommentsApi_Response_Schema,
    VoteSignalComment_Input_Schema as VoteSignalCommentApi_Request_Schema,
    VoteSignalComment_Output_Schema as VoteSignalCommentApi_Response_Schema,
    DeleteSignalComment_Input_Schema as DeleteSignalCommentApi_Request_Schema,
    DeleteSignalComment_Output_Schema as DeleteSignalCommentApi_Response_Schema,
    ReportSignalComment_Input_Schema as ReportSignalCommentApi_Request_Schema,
    ReportSignalComment_Output_Schema as ReportSignalCommentApi_Response_Schema,
} from '../mcp/signalDiscussions';

export { GetNews_Input_Schema as GetNewsApi_Request_Schema, GetNews_Output_Schema as GetNewsApi_Response_Schema } from '../mcp/news';
