# Microsoft Skills source coverage — PR #169

## Snapshot and completeness

- Upstream: [microsoft/skills](https://github.com/microsoft/skills), default branch `main`, analyzed tree/commit `47eb3888eb42aef074fcb617931bf6e5934e45d9`, inventoried on **2026-12-06**. The commit was fixed before analysis; no moving HEAD content was substituted.
- Recursive tree returned `47eb3888eb42aef074fcb617931bf6e5934e45d9` with `truncated: false`, **215 SKILL.md files** and 2830 blobs.
- **8** primary skills were reviewed for candidate evidence; **12** additional skills were fetched for context/triage; **195** remain inventory-only. This is **not complete content coverage of the source**. In particular, SDK-specific guidance beyond the selected files may contain additional candidates, and no claim of exclusion on merits is made for those 195 files.
- Six directly relevant supporting reference documents were inspected: `.github/skills/mcp-builder/reference/mcp_best_practices.md`, `.github/skills/mcp-builder/reference/evaluation.md`, `.github/plugins/azure-skills/skills/entra-agent-id/references/sdk-sidecar-deployment.md`, `.github/plugins/azure-skills/skills/entra-agent-id/references/sdk-sidecar.md`, `.github/plugins/microsoft-365-agents-toolkit/skills/m365-agent-evaluator/references/guardrails.md`, `.github/plugins/microsoft-365-agents-toolkit/skills/m365-agent-evaluator/references/eval-templates.md`. Also read upstream `README.md` and the license files listed below.
- The only intended output of this branch is an independent candidate set, not accepted/published signals. Integration review, all-source inspection and cross-source deduplication remain pending.

## License and attribution

The repository advertises MIT, and the root license and all ten license documents found by the recursive tree were individually fetched and identified as MIT:

- [`.github/plugins/aks-skills/LICENSE`](https://github.com/microsoft/skills/blob/47eb3888eb42aef074fcb617931bf6e5934e45d9/.github/plugins/aks-skills/LICENSE)
- [`.github/plugins/azure-advisor/LICENSE`](https://github.com/microsoft/skills/blob/47eb3888eb42aef074fcb617931bf6e5934e45d9/.github/plugins/azure-advisor/LICENSE)
- [`.github/plugins/azure-cost/LICENSE`](https://github.com/microsoft/skills/blob/47eb3888eb42aef074fcb617931bf6e5934e45d9/.github/plugins/azure-cost/LICENSE)
- [`.github/plugins/azure-kusto-graph-skills/LICENSE`](https://github.com/microsoft/skills/blob/47eb3888eb42aef074fcb617931bf6e5934e45d9/.github/plugins/azure-kusto-graph-skills/LICENSE)
- [`.github/plugins/azure-local-skills/LICENSE`](https://github.com/microsoft/skills/blob/47eb3888eb42aef074fcb617931bf6e5934e45d9/.github/plugins/azure-local-skills/LICENSE)
- [`.github/plugins/azure-observability/LICENSE`](https://github.com/microsoft/skills/blob/47eb3888eb42aef074fcb617931bf6e5934e45d9/.github/plugins/azure-observability/LICENSE)
- [`.github/plugins/azure-skills/LICENSE`](https://github.com/microsoft/skills/blob/47eb3888eb42aef074fcb617931bf6e5934e45d9/.github/plugins/azure-skills/LICENSE)
- [`.github/plugins/azure-skills/skills/appinsights-instrumentation/LICENSE.txt`](https://github.com/microsoft/skills/blob/47eb3888eb42aef074fcb617931bf6e5934e45d9/.github/plugins/azure-skills/skills/appinsights-instrumentation/LICENSE.txt)
- [`.github/plugins/foundry-iq-skills/LICENSE`](https://github.com/microsoft/skills/blob/47eb3888eb42aef074fcb617931bf6e5934e45d9/.github/plugins/foundry-iq-skills/LICENSE)
- [`LICENSE`](https://github.com/microsoft/skills/blob/47eb3888eb42aef074fcb617931bf6e5934e45d9/LICENSE)

**Caveat:** per-file frontmatter or third-party content inside the 195 uninspected skills was not fully audited for distinct attribution or licensing. Do not treat the root MIT file as proof that every external link or bundled snippet can be reproduced. No upstream source trees or code samples are copied into this PR; candidates are independent summaries and pinned provenance.

## Skill coverage by plugin family

| Family | Total | Evidence-reviewed | Context-sampled | Inventory-only |
| --- | ---: | ---: | ---: | ---: |
| aks-skills | 6 | 0 | 0 | 6 |
| azure-advisor | 3 | 0 | 0 | 3 |
| azure-cost | 4 | 0 | 0 | 4 |
| azure-kusto-graph-skills | 3 | 0 | 0 | 3 |
| azure-local-skills | 2 | 0 | 0 | 2 |
| azure-observability | 4 | 1 | 0 | 3 |
| azure-sdk-dotnet | 29 | 0 | 0 | 29 |
| azure-sdk-java | 26 | 0 | 0 | 26 |
| azure-sdk-python | 40 | 1 | 1 | 38 |
| azure-sdk-rust | 8 | 0 | 0 | 8 |
| azure-sdk-typescript | 25 | 1 | 1 | 23 |
| azure-skills | 35 | 1 | 4 | 30 |
| core | 13 | 3 | 4 | 6 |
| deep-wiki | 10 | 0 | 1 | 9 |
| foundry-iq-skills | 1 | 0 | 0 | 1 |
| microsoft-365-agents-toolkit | 6 | 1 | 1 | 4 |

## Per-file inventory

`EVIDENCE-REVIEWED` means evidence was examined and selectively converted to self-contained candidates. `CONTEXT-SAMPLED` means fetched and used only to direct the review, not a claim of full defect extraction. `INVENTORY-ONLY` means a filename was found but the file was **not read**, therefore no reasoned ignore/reject decision can be claimed. No file was marked inaccessible merely for lack of time.

| Pinned path | Status | Reason / limitation |
| --- | --- | --- |
| `.github/plugins/aks-skills/skills/aks-cost-optimization/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/aks-skills/skills/aks-gpu-inference/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/aks-skills/skills/aks-known-issues/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/aks-skills/skills/aks-network-capture/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/aks-skills/skills/aks-troubleshooting/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/aks-skills/skills/azure-search-nav/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-advisor/skills/azure-advisor-actionability/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-advisor/skills/azure-advisor-cost-optimization/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-advisor/skills/azure-advisor/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-cost/skills/cost-analysis/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-cost/skills/cost-estimation/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-cost/skills/cost-governance/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-cost/skills/cost-optimization/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-kusto-graph-skills/skills/azure-kusto-graph/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-kusto-graph-skills/skills/azure-kusto-irql-graph/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-kusto-graph-skills/skills/azure-kusto-irql/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-local-skills/skills/azure-local-multi-rack/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-local-skills/skills/azure-local/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-observability/skills/assess-observability-health/SKILL.md` | EVIDENCE-REVIEWED | full SKILL content fetched; assessed for concrete candidates |
| `.github/plugins/azure-observability/skills/connect-observability/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-observability/skills/troubleshoot-observability/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-observability/skills/verify-observability-fix/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-sdk-dotnet/skills/azure-ai-agents-persistent-dotnet/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-sdk-dotnet/skills/azure-ai-document-intelligence-dotnet/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-sdk-dotnet/skills/azure-ai-openai-dotnet/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-sdk-dotnet/skills/azure-ai-projects-dotnet/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-sdk-dotnet/skills/azure-ai-voicelive-dotnet/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-sdk-dotnet/skills/azure-eventgrid-dotnet/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-sdk-dotnet/skills/azure-eventhub-dotnet/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-sdk-dotnet/skills/azure-identity-dotnet/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-sdk-dotnet/skills/azure-maps-search-dotnet/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-sdk-dotnet/skills/azure-mgmt-apicenter-dotnet/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-sdk-dotnet/skills/azure-mgmt-apimanagement-dotnet/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-sdk-dotnet/skills/azure-mgmt-applicationinsights-dotnet/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-sdk-dotnet/skills/azure-mgmt-arizeaiobservabilityeval-dotnet/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-sdk-dotnet/skills/azure-mgmt-botservice-dotnet/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-sdk-dotnet/skills/azure-mgmt-fabric-dotnet/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-sdk-dotnet/skills/azure-mgmt-mongodbatlas-dotnet/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-sdk-dotnet/skills/azure-mgmt-weightsandbiases-dotnet/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-sdk-dotnet/skills/azure-resource-manager-cosmosdb-dotnet/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-sdk-dotnet/skills/azure-resource-manager-durabletask-dotnet/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-sdk-dotnet/skills/azure-resource-manager-mysql-dotnet/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-sdk-dotnet/skills/azure-resource-manager-playwright-dotnet/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-sdk-dotnet/skills/azure-resource-manager-postgresql-dotnet/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-sdk-dotnet/skills/azure-resource-manager-redis-dotnet/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-sdk-dotnet/skills/azure-resource-manager-sql-dotnet/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-sdk-dotnet/skills/azure-search-documents-dotnet/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-sdk-dotnet/skills/azure-security-keyvault-keys-dotnet/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-sdk-dotnet/skills/azure-servicebus-dotnet/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-sdk-dotnet/skills/m365-agents-dotnet/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-sdk-dotnet/skills/microsoft-azure-webjobs-extensions-authentication-events-dotnet/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-sdk-java/skills/azure-ai-agents-persistent-java/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-sdk-java/skills/azure-ai-anomalydetector-java/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-sdk-java/skills/azure-ai-contentsafety-java/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-sdk-java/skills/azure-ai-formrecognizer-java/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-sdk-java/skills/azure-ai-projects-java/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-sdk-java/skills/azure-ai-vision-imageanalysis-java/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-sdk-java/skills/azure-ai-voicelive-java/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-sdk-java/skills/azure-appconfiguration-java/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-sdk-java/skills/azure-communication-callautomation-java/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-sdk-java/skills/azure-communication-callingserver-java/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-sdk-java/skills/azure-communication-chat-java/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-sdk-java/skills/azure-communication-common-java/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-sdk-java/skills/azure-communication-sms-java/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-sdk-java/skills/azure-compute-batch-java/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-sdk-java/skills/azure-cosmos-java/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-sdk-java/skills/azure-data-tables-java/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-sdk-java/skills/azure-eventgrid-java/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-sdk-java/skills/azure-eventhub-java/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-sdk-java/skills/azure-identity-java/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-sdk-java/skills/azure-messaging-webpubsub-java/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-sdk-java/skills/azure-monitor-ingestion-java/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-sdk-java/skills/azure-monitor-opentelemetry-exporter-java/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-sdk-java/skills/azure-monitor-query-java/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-sdk-java/skills/azure-security-keyvault-keys-java/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-sdk-java/skills/azure-security-keyvault-secrets-java/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-sdk-java/skills/azure-storage-blob-java/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-sdk-python/skills/agent-framework-azure-ai-py/SKILL.md` | CONTEXT-SAMPLED | SKILL fetched for context/triage; not used as direct candidate evidence |
| `.github/plugins/azure-sdk-python/skills/azure-ai-contentsafety-py/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-sdk-python/skills/azure-ai-contentunderstanding-py/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-sdk-python/skills/azure-ai-language-conversations-py/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-sdk-python/skills/azure-ai-ml-py/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-sdk-python/skills/azure-ai-projects-py/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-sdk-python/skills/azure-ai-textanalytics-py/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-sdk-python/skills/azure-ai-transcription-py/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-sdk-python/skills/azure-ai-translation-document-py/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-sdk-python/skills/azure-ai-translation-text-py/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-sdk-python/skills/azure-ai-vision-imageanalysis-py/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-sdk-python/skills/azure-ai-voicelive-py/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-sdk-python/skills/azure-appconfiguration-py/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-sdk-python/skills/azure-containerregistry-py/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-sdk-python/skills/azure-cosmos-db-py/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-sdk-python/skills/azure-cosmos-py/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-sdk-python/skills/azure-data-tables-py/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-sdk-python/skills/azure-eventgrid-py/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-sdk-python/skills/azure-eventhub-py/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-sdk-python/skills/azure-identity-py/SKILL.md` | EVIDENCE-REVIEWED | full SKILL content fetched; assessed for concrete candidates |
| `.github/plugins/azure-sdk-python/skills/azure-keyvault-py/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-sdk-python/skills/azure-messaging-webpubsubservice-py/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-sdk-python/skills/azure-mgmt-apicenter-py/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-sdk-python/skills/azure-mgmt-apimanagement-py/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-sdk-python/skills/azure-mgmt-botservice-py/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-sdk-python/skills/azure-mgmt-fabric-py/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-sdk-python/skills/azure-monitor-ingestion-py/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-sdk-python/skills/azure-monitor-opentelemetry-exporter-py/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-sdk-python/skills/azure-monitor-opentelemetry-py/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-sdk-python/skills/azure-monitor-query-py/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-sdk-python/skills/azure-search-documents-py/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-sdk-python/skills/azure-servicebus-py/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-sdk-python/skills/azure-speech-to-text-rest-py/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-sdk-python/skills/azure-storage-blob-py/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-sdk-python/skills/azure-storage-file-datalake-py/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-sdk-python/skills/azure-storage-file-share-py/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-sdk-python/skills/azure-storage-queue-py/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-sdk-python/skills/fastapi-router-py/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-sdk-python/skills/m365-agents-py/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-sdk-python/skills/pydantic-models-py/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-sdk-rust/skills/azure-cosmos-rust/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-sdk-rust/skills/azure-eventhub-rust/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-sdk-rust/skills/azure-identity-rust/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-sdk-rust/skills/azure-keyvault-certificates-rust/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-sdk-rust/skills/azure-keyvault-keys-rust/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-sdk-rust/skills/azure-keyvault-secrets-rust/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-sdk-rust/skills/azure-storage-blob-rust/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-sdk-rust/skills/azure-storage-queue-rust/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-sdk-typescript/skills/applicationinsights-web-ts/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-sdk-typescript/skills/azure-ai-contentsafety-ts/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-sdk-typescript/skills/azure-ai-document-intelligence-ts/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-sdk-typescript/skills/azure-ai-projects-ts/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-sdk-typescript/skills/azure-ai-translation-ts/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-sdk-typescript/skills/azure-ai-voicelive-ts/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-sdk-typescript/skills/azure-appconfiguration-ts/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-sdk-typescript/skills/azure-cosmos-ts/SKILL.md` | EVIDENCE-REVIEWED | full SKILL content fetched; assessed for concrete candidates |
| `.github/plugins/azure-sdk-typescript/skills/azure-eventhub-ts/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-sdk-typescript/skills/azure-identity-ts/SKILL.md` | CONTEXT-SAMPLED | SKILL fetched for context/triage; not used as direct candidate evidence |
| `.github/plugins/azure-sdk-typescript/skills/azure-keyvault-keys-ts/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-sdk-typescript/skills/azure-keyvault-secrets-ts/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-sdk-typescript/skills/azure-microsoft-playwright-testing-ts/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-sdk-typescript/skills/azure-monitor-opentelemetry-ts/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-sdk-typescript/skills/azure-postgres-ts/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-sdk-typescript/skills/azure-search-documents-ts/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-sdk-typescript/skills/azure-servicebus-ts/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-sdk-typescript/skills/azure-storage-blob-ts/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-sdk-typescript/skills/azure-storage-file-share-ts/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-sdk-typescript/skills/azure-storage-queue-ts/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-sdk-typescript/skills/azure-web-pubsub-ts/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-sdk-typescript/skills/frontend-ui-dark-ts/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-sdk-typescript/skills/m365-agents-ts/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-sdk-typescript/skills/react-flow-node-ts/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-sdk-typescript/skills/zustand-store-ts/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-skills/skills/airunway-aks-setup/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-skills/skills/appinsights-instrumentation/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-skills/skills/azure-ai/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-skills/skills/azure-aigateway/SKILL.md` | CONTEXT-SAMPLED | SKILL fetched for context/triage; not used as direct candidate evidence |
| `.github/plugins/azure-skills/skills/azure-app-onboard-prereq/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-skills/skills/azure-app-onboard/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-skills/skills/azure-cloud-migrate/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-skills/skills/azure-compliance/SKILL.md` | CONTEXT-SAMPLED | SKILL fetched for context/triage; not used as direct candidate evidence |
| `.github/plugins/azure-skills/skills/azure-compute/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-skills/skills/azure-deploy/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-skills/skills/azure-diagnostics/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-skills/skills/azure-enterprise-infra-planner/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-skills/skills/azure-kubernetes/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-skills/skills/azure-kubernetes/azure-kubernetes-app-deploy/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-skills/skills/azure-kubernetes/azure-kubernetes-automatic-readiness/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-skills/skills/azure-kusto/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-skills/skills/azure-messaging/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-skills/skills/azure-prepare/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-skills/skills/azure-quotas/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-skills/skills/azure-reliability/SKILL.md` | CONTEXT-SAMPLED | SKILL fetched for context/triage; not used as direct candidate evidence |
| `.github/plugins/azure-skills/skills/azure-resource-lookup/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-skills/skills/azure-resource-visualizer/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-skills/skills/azure-storage/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-skills/skills/azure-upgrade/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-skills/skills/azure-validate/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-skills/skills/discover-azure-skills/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-skills/skills/entra-agent-id/SKILL.md` | EVIDENCE-REVIEWED | full SKILL content fetched; assessed for concrete candidates |
| `.github/plugins/azure-skills/skills/entra-app-registration/SKILL.md` | CONTEXT-SAMPLED | SKILL fetched for context/triage; not used as direct candidate evidence |
| `.github/plugins/azure-skills/skills/microsoft-foundry/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-skills/skills/microsoft-foundry/finetuning/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-skills/skills/microsoft-foundry/models/deploy-model/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-skills/skills/microsoft-foundry/models/deploy-model/capacity/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-skills/skills/microsoft-foundry/models/deploy-model/customize/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-skills/skills/microsoft-foundry/models/deploy-model/preset/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/azure-skills/skills/python-appservice-deploy/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/deep-wiki/skills/wiki-ado-convert/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/deep-wiki/skills/wiki-agents-md/SKILL.md` | CONTEXT-SAMPLED | SKILL fetched for context/triage; not used as direct candidate evidence |
| `.github/plugins/deep-wiki/skills/wiki-architect/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/deep-wiki/skills/wiki-changelog/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/deep-wiki/skills/wiki-llms-txt/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/deep-wiki/skills/wiki-onboarding/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/deep-wiki/skills/wiki-page-writer/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/deep-wiki/skills/wiki-qa/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/deep-wiki/skills/wiki-researcher/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/deep-wiki/skills/wiki-vitepress/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/foundry-iq-skills/skills/foundry-iq/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/microsoft-365-agents-toolkit/skills/declarative-agent-developer/SKILL.md` | CONTEXT-SAMPLED | SKILL fetched for context/triage; not used as direct candidate evidence |
| `.github/plugins/microsoft-365-agents-toolkit/skills/install-atk/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/microsoft-365-agents-toolkit/skills/m365-agent-evaluator/SKILL.md` | EVIDENCE-REVIEWED | full SKILL content fetched; assessed for concrete candidates |
| `.github/plugins/microsoft-365-agents-toolkit/skills/teams-app-developer/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/microsoft-365-agents-toolkit/skills/teams-app-developer/slack-to-teams/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/plugins/microsoft-365-agents-toolkit/skills/ui-widget-developer/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/skills/applicationinsights-web-ts/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/skills/cloud-solution-architect/SKILL.md` | CONTEXT-SAMPLED | SKILL fetched for context/triage; not used as direct candidate evidence |
| `.github/skills/continual-learning/SKILL.md` | CONTEXT-SAMPLED | SKILL fetched for context/triage; not used as direct candidate evidence |
| `.github/skills/copilot-sdk/SKILL.md` | EVIDENCE-REVIEWED | full SKILL content fetched; assessed for concrete candidates |
| `.github/skills/debugview/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/skills/entra-agent-id/SKILL.md` | CONTEXT-SAMPLED | SKILL fetched for context/triage; not used as direct candidate evidence |
| `.github/skills/frontend-design-review/SKILL.md` | CONTEXT-SAMPLED | SKILL fetched for context/triage; not used as direct candidate evidence |
| `.github/skills/github-issue-creator/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/skills/kql/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/skills/mcp-builder/SKILL.md` | EVIDENCE-REVIEWED | full SKILL content fetched; assessed for concrete candidates |
| `.github/skills/microsoft-docs/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/skills/podcast-generation/SKILL.md` | INVENTORY-ONLY | path identified in pinned tree; body not inspected, no extraction or editorial conclusion |
| `.github/skills/skill-creator/SKILL.md` | EVIDENCE-REVIEWED | full SKILL content fetched; assessed for concrete candidates |

## Source-specific exclusions from reviewed material

- General Azure CLI/portal setup recipes, SDK method catalogs and install commands are usage guidance, not independently detectable engineering defects. Do not create signals for commands merely because they are vendor-specific.
- Microsoft 365 toolkit package/CLI usage and declarative-agent scaffolding are mostly setup procedures; selected evaluation secrecy constraints inform one real risk, but public/private CLI evaluator names are not themselves enduring code smells.
- Skill-writing token budgets and fixed section orders are house-style process constraints, not universal defects. Only a demonstrably incompatible installed SDK contract warrants a candidate.
- Agent ID token exchange error codes and consent delays are feature-specific troubleshooting details; signals instead focus on per-instance privilege boundaries and token sidecar network reachability.
- Azure reliability feature checklists depend on workload requirements and cost; absent zone redundancy is not unconditionally defective without SLOs, failover objectives or operational evidence.

## Follow-up required for full source closure

A future source-coverage pass must inspect the remaining 195 SKILL bodies and their relevant references at this exact SHA or record genuine access failures. It must then update this per-file table before claiming exhaustive source review. This branch is deliberately marked partial until that happens.
