import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Unregistered editorial candidate; integration review decides publication. */
const candidate = {
  "slug": "large-barrel-import-pulls-unneeded-modules",
  "name": "Large Barrel Import Pulls Unneeded Modules",
  "summary": "A package-level re-export import causes measurable excess compilation, bundle inclusion or server module initialization beyond the symbols a code path actually uses.",
  "source": "ai",
  "category": "PRF",
  "areas": [
    "frontend",
    "dependencies"
  ],
  "architectureStyles": [],
  "languages": [
    "typescript",
    "javascript"
  ],
  "frameworks": [],
  "runtimes": [],
  "ecosystems": [],
  "tools": [],
  "agentEnvironments": [],
  "problem": "A package barrel can re-export thousands of modules or cause side-effectful imports. Depending on bundler configuration, tree-shaking, package optimization and externalization, importing a few symbols may nevertheless traverse or initialize much of the graph. A barrel's existence alone is not proof of a performance defect.",
  "consequences": "Builds, hot reloads or cold starts may slow; shipped JavaScript can grow where tree shaking fails. Deep imports made without checking package exports can instead break type declarations or upgrades.",
  "detection": "Inspect import traces, production bundle analyzer output and actual startup/build timings for a measured slow entry point. Check whether the bundler already transforms named imports or eliminates unused exports, and whether a proposed deep path is an officially supported typed export. Provide a before/after module count or byte/latency delta.",
  "recommendations": "Prefer officially supported tree-shakeable entrypoints, bundle/package import optimization or documented subpath imports with working type declarations. Avoid private deep imports or broad refactors for imperceptible gains. Confirm production behavior, type checking, bundle graph and build/cold-start timing.",
  "exceptions": "A barrel is small, side-effect-free, effectively tree-shaken or intentionally part of a public API; unsupported private deep paths are not a safe fix.",
  "supportingPublications": [
    "vercel-agent-skill-react-best-practices"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "vercel-labs/agent-skills",
  "commit": "5a37a6329fbad3666c3207392a6a7c0110e92efb",
  "sourcePaths": [
    "skills/react-best-practices/rules/bundle-barrel-imports.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
