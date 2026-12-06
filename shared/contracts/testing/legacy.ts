/** @internal Test-only compatibility bridge for pre-v2 issuance regression.
 * This deliberately is NOT re-exported by @iron-bro/contracts, /mcp or /api.
 * Production code MUST NOT import this module. The no-legacy CI guard enforces it.
 * Delete once historical assertions have been ported to review-first operations.
 */
export {
    GetSignals_Input_Schema,
    GetSignals_Output_Schema,
} from '../mcp/getSignals';
export type { GetSignals_Input, GetSignals_Output } from '../mcp/getSignals';
export {
    GetSignalsPremium_Input_Schema,
    GetSignalsPremium_Output_Schema,
} from '../mcp/getSignalsPremium';
export type { GetSignalsPremium_Input, GetSignalsPremium_Output } from '../mcp/getSignalsPremium';
export {
    GetReviewSignals_Input_Schema,
    GetReviewSignals_Output_Schema,
    CompleteReviewSession_Input_Schema,
    CompleteReviewSession_Output_Schema,
} from '../mcp/reviewSessions';
export type {
    GetReviewSignals_Input,
    GetReviewSignals_Output,
    CompleteReviewSession_Input,
    CompleteReviewSession_Output,
} from '../mcp/reviewSessions';
export {
    GetSampledSignals_Input_Schema,
    GetSampledSignals_Output_Schema,
} from '../mcp/getSampledSignals';
export type { GetSampledSignals_Input, GetSampledSignals_Output } from '../mcp/getSampledSignals';
export {
    GetSignalsApi_Request_Schema,
    GetSignalsApi_Response_Schema,
    GetSignalsPremiumApi_Request_Schema,
    GetSignalsPremiumApi_Response_Schema,
    GetReviewSignalsApi_Request_Schema,
    GetReviewSignalsApi_Response_Schema,
    CompleteReviewSessionApi_Request_Schema,
    CompleteReviewSessionApi_Response_Schema,
    GetSampledSignalsApi_Request_Schema,
    GetSampledSignalsApi_Response_Schema,
} from '../api/mcp';
export type {
    GetSignalsApi_Request,
    GetSignalsApi_Response,
    GetSignalsPremiumApi_Request,
    GetSignalsPremiumApi_Response,
    GetReviewSignalsApi_Request,
    CompleteReviewSessionApi_Request,
    GetSampledSignalsApi_Request,
} from '../api/mcp';
