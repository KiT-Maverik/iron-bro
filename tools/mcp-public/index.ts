// Canonical contracts stay in shared/contracts; this is a PUBLIC bundled facade.
// Never re-export @iron-bro/api/mcp: it requires a server-only service token.
export * from '@iron-bro/contracts/mcp';
export { PublicApiError, listSignalSets, getSignalSet } from '@iron-bro/api/visitor';

// Export the public catalog schemas declared by the standalone generated types.
export {
    ListSignalSets_Input_Schema,
    ListSignalSets_Output_Schema,
    GetSignalSet_Input_Schema,
    GetSignalSet_Output_Schema,
} from '@iron-bro/contracts/api';
