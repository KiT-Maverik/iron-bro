import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "dynamic-ui-status-not-announced",
  "name": "Dynamic Status Changes Are Not Announced to Assistive Technology",
  "summary": "Important async, validation or completion messages change visually but are not discoverable or announced by assistive technology.",
  "source": "ai",
  "category": "ALY",
  "areas": [
    "frontend",
    "mobile"
  ],
  "architectureStyles": [],
  "languages": [],
  "frameworks": [],
  "runtimes": [],
  "ecosystems": [],
  "tools": [],
  "agentEnvironments": [],
  "problem": "A form can display an error, saving can finish, or a result count can change outside current focus without an accessible status mechanism. Color, animation or a newly inserted DOM node does not necessarily inform screen reader users of the change.",
  "consequences": "Users may repeat irreversible actions, miss failed validation or assume a task is still in progress. The accessible workflow diverges from the apparently working visual one.",
  "detection": "Trigger genuine success, failure and background update paths while using a screen reader. Inspect accessible names, live-region presence before mutation, roles, focus movement and duplicate announcements. Differentiate material status from decorative animation. Check changing live badges, asynchronous result counts and native status announcements for a contextual, nonduplicative accessible message.",
  "recommendations": "Use suitable status or alert semantics and existing live regions, or intentionally move focus to blocking messages. Ensure messages are concise and timed so assistive technologies announce them. Verify real sequences with a screen reader, not only DOM inspection.",
  "exceptions": "High-frequency updates may need summaries or on-demand status rather than constant announcements. Correct focus movement may already communicate the new state without a redundant live region.",
  "supportingPublications": [
    "addy-osmani-agent-skill-accessibility-engineering",
    "addy-osmani-agent-skill-frontend-ui-engineering",
    "addy-osmani-agent-skill-browser-testing-with-devtools",
    "ui-ux-pro-max-skill-ui-ux-pro-max",
    "ui-ux-pro-max-skill-ui-styling"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "addyosmani/agent-skills",
  "commit": "57d90c8b288b6d87787e6451f24af6e095ef4488",
  "sourcePaths": [
    "skills/accessibility-engineering/SKILL.md",
    "skills/frontend-ui-engineering/SKILL.md",
    "skills/browser-testing-with-devtools/SKILL.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
