import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Source-specific bibliography candidate; integrator approves canonical identity. */
const publication = {
    slug: "microsoft-copilot-dotnet-runtime-ten-months",
    type: 'article',
    title: "Ten Months with Copilot Coding Agent in dotnet/runtime",
    url: "https://devblogs.microsoft.com/dotnet/ten-months-with-cca-in-dotnet-runtime/",
    year: 2026,
} satisfies PublicationSeed;

export default publication;
