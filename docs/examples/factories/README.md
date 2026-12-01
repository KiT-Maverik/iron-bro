# Historical typed fixture-factory example

The former `shared/factories` package belonged to the retired Art and print-on-apparel platform. Its entity-specific factories had no use in active Iron Bro MCP or public UI signal APIs, and many depended on Art contracts removed in the previous cleanup.

**One representative historical implementation** is retained in `userFactory.ts`, commented out so it cannot accidentally compile/import against deleted contracts. It illustrates the original `make(overrides?)`, `makeCreateRequest(overrides?)`, and `makeUpdateRequest(request)` methods. The other entity factories were nearly identical wrappers over Art-specific payloads; all remain recoverable from Git history.

For Iron Bro, do not implement or publish a general factories package before actual tests need it. Define small, deterministic fixtures alongside those tests, infer their types from current `@iron-bro/contracts` schemas, and avoid testing UUID-library behavior or duplicating fields with redundant assertions.

The old `nextSequence`, `makeId` and `makeAuditFields` helpers are deliberately not carried into runtime: Iron Bro persistence uses database defaults and has a different identity/audit model.
