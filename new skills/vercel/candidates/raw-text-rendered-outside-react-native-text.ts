import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Unregistered editorial candidate; integration review decides publication. */
const candidate = {
  "slug": "raw-text-rendered-outside-react-native-text",
  "name": "Raw Text Rendered Outside React Native Text",
  "summary": "A React Native View-like component receives a raw text child that its renderer cannot host.",
  "source": "ai",
  "category": "CRS",
  "areas": [
    "mobile"
  ],
  "architectureStyles": [],
  "languages": [
    "typescript",
    "javascript"
  ],
  "frameworks": [
    "react-native"
  ],
  "runtimes": [],
  "ecosystems": [],
  "tools": [],
  "agentEnvironments": [],
  "problem": "React Native requires textual content to be placed within a Text component. Literal strings or expressions inserted directly into View containers can trigger a runtime render error.",
  "consequences": "The affected screen may crash or fail to render when that branch mounts; conditional tests can miss it if they never exercise the text-producing path.",
  "detection": "Inspect JSX children under View and custom wrappers that render to View, including fragment and conditional branches. Render representative nonempty values on a device or test renderer and check for the text-hosting error.",
  "recommendations": "Wrap intended text in React Native Text and use dedicated text variants where typography is shared. For conditional fragments, return null for absent text and verify all branches render.",
  "exceptions": "A custom component already provides Text as its host, or the child is a React element rather than a raw string, is not a violation.",
  "supportingPublications": [
    "vercel-agent-skill-react-native-skills"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "vercel-labs/agent-skills",
  "commit": "5a37a6329fbad3666c3207392a6a7c0110e92efb",
  "sourcePaths": [
    "skills/react-native-skills/rules/rendering-text-in-text-component.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
