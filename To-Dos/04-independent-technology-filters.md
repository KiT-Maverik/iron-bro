# Independent category and technology facets

**Status:** Agreed product principle; implementation open
**Scope:** Future Iron Bro site; documented idea, not an implementation request.

## Purpose

General architecture signals apply across stacks, whereas a React hooks issue or a TypeScript schema/type issue should only be presented where relevant. Putting a record in a directory is insufficient filtering.

## Intended behavior

- Keep category independent from language, framework, runtime, ecosystem, tooling and agent environment.
- Support selection by facets such as Typescript + Zod-like runtime schemas versus generic language-agnostic Sources of Truth.
- A missing facet means applicability was not asserted; it does not mean universal applicability or non-applicability.
- Allow broad and technology-specific records to coexist, and prevent an Angular-only suggestion from appearing as React-specific advice.
- Apply the same selection logic to human pages, agent API results and generated prompts.

## Acceptance criteria if authorized

- AR-015 can be reviewed across environments without a TypeScript requirement; TY-004 is presented as a TypeScript/runtime-schema specialization.
- React-specific FE-005 is not blindly offered as applicable to Angular.
- Selection displays why a signal was included when the underlying metadata is explicit.

## Open decisions and cautions

- The exact taxonomy values, whether Zod is a framework or library facet, and how inferred applicability is represented are unresolved.
- No claim that every one of the 177 candidates has complete stack metadata.

## Related ideas

- [08-read-only-signal-api.md](./08-read-only-signal-api.md)
- [21-overlap-and-duplicate-findings.md](./21-overlap-and-duplicate-findings.md)
