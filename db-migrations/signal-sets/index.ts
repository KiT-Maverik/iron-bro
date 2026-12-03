import type { SignalSet_Insert } from '../../shared/db/src/tables/signalSet.table.js';

import setAPhilosophyOfSoftwareDesign from './a-philosophy-of-software-design.js';
import setAntipatterns1998 from './antipatterns-1998.js';
import setCleanArchitecture from './clean-architecture.js';
import setCleanCode1e from './clean-code-1e.js';
import setCleanCode2e from './clean-code-2e.js';
import setCodeComplete2e from './code-complete-2e.js';
import setCompanyAirbnb from './company-airbnb.js';
import setCompanyAmazonAws from './company-amazon-aws.js';
import setCompanyAnthropic from './company-anthropic.js';
import setCompanyCloudflare from './company-cloudflare.js';
import setCompanyCohere from './company-cohere.js';
import setCompanyDatabricks from './company-databricks.js';
import setCompanyDropbox from './company-dropbox.js';
import setCompanyGithub from './company-github.js';
import setCompanyGitlab from './company-gitlab.js';
import setCompanyGoogle from './company-google.js';
import setCompanyHuggingFace from './company-hugging-face.js';
import setCompanyIbm from './company-ibm.js';
import setCompanyJetbrains from './company-jetbrains.js';
import setCompanyMeta from './company-meta.js';
import setCompanyMicrosoft from './company-microsoft.js';
import setCompanyMistralAi from './company-mistral-ai.js';
import setCompanyNetflix from './company-netflix.js';
import setCompanyNvidia from './company-nvidia.js';
import setCompanyOpenai from './company-openai.js';
import setCompanyPlanetscale from './company-planetscale.js';
import setCompanyPrisma from './company-prisma.js';
import setCompanySalesforce from './company-salesforce.js';
import setCompanyShopify from './company-shopify.js';
import setCompanySpotify from './company-spotify.js';
import setCompanyStripe from './company-stripe.js';
import setCompanyThoughtworks from './company-thoughtworks.js';
import setCompanyUber from './company-uber.js';
import setCompanyVercel from './company-vercel.js';
import setCompanyZalando from './company-zalando.js';
import setDependencyInjectionPrinciplesPracticesPatterns from './dependency-injection-principles-practices-patterns.js';
import setDesigningDataIntensiveApplications from './designing-data-intensive-applications.js';
import setEffectiveTypescript2e from './effective-typescript-2e.js';
import setMicroservicesAntipatternsPitfalls from './microservices-antipatterns-pitfalls.js';
import setRefactoringDatabases from './refactoring-databases.js';
import setReleaseIt1e from './release-it-1e.js';
import setSecureByDesign from './secure-by-design.js';
import setSoftwareArchitecturePatterns from './software-architecture-patterns.js';
import setSoftwareEngineeringAtGoogle from './software-engineering-at-google.js';
import setSourceOwaspAgenticTop102026 from './source-owasp-agentic-top-10-2026.js';
import setSourceOwaspAisvs10 from './source-owasp-aisvs-1-0.js';
import setSourceOwaspApiSecurityTop102023 from './source-owasp-api-security-top-10-2023.js';
import setSourceOwaspMcpSecurityCheatSheet from './source-owasp-mcp-security-cheat-sheet.js';
import setSourceOwaspRagSecurityCheatSheet from './source-owasp-rag-security-cheat-sheet.js';
import setSourceWcag from './source-wcag.js';
import setSqlAntipatterns from './sql-antipatterns.js';
import setTheCleanCoder from './the-clean-coder.js';
import setUnclebobSignals from './unclebob-signals.js';
import setUnitTestingPrinciplesPracticesPatterns from './unit-testing-principles-practices-patterns.js';
import setWorkingEffectivelyWithLegacyCode from './working-effectively-with-legacy-code.js';
import setXunitTestPatterns from './xunit-test-patterns.js';
import setYourCodeAsACrimeScene from './your-code-as-a-crime-scene.js';

