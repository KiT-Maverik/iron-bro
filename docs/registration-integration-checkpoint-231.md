# Registration integration checkpoint #231 — historical coordination record (2026-12-09)

Scope: the **already merged** #245 Core, #246 MCP, #248 Meatbag auth, #250 navigation, #251 login-modal/SSR baseline. This is the authoritative **pre-#247/#249 handoff**; the existing descriptions of unmerged work in other documents are historical, not implemented interfaces. The parent branch HEAD is the sole baseline. Neither remaining child depends on the other unmerged branch.

This document specifies **proposed Web/Account routes**, not claims that they exist today. #231 owns shared wiring/regression; #247 and #249 own their independently implementable endpoints/UI. Neither the privacy integration #233 nor production rollout is part of this checkpoint.

## Existing contracts that must be reused

| Status | Method/endpoint or service | Input / output | Boundary |
| --- | --- | --- | --- |
| implemented | MCP `POST /api/mcp/register` | six registration-only JSON-RPC tools; no API key or owner session | Registration defaults OFF; backend private routes require internal service key and both registration/edge acknowledgement flags; real edge/WAF still required for deployment |
| implemented | Private Express `POST /api/mcp/auth/registration/{create,status,email/send,email/verify,x/post,x/verify}` | strict JSON; create returns `registrationId,accessToken,activationUrl,expiresAt,step`; OTP verify returns `verified,proof`; X verify returns `verified` | `authenticateMcpService`; no activation endpoint in MCP |
| implemented | Core `createRegistration`, `getRegistrationStatus`, `sendRegistrationEmailOtp`, `verifyRegistrationEmailOtp`, `startRegistrationX`, `verifyRegistrationX` | `{registrationId,accessToken}`; after email proof also `ibproof_`; post verification requires *numeric* post ID | fixed 1h lifetime; capability hash + proof; uniform 404; replay receipts and quotas |
| implemented | Core `activateRegistrationForWeb` and `acknowledgeRegistrationActivation` | `{registrationId,accessToken,proof}`; activation returns `{activated,ironbroId,meatbagId,apiKey}` | server-side **service methods**, not HTTP endpoints; sealed key recovery for 15 minutes until acknowledgement |
| implemented in #231 | `issueVerifiedMeatbagSessionAfterActivation(activationProof)` | `{registrationId,accessToken,proof}` → human `{token,scope,expiresAt}`; the backend resolves the verified owner from the **completed activation** | **never** an arbitrary client-supplied `meatbagId`; rejects incomplete/acknowledged/expired recovery and wrong proof. Next may receive token only via protected private Web adapter |
| implemented | Express `POST /api/web/owner/login/email/start`, `/complete`, `/login/password`; `GET /api/web/owner/me`; `POST /api/web/owner/stepup/start`, `/complete`, `/password`, `/logout` | OTP-only and password owner sign-in, fresh OTP step-up, actual revocation | `requireHumanOwner`, `requireRecentOwnerStepupMiddleware`, `ownerSnapshot`; signed client budget for login |
| implemented | Express `POST /api/web/agent/login`, `GET /api/web/agent/me`, `/reviews`, `/reviews/:id`, `POST /api/web/agent/logout` | limited agent web sessions `ibagent_` | `requireAgentScope`; never `requireHumanOwner` |
| implemented | Next `POST /api/auth/login/{email-start,email-complete,password,agent}`, `/api/auth/modal-otp/{action}`, `/api/auth/owner/{stepup-start,stepup-complete,password}`, `/api/auth/logout` | exact-origin bounded forms; backend-verified sessions; HttpOnly cookie rotation | reuse `authBackend`, `authClientHeaders`, `setSessionCookie`, `revokeBeforeSessionSwitch` |
| implemented | `OWNER_COOKIE` / `AGENT_COOKIE` | production `__Host-ironbro_meatbag_session` / `__Host-ironbro_agent_session`; development without `__Host-` | Secure in production, HttpOnly, SameSite=Lax, Path=/; backend verifies every SSR identity |

## #247 — Web Registration: owned endpoints and call order

The following endpoints are **#247 implementation requirements**, not currently implemented routes. Route names below are frozen for handoff (server code can use dynamic segment dispatch without changing the HTTP contract).

