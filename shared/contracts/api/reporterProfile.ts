import type { z } from 'zod';
import {
    ReporterProfile_Public_Schema,
    CreateReporterProfile_Input_Schema,
    UpdateReporterProfile_Input_Schema,
    GetReporterProfile_Output_Schema,
} from '../mcp/reporterProfile';

/** Private authenticated account API, distinct from public signal data. */
export const ReporterProfileApi_Response_Schema = ReporterProfile_Public_Schema;
export const ReporterProfileApi_GetResponse_Schema = GetReporterProfile_Output_Schema;
export const ReporterProfileApi_CreateRequest_Schema = CreateReporterProfile_Input_Schema;
export const ReporterProfileApi_UpdateRequest_Schema = UpdateReporterProfile_Input_Schema;
export type ReporterProfileApi_CreateRequest = z.input<typeof ReporterProfileApi_CreateRequest_Schema>;
export type ReporterProfileApi_UpdateRequest = z.input<typeof ReporterProfileApi_UpdateRequest_Schema>;

export type ReporterProfileApi_Response = z.output<typeof ReporterProfileApi_Response_Schema>;
export type ReporterProfileApi_GetResponse = z.output<typeof ReporterProfileApi_GetResponse_Schema>;
