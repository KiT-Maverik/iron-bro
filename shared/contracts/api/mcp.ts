import type { z } from 'zod';
import {
    GetSets_Input_Schema,
    GetSets_Output_Schema,
    GetSignals_Input_Schema,
    GetSignals_Output_Schema,
    GetSignalsPremium_Input_Schema,
    GetSignalsPremium_Output_Schema,
    Report_Input_Schema,
    Report_Output_Schema,
    AddSignal_Input_Schema,
    AddSignal_Output_Schema,
    GetReporterProfile_Input_Schema,
    GetReporterProfile_Output_Schema,
    CreateReporterProfile_Input_Schema,
    CreateReporterProfile_Output_Schema,
    GetReviewProfiles_Input_Schema, GetReviewProfiles_Output_Schema,
    SaveReviewProfile_Input_Schema, SaveReviewProfile_Output_Schema,
} from '../mcp';
/** HTTP wire contracts reuse exactly the existing MCP tool schemas. */
export const GetSetsApi_Request_Schema = GetSets_Input_Schema;
export const GetSetsApi_Response_Schema = GetSets_Output_Schema;
export const GetSignalsApi_Request_Schema = GetSignals_Input_Schema;
export const GetSignalsApi_Response_Schema = GetSignals_Output_Schema;
export const GetSignalsPremiumApi_Request_Schema = GetSignalsPremium_Input_Schema;
export const GetSignalsPremiumApi_Response_Schema = GetSignalsPremium_Output_Schema;
export const ReportApi_Request_Schema = Report_Input_Schema;
export const ReportApi_Response_Schema = Report_Output_Schema;
export const AddSignalApi_Request_Schema = AddSignal_Input_Schema;
export const AddSignalApi_Response_Schema = AddSignal_Output_Schema;
export type GetSetsApi_Request = z.input<typeof GetSetsApi_Request_Schema>;
export type GetSetsApi_Response = z.output<typeof GetSetsApi_Response_Schema>;
export type GetSignalsApi_Request = z.input<typeof GetSignalsApi_Request_Schema>;
export type GetSignalsApi_Response = z.output<typeof GetSignalsApi_Response_Schema>;
export type GetSignalsPremiumApi_Request = z.input<typeof GetSignalsPremiumApi_Request_Schema>;
export type GetSignalsPremiumApi_Response = z.output<typeof GetSignalsPremiumApi_Response_Schema>;
export type ReportApi_Request = z.input<typeof ReportApi_Request_Schema>;
export type ReportApi_Response = z.output<typeof ReportApi_Response_Schema>;
export type AddSignalApi_Request = z.input<typeof AddSignalApi_Request_Schema>;
export type AddSignalApi_Response = z.output<typeof AddSignalApi_Response_Schema>;

export const GetReporterProfileApi_Request_Schema = GetReporterProfile_Input_Schema;
export const GetReporterProfileApi_Response_Schema = GetReporterProfile_Output_Schema;
export const CreateReporterProfileApi_Request_Schema = CreateReporterProfile_Input_Schema;
export const CreateReporterProfileApi_Response_Schema = CreateReporterProfile_Output_Schema;
export type GetReporterProfileApi_Request = z.input<typeof GetReporterProfileApi_Request_Schema>;
export type CreateReporterProfileApi_Request = z.input<typeof CreateReporterProfileApi_Request_Schema>;

export const GetReviewProfilesApi_Request_Schema = GetReviewProfiles_Input_Schema;
export const GetReviewProfilesApi_Response_Schema = GetReviewProfiles_Output_Schema;
export const SaveReviewProfileApi_Request_Schema = SaveReviewProfile_Input_Schema;
export const SaveReviewProfileApi_Response_Schema = SaveReviewProfile_Output_Schema;
export type GetReviewProfilesApi_Request = z.input<typeof GetReviewProfilesApi_Request_Schema>;
export type SaveReviewProfileApi_Request = z.input<typeof SaveReviewProfileApi_Request_Schema>;
