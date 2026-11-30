# @art/db

Database schema layer for the Art application using Drizzle ORM and PostgreSQL.

## Overview

`@art/db` is a standalone shared package that contains:

- **Table Definitions**: Drizzle ORM PostgreSQL table schemas for all persistent entities
- **Constraints**: Reusable validation constraints extracted from domain entities
- **Generated Schemas**: Pure Zod schemas generated from table definitions for safe runtime consumption
- **Database Client**: Reusable Postgres pool + Drizzle client factory for backend services

## Architecture

The package is designed with clear architectural boundaries:

```
@art/db
  ├── tables/          → Drizzle ORM table definitions (server-only)
  ├── constraints/     → Validation constraints (safe for frontend)
  └── generated/
      └── schemas/     → Pure Zod schemas (safe for frontend)
```

## Package Exports

The package exposes explicit export paths to maintain architectural boundaries:

### `@art/db/schemas`

Pure Zod schemas safe for frontend consumption. These schemas:

- Contain only Zod dependencies
- Are auto-generated from table definitions
- Do not import Drizzle ORM or database drivers
- Include both base entity schemas and enum types

Example:

```typescript
import { userSchema, artSchema } from '@art/db/schemas';
import type { User, Art } from '@art/db/schemas';

// Safe to use in frontend code
const validatedUser = userSchema.parse(data);
```

### `@art/db/constraints`

Reusable validation constraints extracted from domain entities:

```typescript
import { userConstraints, artConstraints } from '@art/db/constraints';

// Constraint objects with minLength, maxLength, values, etc.
console.log(userConstraints.displayName.maxLength); // 100
```

### `@art/db/tables`

Drizzle ORM table definitions for backend use only:

```typescript
// Backend code only
import { users, arts, products } from '@art/db/tables';

// Use with Drizzle queries
const result = await db.select().from(users);
```

### `@art/db/client`

Reusable backend-only client factory for creating a typed Drizzle connection:

```typescript
import { createDatabaseClient } from '@art/db/client';

const postgres = createDatabaseClient({
    connectionString: process.env.DATABASE_URL!,
});

await postgres.checkConnection();
```

## Entities & Tables

The following entities have corresponding database tables:

| Entity               | Table                     | Status    |
| -------------------- | ------------------------- | --------- |
| User                 | `users`                   | ✓ Created |
| Art                  | `arts`                    | ✓ Created |
| Artist               | `artists`                 | ✓ Created |
| Publisher            | `publishers`              | ✓ Created |
| Product              | `products`                | ✓ Created |
| Offer                | `offers`                  | ✓ Created |
| ArtLike              | `art_likes`               | ✓ Created |
| ProductLike          | `product_likes`           | ✓ Created |
| UserCredentialRecord | `user_credential_records` | ✓ Created |
| AuthSession          | `auth_sessions`           | ✓ Created |
| Proposition          | `propositions`            | ✓ Created |
| PropositionNote      | `proposition_notes`       | ✓ Created |

### Explicitly Ignored Entities

The following entities were intentionally not given database tables:

- **Contract**: Immutable snapshot of finalized offers (no persistent table)
- **PropositionTerms**: Role-specific terms for propositions (no persistent table)

These are business-logic entities that will be managed separately and are not part of the core persistent data model.

## Constraints

The following constraint objects are available:

### `userConstraints`

- `displayName`: { minLength: 1, maxLength: 100 }
- `bio`: { minLength: 1, maxLength: 1000 }
- `email`: { minLength: 3, maxLength: 320 }
- `password`: { minLength: 8, maxLength: 128, patterns: {...} }

### `artConstraints`

- `title`: { minLength: 10, maxLength: 75 }
- `description`: { minLength: 10, maxLength: 1000 }
- `style`: { minItems: 1, maxItems: 5 }
- `tags`: { minItems: 1, maxItems: 10 }

### `productConstraints`

- `title`: { minLength: 1 }
- `description`: { minLength: 1 }
- `productType`: { values: ['T-shirt', 'hoodie', 'mug', 'wall art'] }

### `offerConstraints`

- `title`: { minLength: 1, maxLength: 100 }
- `description`: { minLength: 1, maxLength: 1000 }
- `type`: { values: ['PERMANENT', 'TERMINATABLE', 'TEMPORARY'] }
- `executorScopeType`: { values: ['FFA', 'TRUSTED_PARTIES', 'EXECUTOR_UUID'] }
- `approvalPolicy`: { values: ['AUTO_APPROVE', 'MANUAL_APPROVE', 'AUTO_APPROVE_FROM_TRUSTED_PARTIES'] }
- `freezeTime`: { values: ['WEEK', 'TWO_WEEKS', 'MONTH', 'THREE_MONTHS', 'SIX_MONTHS', 'YEAR', 'CUSTOM_DATE'] }

## Relationships

The following relationships are defined via foreign keys:

| From                 | To              | Constraint  | Delete Behavior |
| -------------------- | --------------- | ----------- | --------------- |
| Art                  | User (authorId) | FK          | restrict        |
| Art                  | User (ownerId)  | FK          | restrict        |
| Artist               | User            | FK (unique) | cascade         |
| Publisher            | User            | FK (unique) | cascade         |
| Product              | Art             | FK          | cascade         |
| Offer                | Art             | FK          | cascade         |
| ArtLike              | User            | FK          | cascade         |
| ArtLike              | Art             | FK          | cascade         |
| ProductLike          | User            | FK          | cascade         |
| ProductLike          | Product         | FK          | cascade         |
| UserCredentialRecord | User            | FK (PK)     | cascade         |

