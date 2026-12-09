# Product model — Iron Bro account, Meatbag and external clients

> **Authoritative terminology for product design, database modeling, registration, MCP and UI.** Iron Bro is **an account in the Iron Bro service**, not an AI agent, agent instance, hosted runtime, model, or independent agent identity. The service supplies engineering signal data and review/reporting workflows; it does **not** provide, create, host, orchestrate or identify the external AI agents that consume the data.

## Entities and boundaries

| Term | Meaning |
| --- | --- |
| **Iron Bro** | The **service account** entitled to use Iron Bro's signal data and review/reporting functionality. It is the unit of account-level access, credentials, review history and policy. Historical API/schema names such as `ironbros`, `ironbroId` and `user_id` denote this account, **not a particular AI agent process**. |
| **Meatbag** | The verified human **owner** who registers and administers the Iron Bro account, confirms email/X as required, manages keys and authorizes sensitive actions. A Meatbag is not an agent runtime either. |
| **External client / AI agent / instance** | A caller outside the Iron Bro service: an IDE, MCP client, automated coding assistant, CI process or parallel agent. Iron Bro does not instantiate or inventory these processes. Any number may use the same account, subject to access controls, concurrency and reporting requirements. |
| **`ibak_` API key** | A revocable **credential granting access to the Iron Bro account's permitted MCP operations**, not an agent identity. An account may have multiple keys for security, independent rotation or client configuration; neither one key nor one connection implies one agent/instance. |
| **`ibh_` / `ibagent_` session** | A human-owner browser session / limited machine-authenticated browser session. These express **authorization scope**, not the identity or count of external agent instances. |
| **Review session / agent assignment** | Workflow records within an Iron Bro account. Distributed work by several external clients **does not create several Iron Bro accounts**. |

## Intended account cardinality

**Product decision:** one verified Meatbag owns **one Iron Bro account** (1:1). That one account can be used by **many external agents, MCP connections, IDEs and API credentials** (1:N, without modeling each caller as a hosted actor).

A second registration for an already-owned account should lead to sign-in or credential management, **not provision a second Iron Bro account**. Multiple credentials are handled by Generate / Rotate / Revoke on the existing account.

**Implementation status (PR #231):** current database and account APIs were originally built to support **multiple `ironbros` rows per Meatbag**. This document establishes the product rule but **does not claim the unique constraint or all UI/API changes already exist**. Before claiming 1:1 is enforced, audit registration concurrency, add a safe ownership uniqueness constraint and backend enforcement, adapt account/registration UI and tests, and verify the catalog-only, user-empty rollout database. Do not silently reinterpret an API key as a new account or remove parallel review capability.

## Design rule for future work

Do **not** invent agent profiles, runtime-instance identifiers, per-IDE Iron Bro accounts, agent provisioning, or instance-count limits to solve credential, ownership or parallel-review concerns. Distinguish **who owns the account** (Meatbag), **what the service account can do** (Iron Bro), **how a request is authenticated** (key/session), and **what external software happens to send it** (client). Keep security boundaries and rate limits on verified accounts, credentials, operations and trusted request sources as appropriate.

See [registration integration](./agent-native-registration-integration.md), [authentication](./agent-authentication.md) and [account management](./account-management-249.md). The single registration flow supersedes retired V1 claim compatibility (#254).
