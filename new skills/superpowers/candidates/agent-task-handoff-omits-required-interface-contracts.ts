import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "agent-task-handoff-omits-required-interface-contracts",
  "name": "Agent Task Handoff Omits Required Interface Contracts",
  "summary": "A task handed to a fresh coding agent omits a project-specific interface decision needed by another component or implementation task, permitting incompatible solutions.",
  "source": "ai",
  "category": "AIE",
  "areas": [
    "agent-workflows",
    "agent-context",
    "documentation"
  ],
  "architectureStyles": [],
  "languages": [],
  "frameworks": [],
  "runtimes": [],
  "ecosystems": [],
  "tools": [],
  "agentEnvironments": [],
  "problem": "A fresh agent cannot infer interface agreements that exist only in the previous agent's private context. A brief may request a service, API, command, or module without specifying the consuming method name, input/output schema, error semantics, configuration contract, or required file boundary. Two plausible implementations can then disagree even when each works in isolation. This is a missing externally consumed contract, not normal discretion about internal algorithms or general testing procedure.",
  "consequences": "Dependent tasks can use incompatible method names, payload shapes, or error conventions, breaking compilation or integration and causing rework. An agent may invent a parallel abstraction rather than implement the interface its actual consumers need.",
  "detection": "Inspect a task handoff together with the authoritative spec, code types, and tasks/components that will consume its output. Identify an interface decision the consumer requires: exact signatures, field meanings, protocols, shared names, version constraints, or failure results. Verify that neither the brief nor an accessible canonical reference defines it. Demonstrate two plausible but incompatible implementations or a concrete mismatch in existing work; do not report merely because internal code structure is left open.",
  "remediation": "Specify the missing public interface in the authoritative type/schema/spec or task brief: signatures, inputs, outputs, defaults and errors used by downstream consumers, without prescribing private implementation details. Link the brief to that accessible source and align dependent tasks. Verify compatibility by compiling the consumer, running the relevant contract/integration test, or checking a fresh agent handoff against the defined interface.",
  "exceptions": "Exploratory spikes can intentionally discover or design an interface. A short brief is sufficient when the published types or referenced spec already fully define what consumers need. Private helper naming, local decomposition and algorithms can remain the implementer's choice.",
  "supportingPublications": [
    "superpowers-skill-writing-plans",
    "superpowers-skill-subagent-driven-development"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "obra/superpowers",
  "commit": "22f0b463e7a5e579904dd6211a520321035526f7",
  "sourcePaths": [
    "skills/writing-plans/SKILL.md",
    "skills/subagent-driven-development/SKILL.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