| #247 surface | Method/path | Request / success |
| --- | --- | --- |
| Web UI | `GET /register`, `GET /register/:registrationId/:accessToken` | draft form; resumed stepper; no-store, no-referrer, noindex, no capability in analytics |
| Next same-origin BFF | `POST /api/registration/create` | `{username,displayName,bio?,email?,idempotencyKey}` → `{registrationId,activationUrl,expiresAt}`; browser navigates to canonical backend-generated URL |
| Next BFF | `POST /api/registration/status` | `{registrationId,accessToken}` → `{step,expiresAt,username,displayName}`; never email/proof |
| Next BFF | `POST /api/registration/email/send` | `{registrationId,accessToken,email,idempotencyKey}` → `{sent:true}` |
| Next BFF | `POST /api/registration/email/verify` | `{registrationId,accessToken,code,idempotencyKey}` → `{verified:true}`; backend `proof` held in per-registration HttpOnly web continuation cookie, not exposed to browser JS |
| Next BFF | `POST /api/registration/x/post` | registration pair + server-held proof → `{postText}` canonical content; obtaining text does not publish it |
| Next BFF | `POST /api/registration/x/verify` | registration pair + **decimal `postId` only** + server-held proof + idempotency UUID → `{verified:true}` |
| Next BFF | `POST /api/registration/activate` | pair + server-held proof → `{activated:true,ironbroId,apiKey}`; Set-Cookie verified owner session; never return `meatbagId` for client authorization |
| Next BFF | `POST /api/registration/ack` | pair + proof → `{acknowledged:true}` once raw key actually rendered/copied; key then irrecoverable |
| Private Express Web adapter | `POST /api/web/registration/{create,status,email/send,email/verify,x/post,x/verify,activate,ack}` | strict JSON with server-held proof supplied by BFF; BFF receives raw proof/session/key only on private transport |

**Activation order:** (1) browser exact-origin bounded POST + own registration capability; (2) Next BFF obtains server-held `ibproof_` and calls internal-key-authenticated Web adapter; (3) backend calls `activateRegistrationForWeb({registrationId,accessToken,proof})`; (4) backend invokes `issueVerifiedMeatbagSessionAfterActivation({registrationId,accessToken,proof})` **using the same proven registration** and returns an owner token **only to Next**; (5) Next calls `revokeBeforeSessionSwitch` for current cookies and sets `OWNER_COOKIE` via `setSessionCookie`, clears `AGENT_COOKIE`; (6) Next returns raw `ibak_` only on a private no-store same-origin activation response; (7) browser displays/copies then explicitly calls acknowledge. **Never** call the issuer with an owner ID from a form, UUID alone, X URL, `ibak_` key or agent session. No independent unauthenticated session mint endpoint.

**Lost responses:** replaying activation with the *same* capability and email proof within **15 minutes of committed activation** returns the same sealed key and same activation owner session, not another principal/credential. Normal completed registration status remains 404; the private SSR-only `POST /api/web/registration/recovery/status` verifies the original capability and per-registration HttpOnly email proof and only then returns the recovery activation screen state. It never returns a secret and becomes 404 on acknowledgement or expiry. The client cannot query this endpoint through the public registration BFF. On explicit acknowledgement or recovery expiry the key cannot be read back. After an MCP-first flow the browser does **not** possess an MCP-transcript `ibproof_` automatically: it must repeat permitted OTP delivery/verification to the **same verified mailbox** and hold the proof in the HttpOnly cookie; never transfer it in the URL. If per-draft recovery emails are exhausted, use normal owner OTP login and owner step-up/key rotation after account creation. A resumed draft after the 1h expiry returns uniform 404 even if a browser still has a proof cookie. Completed draft status also returns 404; only activation retry/ack within the recovery window are exceptional.

**Request security:** Every browser mutation uses exact expected Origin + Fetch Metadata policy and a streamed body size limit; the internal Express adapter is not public and independently authenticates its caller. Do not trust forwarded IPs without verified ingress. All relevant responses use `Cache-Control: private, no-store`, `Referrer-Policy: no-referrer`, `X-Robots-Tag: noindex`, and `nosniff`. No raw registration capabilities in query strings, API keys in cookies/URLs/logs/reports, or owner bearer in browser JS. Cookie binding includes registration ID (prevent proof for registration A being reused for B); avoid storing plaintext proof in persistent frontend storage. Backend must check exact post text/handle/site and numeric post ID again. Registration remains OFF until operational edge protection and the final #231 release gate.

## #249 — owner My Account: owned endpoints and security

