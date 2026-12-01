# Historical Art backend examples (not active code)

The retired Art application used a large route tree and a custom JWT/cookie auth system. The active Iron Bro backend instead exposes public signal reads plus internal MCP business routes, with a different authentication boundary.

Two distinct patterns were not fully represented in the new API and are preserved as **commented, non-executable** source:

- `createNestedResource.ts`: a nested resource write: validate both route ID and payload, verify the parent exists, insert the child, and respond with status 201
- `getResourceVisibility.ts`: conditionally include an ownership predicate for a read route according to an authenticated identity (the old implementation and authentication model are **not** security-reviewed for Iron Bro)

The surviving code under `backend/server/routes/visitor/signals/` already illustrates per-endpoint directories, adjacent route tests, shared route paths, response schemas and 404 handling. The MCP routes illustrate internal service authentication and transactional write operations. No additional duplicates are retained here.

These files are outside all workspaces and exports, and cannot be executed. They are historical examples, not implementation recommendations. Recover any other old Art code through Git history rather than maintaining orphaned production modules.
