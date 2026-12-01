import { Signal_Insert_Schema } from './generated/signal.schema.js';
import { SignalProposal_Insert_Schema } from './generated/signalProposal.schema.js';
import { SignalAttribution_Schema } from './signalAttribution.schema.js';

/**
 * Use these strict authoring/creation contracts at signal submission and
 * publication boundaries, NOT the raw generated DB insert schemas.
 *
 * Both attribution decisions are required in the input (either data or null).
 * The PostgreSQL nullable JSONB columns cannot tell an omitted SQL column
 * apart from an explicitly submitted SQL NULL; this must be enforced by Zod
 * before writing to the database.
 */
export const SignalAuthoring_Schema = Signal_Insert_Schema.safeExtend(
    SignalAttribution_Schema.shape,
);

export const SignalProposalAuthoring_Schema = SignalProposal_Insert_Schema.safeExtend(
    SignalAttribution_Schema.shape,
);
