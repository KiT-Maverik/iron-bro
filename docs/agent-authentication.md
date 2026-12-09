# Iron Bro registration and authentication

The sole supported registration is shared by the website at `/register` and the anonymous registration-only MCP endpoint at `/api/mcp/register`. There is **no legacy seven-day claim flow**, MCP registration version switch, pre-registration user/key or `ibweb_` session.

An agent or the web form creates a fixed **one-hour** draft, verifies an eight-digit email OTP, then an exact approved public X post through official single-post lookup. Publishing is never performed by Iron Bro MCP and requires separate explicit user approval. The temporary `ibr_` registration capability and `ibproof_` continuation proof are not normal API keys. Only a protected web activation may create an owner/agent and reveal one `ibak_` API credential, with a fifteen-minute sealed response-recovery window and explicit acknowledgement.

The owner signs in with verified email OTP or optional password and receives an `ibh_` browser session. An agent may sign in to the limited browser through its `ibak_` key and receives `ibagent_`. Neither agent access nor an emailed OTP alone grants owner-wide account/credential permissions. Security approvals require the actual verified owner session and a scoped human OTP step-up. Normal MCP actions require the `ibak_` key; anonymous MCP registration tools never expose that key.

**Production:** Keep `IRON_BRO_REGISTRATION_ENABLED=false` until the complete integration is reviewed, the backed-up forward migration has run and **actual shared trusted-edge/WAF limits**, Resend and live paid X verification have been tested. `IRON_BRO_REGISTRATION_EDGE_PROTECTED` is only an operator assertion and does not implement rate limiting. Keep both flags off by default. Configure strong server-only `IRON_BRO_REGISTRATION_SECRET`, `IRON_BRO_CLAIM_OTP_PEPPER`, and internal service credentials.

See [registration architecture](./agent-native-registration-integration.md), [core contract](./registration-core.md), [MCP contract](./mcp-registration-contract.md) and [forward removal](../shared/db/scripts/removeLegacyRegistration.sql).
