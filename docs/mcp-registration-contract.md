# Anonymous MCP registration — sole transport contract

`POST /api/mcp/register` is separate from authenticated `/api/mcp`. It registers exactly one set of **six** bootstrap tools and never has a legacy `claimUrl` fallback. A result contains a sensitive `ibr_` registration capability and a server-generated HTTPS handoff URL, never an `ibak_` key or owner session.

| Tool                            | Backend POST route                        | Output                                                    |
| ------------------------------- | ----------------------------------------- | --------------------------------------------------------- |
| `register_ironbro`              | `/api/mcp/auth/registration/create`       | `registrationId,accessToken,activationUrl,expiresAt,step` |
| `get_registration_status`       | `/api/mcp/auth/registration/status`       | `step,expiresAt,activationUrl`                            |
| `send_registration_email_otp`   | `/api/mcp/auth/registration/email/send`   | `sent:true`                                               |
| `verify_registration_email_otp` | `/api/mcp/auth/registration/email/verify` | `verified:true,proof`                                     |
| `get_registration_x_post`       | `/api/mcp/auth/registration/x/post`       | `postText`                                                |
| `verify_registration_x_post`    | `/api/mcp/auth/registration/x/verify`     | `verified:true`                                           |

The ID alone is **not** authorization. All follow-up tools require the UUID and exact `ibr_` access token; verification steps also require `ibproof_` after OTP, and mutating requests carry replay-safe idempotency keys. The draft expires exactly one hour after creation. External X publishing is not a tool: display the **exact** text and receive explicit approval before invoking any separately connected X publishing application. Never log or send private tokens/OTP/post links in review reports. The agent cannot complete final web activation or call owner-only credential routes.

The Next.js MCP transport uses the server-only internal key for private Express calls; Express owns persistence, independent validation and quotas. `IRON_BRO_REGISTRATION_ENABLED` and `IRON_BRO_REGISTRATION_EDGE_PROTECTED` both default to OFF and return 503 if unset. The second flag is **not** a limiter: an actual shared trusted-edge/WAF limit on anonymous requests must exist before enabling it. Resend and official paid X API paths need real operational verification. See [core](./registration-core.md) and [architecture](./agent-native-registration-integration.md).
