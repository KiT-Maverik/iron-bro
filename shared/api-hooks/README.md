# `@iron-bro/api-hooks` — Iron Bro TanStack Query adapters

**Live scope:** two public catalog hooks for the UI: `useListSignals` (category + pagination cursor) and `useGetSignal` (by ID). Both delegate HTTP work to `@iron-bro/api`; the API package validates wire data against `@iron-bro/contracts/api`. No backend database logic or MCP credentials belong in React hooks.

## Structure and conventions

```text
shared/api-hooks/
  endpoints/visitor/signals/
    useListSignals.ts
    useGetSignal.ts
    index.ts
  types/query.types.ts       # reusable typed useQuery options/results, canonical keys
  query.client.ts            # QueryClient factory
  index.ts                   # public entrypoint
```

- One hook per API operation; keep it next to the matching resource group.
- Query keys depend on **all** inputs affecting results, including category, page size and cursor for list requests. See `signalQueryKeys` in `types/query.types.ts`.
- Use `enabled` to prevent a detail request without an ID. Preserve caller-supplied TanStack options.
- Return a convenient `signal` or `signals` plus the full query result for loading/error states.
- Construct a **new QueryClient per mounted application tree or SSR request** with `createApiQueryClient()`; do not share a global singleton across SSR user requests.
- Do not implement a client-side bearer-token check as an authorization boundary. Authentication is enforced by the actual backend/protocol.
- Use named public exports and relative `.js` runtime import paths. No obsolete Art-only aliases or wildcard exports are required.

## Legacy architectural reference material

The prior Art hooks contained distinct patterns that are not required by the current read-only catalog but could matter when new Iron Bro UI operations appear. These have been reduced to **one commented file per pattern, under a non-exported `example/` folder beside its original location**:

| Example                                                    | Why preserved                                       |
| ---------------------------------------------------------- | --------------------------------------------------- |
| `endpoints/user/offers/example/useCreateOffer.ts`          | Typed create mutation                               |
| `endpoints/user/offers/example/useUpdateOffer.ts`          | Typed update mutation (ID + payload)                |
| `endpoints/user/offers/example/useDeleteOffer.ts`          | Typed delete mutation                               |
| `endpoints/user/likes/example/useLikeProduct.ts`           | Optimistic cache update, rollback and invalidation  |
| `endpoints/auth/example/personalizedQueryCache.ts`         | Per-identity cache invalidation/removal             |
| `hooks/useSearchController/example/useSearchController.ts` | Validated local-storage persistence of search state |
| `hooks/useAuthAccessToken/example/useAuthAccessToken.ts`   | External-store subscription via React               |

**These are historic examples, not working implementations or security patterns.** Their source is commented because its imports and types belonged to the retired Art platform. None is compiled, imported or exported. All other legacy hooks, duplicate wrappers, sorting/search utilities and obsolete tests can be recovered from Git history if needed.

The older `query.client.ts` was coupled to a deleted `hasAccessToken` function. The current query-client factory intentionally omits that obsolete guard.
