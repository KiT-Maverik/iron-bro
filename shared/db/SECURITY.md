# @iron-bro/db Resource Boundaries

The `@iron-bro/db` package contains two categories of resources:

- **safe**
- **restricted**

These categories define where a resource is allowed to be consumed.

## Safe Resources

Safe resources may be used anywhere, including:

- frontend applications;
- backend applications;
- shared packages;
- packages that are dependencies of frontend applications.

Safe resources must not expose or depend on database internals that are not intended to become part of the frontend dependency graph.

Public safe resources are exposed through:

```ts
@iron-bro/db/safe
@iron-bro/db/safe/types
```

## Restricted Resources

Restricted resources are backend-only.

They must not be imported by:

- frontend applications;
- packages used by frontend applications;
- any other code that is expected to be browser-safe.

Restricted resources may include database tables, database-specific metadata, internal constraints, query infrastructure, or any other implementation details that must remain outside the frontend dependency graph.

Restricted resources are exposed through:

```ts
@iron-bro/db/restricted
@iron-bro/db/restricted/types
```

Backend code may consume both safe and restricted resources.

## Index File Convention

This package does not use generic `index.ts` entry files.

Every index file must explicitly declare the category of resources it exports through its filename.

Allowed index filenames are:

```text
index.safe.ts
index.restricted.ts
```

A directory may contain:

- only a safe index;
- only a restricted index;
- both safe and restricted indexes;
- no index at all.

The presence of an index depends entirely on which resource categories exist in that directory.

A generic file such as:

```text
index.ts
```

must not be created.

The resource category must always be explicit in the filename.

## Export Rules

`index.safe.ts` may export only safe runtime resources.

`index.restricted.ts` may export restricted runtime resources.

## Core Invariant

The dependency boundary is:

```text
Frontend / frontend dependencies
            ↓
         SAFE ONLY

Backend
   ↓
SAFE + RESTRICTED
```

When introducing a new resource, its category must be decided before it is exported.

If a resource is not explicitly safe for frontend consumption, it must be treated as restricted.