/**
 * Stable editorial slug -> existing Signal Set UUID mapping.
 *
 * IDs are already committed to the individual Signal Set seeds; do NOT replace
 * them with temporary numbers or generate new IDs during import. A seed author
 * stores only a SignalSetSlug, never a generated published signal UUID.
 * The eventual importer resolves slug -> UUID using this index and assigns
 * the newly inserted signal's DB-generated UUID to the matched set.
 *
 * Add every new signal-set seed here when it is introduced. Do not use file
 * names, signal categories or author's employer as evidence of membership.
 */
export const signalSetIndex = {
    'a-philosophy-of-software-design': setAPhilosophyOfSoftwareDesign.id,
    'antipatterns-1998': setAntipatterns1998.id,
    'clean-architecture': setCleanArchitecture.id,
    'clean-code-1e': setCleanCode1e.id,
    'clean-code-2e': setCleanCode2e.id,
    'code-complete-2e': setCodeComplete2e.id,
    'company-airbnb': setCompanyAirbnb.id,
    'company-amazon-aws': setCompanyAmazonAws.id,
    'company-anthropic': setCompanyAnthropic.id,
    'company-cloudflare': setCompanyCloudflare.id,
    'company-cohere': setCompanyCohere.id,
    'company-databricks': setCompanyDatabricks.id,
    'company-dropbox': setCompanyDropbox.id,
    'company-github': setCompanyGithub.id,
    'company-gitlab': setCompanyGitlab.id,
    'company-google': setCompanyGoogle.id,
    'company-hugging-face': setCompanyHuggingFace.id,
    'company-ibm': setCompanyIbm.id,
    'company-jetbrains': setCompanyJetbrains.id,
    'company-meta': setCompanyMeta.id,
    'company-microsoft': setCompanyMicrosoft.id,
    'company-mistral-ai': setCompanyMistralAi.id,
    'company-netflix': setCompanyNetflix.id,
    'company-nvidia': setCompanyNvidia.id,
    'company-openai': setCompanyOpenai.id,
    'company-planetscale': setCompanyPlanetscale.id,
    'company-prisma': setCompanyPrisma.id,
    'company-salesforce': setCompanySalesforce.id,
    'company-shopify': setCompanyShopify.id,
    'company-spotify': setCompanySpotify.id,
    'company-stripe': setCompanyStripe.id,
    'company-thoughtworks': setCompanyThoughtworks.id,
    'company-uber': setCompanyUber.id,
    'company-vercel': setCompanyVercel.id,
    'company-zalando': setCompanyZalando.id,
    'dependency-injection-principles-practices-patterns': setDependencyInjectionPrinciplesPracticesPatterns.id,
    'designing-data-intensive-applications': setDesigningDataIntensiveApplications.id,
    'effective-typescript-2e': setEffectiveTypescript2e.id,
    'microservices-antipatterns-pitfalls': setMicroservicesAntipatternsPitfalls.id,
    'refactoring-databases': setRefactoringDatabases.id,
    'release-it-1e': setReleaseIt1e.id,
    'secure-by-design': setSecureByDesign.id,
    'software-architecture-patterns': setSoftwareArchitecturePatterns.id,
    'software-engineering-at-google': setSoftwareEngineeringAtGoogle.id,
    'source-owasp-agentic-top-10-2026': setSourceOwaspAgenticTop102026.id,
    'source-owasp-aisvs-1-0': setSourceOwaspAisvs10.id,
    'source-owasp-api-security-top-10-2023': setSourceOwaspApiSecurityTop102023.id,
    'source-owasp-mcp-security-cheat-sheet': setSourceOwaspMcpSecurityCheatSheet.id,
    'source-owasp-rag-security-cheat-sheet': setSourceOwaspRagSecurityCheatSheet.id,
    'source-wcag': setSourceWcag.id,
    'sql-antipatterns': setSqlAntipatterns.id,
    'the-clean-coder': setTheCleanCoder.id,
    'unclebob-signals': setUnclebobSignals.id,
    'unit-testing-principles-practices-patterns': setUnitTestingPrinciplesPracticesPatterns.id,
    'working-effectively-with-legacy-code': setWorkingEffectivelyWithLegacyCode.id,
    'xunit-test-patterns': setXunitTestPatterns.id,
    'your-code-as-a-crime-scene': setYourCodeAsACrimeScene.id,
} as const satisfies Record<string, SignalSet_Insert['id']>;

export type SignalSetSlug = keyof typeof signalSetIndex;
