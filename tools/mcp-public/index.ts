// Canonical contracts stay in shared/contracts; this is a PUBLIC bundled facade.
// Never re-export @iron-bro/api/mcp: it requires a server-only service token.
export * from '@iron-bro/contracts/mcp';
export { PublicApiError, listSignalSets, getSignalSet } from '@iron-bro/api/visitor';
