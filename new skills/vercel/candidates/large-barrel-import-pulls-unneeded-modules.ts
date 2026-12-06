import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Unregistered editorial candidate; integration review decides publication. */
const candidate = {
  "slug": "large-barrel-import-pulls-unneeded-modules",
  "name": "Large Barrel Import Pulls Unneeded Modules",
  "summary": "A broad package entry point forces bundling, development transformation, or runtime module initialization for many exports the application never uses.",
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
  "frameworks": [
    "react",
    "nextjs"
  ],
  "runtimes": [
    "browser"
  ],
  "ecosystems": [],
  "tools": [],
  "agentEnvironments": [],
  "problem": "Some icon/component utility barrels re-export large module graphs or are externalized in ways that prevent effective tree shaking. A small named import can then trigger disproportionate compiler work or cold-start imports.",
  "consequences": "Builds, hot reloads or cold starts may slow; shipped JavaScript can grow where tree shaking fails. Deep imports made without checking package exports can instead break type declarations or upgrades.",
  "detection": "Identify suspicious package-level imports on measured slow build or startup paths; inspect bundle analyzer, module trace, and bundler's actual tree-shaking/package-optimization behavior. Demonstrate unnecessary modules rather than flagging every index import.",
  "remediation": "Use supported package-import optimization, tree-shakable entry points, or documented typed subpath exports; compare dependency graphs, bundle size and build or cold-start timing after changes.",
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
