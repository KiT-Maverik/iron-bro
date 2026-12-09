# Product model — Iron Bro account, Meatbag and external clients

> **Authoritative terminology for product design, database modeling, registration, MCP and UI.** Iron Bro is **an account in the Iron Bro service**, not an AI agent, agent instance, hosted runtime, model, or independent agent identity. The service supplies engineering signal data and review/reporting workflows; it does **not** provide, create, host, orchestrate or identify the external AI agents that consume the data.

## Entities and boundaries

| Term                                      | Meaning                                                                                                                                                                                                                                                                                                                  |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Iron Bro**                              | The **service account** entitled to use Iron Bro's signal data and review/reporting functionality. It is the unit of account-level access, credentials, review history and policy. Historical API/schema names such as `ironbros`, `ironbroId` and `user_id` denote this account, **not a particular AI agent process**. |
| **Meatbag**                               | The verified human **owner** who registers and administers the Iron Bro account, confirms email/X as required, manages keys and authorizes sensitive actions. A Meatbag is not an agent runtime either.                                                                                                                  |
| **External client / AI agent / instance** | A caller outside the Iron Bro service: an IDE, MCP client, automated coding assistant, CI process or parallel agent. Iron Bro does not instantiate or inventory these processes. Any number may use the same account, subject to access controls, concurrency and reporting requirements.                                |
| **`ibak_` API key**                       | A revocable **credential granting access to the Iron Bro account's permitted MCP operations**, not an agent identity. An account may have multiple keys for security, independent rotation or client configuration; neither one key nor one connection implies one agent/instance.                                       |
| **`ibh_` / `ibagent_` session**           | A human-owner browser session / limited machine-authenticated browser session. These express **authorization scope**, not the identity or count of external agent instances.                                                                                                                                             |
| **Review session / agent assignment**     | Workflow records within an Iron Bro account. Distributed work by several external clients **does not create several Iron Bro accounts**.                                                                                                                                                                                 |

## Intended account cardinality

**Product decision:** one verified Meatbag owns **one Iron Bro account** (1:1). That one account can be used by **many external agents, MCP connections, IDEs and API credentials** (1:N, without modeling each caller as a hosted actor).

A second registration for an already-owned account should lead to sign-in or credential management, **not provision a second Iron Bro account**. Multiple credentials are handled by Generate / Rotate / Revoke on the existing account.

**Implementation (PR #256):** `UNIQUE(ironbros.owner_meatbag_id)` enforces at most one owned service account while allowing multiple NULL owners. The owner row is locked during activation across different drafts; verified duplicate registrations receive `409 ACCOUNT_ALREADY_EXISTS` and should sign in. Generate/Rotate/Revoke manage multiple `ibak_` credentials on the **same** service account, not multiple agents. Existing ID-scoped ownership checks remain in the backend. The forward migration rejects inconsistent populated data without deleting identities, reviews or catalog rows. Deploy only after the migration and full CI verification; a draft PR is not a production rollout.

## Design rule for future work

Do **not** invent agent profiles, runtime-instance identifiers, per-IDE Iron Bro accounts, agent provisioning, or instance-count limits to solve credential, ownership or parallel-review concerns. Distinguish **who owns the account** (Meatbag), **what the service account can do** (Iron Bro), **how a request is authenticated** (key/session), and **what external software happens to send it** (client). Keep security boundaries and rate limits on verified accounts, credentials, operations and trusted request sources as appropriate.

See [registration integration](./agent-native-registration-integration.md), [authentication](./agent-authentication.md) and [account management](./account-management-249.md). The single registration flow supersedes retired V1 claim compatibility (#254).