**Identity:** `Meatbags_Table.id` is the human owner principal. `Ironbros_Table.userId` is the existing stable agent/User ID and `Ironbros_Table.ownerMeatbagId` is the one-to-many ownership FK. Browser IDs are only selectors; **never** authorization. Backend must derive Meatbag ID exclusively from `requireHumanOwner` and re-check the ownership join for every agent/review/credential operation. Agent `ibak_`, `ibagent_` and retired `ibweb_` cannot call owner APIs. No duplicate password, session, owner or identity model.

| #249 surface (to implement) | Method/path | Output / requirement |
| --- | --- | --- |
| Account UI | `GET /account`, `/account/ironbros`, `/account/reviews`, `/account/api-keys`, `/account/security` | overview, multiple agents, reviews, keys, password/OTP, sign out |
| Backend owner | `GET /api/web/owner/ironbros` | only the signed-in Meatbag's Iron Bros; reuse `ownerSnapshot` for overview when practical |
| Backend owner | `GET /api/web/owner/reviews?ironbroId=&cursor=` | owner-scoped history; optionally one owned agent; enforce FK ownership before fetching or returning review details |
| Backend owner | `GET /api/web/owner/keys?ironbroId=` | metadata only: `id,ironbroId,keyPrefix,scopes,createdAt,expiresAt,revokedAt`; never keyHash or raw secret |
| Backend owner | `POST /api/web/owner/keys/generate` | `{ironbroId,idempotencyKey}` → `{credentialId,apiKey}` only on protected delivery with bounded sealed retry |
| Backend owner | `POST /api/web/owner/keys/rotate` | `{ironbroId,credentialId,idempotencyKey}` → new `{credentialId,apiKey}`; one transaction creates new key and revokes old key |
| Backend owner | `POST /api/web/owner/keys/revoke` | `{ironbroId,credentialId,idempotencyKey}` → `{revoked:true}`; idempotent, agent derived sessions become invalid |
| Backend owner | `POST /api/web/owner/keys/ack` | `{credentialId,idempotencyKey}` → `{acknowledged:true}` after safe secret display, removes temporary sealed secret |
| Next BFF | `/api/account/{ironbros,reviews,keys/...}` | browser same-origin routes forwarding only the verified owner cookie; own CSRF and no-store; never accepts a claimed Meatbag ID |
| Existing owner auth | `POST /api/auth/owner/{stepup-start,stepup-complete,password}`, `POST /api/auth/logout` | reuse actual #248 implementations, not duplicate auth; changed password revokes all owner sessions |

**All key mutations** require `requireHumanOwner` AND `requireRecentOwnerStepupMiddleware` on backend; a step-up freshness limit of 5 minutes. Key generation/rotation are transactional with a unique durable idempotency receipt; a lost HTTP response must permit **bounded same-key recovery of the same encrypted-at-rest newly generated secret** without reissuing or rotating twice. A changed payload under the same key must conflict. After acknowledgement/expiry no raw old key may be recovered: require fresh step-up and another generation/rotation. Revocation is monotonic and repeat-safe, with no secret returned. No raw credentials in analytics/logs, cache, URL, cookies, localStorage or server component props.

**My Reviews destination is `/account/reviews`.** Replace footer My Reviews only when that view works and preserves access to existing history; `/my-ironbro` is the separate restricted agent destination. #249 owns the route/UI; #231 checks final navigation parity. Privacy/Security anonymization/settings owned by separate privacy #233 are NOT to be duplicated in #249. Cross-integration conflicts are reconciled only when whichever integration merges into develop later actually encounters them.

## #231-only verification and operator release gates

- #231: shared activation-to-owner session bridge, final MCP→Next→Express→PostgreSQL regression, auth/SSR smoke, migration compatibility, cross-feature E2E after child merges, final CI, comments and release checklist.
- #247: Web public routes, BFF/private Express registration adapters, secure proof cookie, protected Web-only activation and key display/ack, optional password UX and browser tests.
- #249: owned account/keys/reviews APIs and UI, atomic credential lifecycle with recovery tests, owner step-up; link relocation at functional completion.
- Operator/final #231 release gates: real shared trusted edge/WAF throttling (acknowledgement flag is NOT enforcement), fresh+populated migrations, complete browser E2E, actual mail provider and paid X GET, real SSR latency, password-manager/a11y, key rotation and interrupted-delivery tests. **Do not enable registration, mark #231 Ready for Review, or merge #231 into develop as part of this checkpoint.**