### Relationship Notes

- **Art → User**: Uses `restrict` because arts reference their author and owner but may need to be retained if users are deleted (business rule)
- **Artist/Publisher → User**: Uses `cascade` because these are user profiles that should not exist without their user
- **Product → Art**: Uses `cascade` because products belong to art and are meaningless without it
- **Offer → Art**: Uses `cascade` because offers are created for specific art
- **Likes → User/Art/Product**: Use `cascade` to clean up orphaned likes when entities are deleted
- **UserCredentialRecord → User**: Uses `cascade` as it's a per-user credential store

## Generated Schemas

The `scripts/generate-schemas.ts` script generates pure Zod schemas in `src/generated/schemas/`:

```bash
npm run codegen
```

Generated files include:

- `base.schema.ts` - Core types (ID, DateTime, Logger)
- `user.schema.ts` - User entity schema
- `art.schema.ts` - Art entity schema
- `artist.schema.ts` - Artist entity schema
- `publisher.schema.ts` - Publisher entity schema
- `product.schema.ts` - Product entity schema (with ProductType enum)
- `offer.schema.ts` - Offer entity schema (with enum types)
- `artLike.schema.ts` - ArtLike entity schema
- `productLike.schema.ts` - ProductLike entity schema
- `userCredentialRecord.schema.ts` - UserCredentialRecord entity schema
- `index.safe.ts` - Re-exports all schemas

All generated files are marked with `AUTO-GENERATED FILE` headers and should not be manually edited.

## ID System

All entities use UUID identifiers:

```typescript
// ID type
export const idSchema = z.string().uuid();
export type Id = z.infer<typeof idSchema>;
```

This aligns with the existing `@art/contracts` ID system and ensures consistent type safety across the application.

## Configuration

### Environment Variables

Create a `.env` file with:

```env
DATABASE_URL=postgresql://user:password@localhost:5432/art_development
```

See `.env.example` for a template.

### Local Docker Postgres

From the monorepo root you can run:

```bash
npm run db:start
npm run db:stop
```

This uses the root `docker-compose.yml` and a named Docker volume (`art-postgres-data`) so your local database files survive container restarts and shutdowns.

### Drizzle Configuration

The `drizzle.config.ts` file configures Drizzle Kit to generate migrations:

```bash
npm run db:generate
```

Migrations are stored in `drizzle/migrations/` and should be version-controlled.

## Build Scripts

```bash
# Generate schemas from table definitions
npm run codegen

# Type check the package
npm run code:check-types

# Build the package (runs codegen, then TypeScript compilation)
npm run build

# Generate Drizzle migrations
npm run db:generate

# Push the current schema to a running database
npm run db:push
```

## Dependencies

### Runtime

- `drizzle-orm@^0.45.2` - ORM layer
- `pg@^8.11.3` - PostgreSQL driver
- `zod@^4.5.4` - Schema validation

### Development

- `drizzle-kit@^0.21.4` - Migration generation tool
- `typescript@^5.4.5` - TypeScript compiler
- `tsx@^4.7.0` - TypeScript executor for scripts
- `tsc-alias@^1.8.10` - Path alias resolution
- `@types/node@^24.3.1` - Node.js types
- `@types/pg@^8.11.5` - PostgreSQL types

## Design Decisions

### 1. Separate Packages for Concerns

The package cleanly separates:

- **Tables** (backend-only) from **Schemas** (frontend-safe)
- This allows frontend code to depend on schemas and constraints without pulling in Drizzle

### 2. Generated Schemas

Zod schemas are generated from Drizzle definitions to:

- Eliminate duplication between DB definition and validation schema
- Ensure schemas always match table structure
- Allow reliable refactoring

### 3. Constraint Extraction

Validation constraints are extracted into a shared object:

- Enables reuse in both DB (column length limits) and validation
- Documents intent (why a limit exists)
- Makes it easy to sync constraints with business requirements

### 4. Foreign Key Strategy

- **Cascade** is used for dependent relationships (profiles, likes)
- **Restrict** is used for data references (no orphaning)
- This prevents silent data loss while maintaining referential integrity

### 5. JSON Arrays in Text Columns

- Art `style` and `tags` are stored as JSON text
- PostgreSQL can still index/query JSON if needed later
- Keeps schema focused on core types

## Frontend Safety Boundary

By design:

```typescript
// ✓ Frontend can safely import these
import { userSchema } from '@art/db/schemas';
import { userConstraints } from '@art/db/constraints';

// ✗ Frontend cannot import tables (would pull in drizzle-orm)
import { users } from '@art/db/tables'; // Error in frontend bundler
```

The package structure ensures the dependency graph is safe for frontend consumption.

## No Dependencies on @art/contracts

This package is intentionally self-contained and does NOT depend on `@art/contracts` at runtime. This ensures:

- No circular dependencies
- Clean dependency direction: `@art/db` → (future) `@art/contracts`
- The DB layer can evolve independently

The existing contracts schemas were used only as **reference** during package creation, not as imports.

## Future Work

This package provides the foundation for:

1. **Migration of persistence**: Integrate with the existing backend to replace JSON/file-based persistence
2. **Contract refactoring**: Update `@art/contracts` to consume generated schemas from `@art/db`
3. **API layer update**: Ensure API endpoints use DB schemas for validation
4. **Frontend integration**: Use generated schemas for frontend validation

## Status

✅ Package structure created
✅ Table definitions implemented
✅ Constraints extracted
✅ Schema generation working
✅ All packages type-check
✅ Build succeeds independently
✅ Architectural boundaries enforced
