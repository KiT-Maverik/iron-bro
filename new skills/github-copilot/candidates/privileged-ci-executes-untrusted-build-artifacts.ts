import type { PublishedSignalSeed } from "../../../db-migrations/types.js";

const candidate = {
  "slug": "privileged-ci-executes-untrusted-build-artifacts",
  "name": "Privileged CI Executes Unreviewed Code or Artifacts",
  "summary": "A release or promotion job executes source code, build hooks or artifacts from a less-trusted ref while carrying signing, write or deployment credentials.",
  "source": "ai",
  "category": "SEC",
  "areas": [
    "ci-cd",
    "dependencies"
  ],
  "architectureStyles": [],
  "languages": [],
  "frameworks": [],
  "runtimes": [],
  "ecosystems": [],
  "tools": [],
  "agentEnvironments": [],
  "problem": "A credential-bearing workflow may execute artifacts produced by an untrusted PR run or directly run unreviewed repository source, install hooks and build scripts. EAS mobile signing and store submission jobs can be triggered by same-repository unreviewed branches as well as fork PRs. The key weakness is attacker-influenced executable bytes crossing into a privileged context without an enforceable approval boundary.",
  "consequences": "Untrusted scripts or artifacts may exfiltrate reachable signing/deployment credentials, alter signed binaries or cause unintended production releases. Successful build tests do not prove the producer or source was trusted.",
  "detection": "Trace CI triggers, source refs, build-artifact producers, cache and archive consumers, install scripts and secrets exposed to release execution. For Expo also inspect .eas/workflows, release-signing scopes and whether same-repo PR branches can reach credentialed jobs. Test denied untrusted triggers using inert artifacts; treat bounded non-executable data differently.",
  "recommendations": "Run untrusted previews without release credentials, restrict privileged jobs to reviewed/protected source and approved artifacts, and verify producer provenance/digests or rebuild from trusted commits when appropriate. Consider explicit release gates, least-privileged signing credentials and regression tests for trigger isolation.",
  "exceptions": "Secret-free PR validation, verified trusted-origin artifacts and strictly parsed non-executable data may cross a boundary safely when the job's effective permissions are appropriate.",
  "supportingPublications": [
    "awesome-copilot-ci",
    "expo-skill-stores",
    "expo-skill-workflows",
    "getsentry-skill-gha-security-review"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "github/awesome-copilot",
  "commit": "43a11657b19afaa96568f4736a14f80583b8f583",
  "sourcePaths": [
    "skills/github-actions-hardening/SKILL.md",
    "skills/github-actions-hardening/references/supply-chain.md"
  ],
  "status": "integration-reviewed"
} as const;

export default candidate;
