// TODO(db-migration): This folder contains only legacy contract-only schema leftovers.
// Do not expand it, do not add new entities here, and do not use it for new schema work.
// If a new entity/schema is needed, define it in @art/db and import it from there.
// Remove this folder entirely once the remaining legacy schemas are fully migrated.
export * from './contract.schemas';
export * from './proposition.schemas';
export * from './propositionNote.schemas';
export * from './propositionTerms.schemas';
