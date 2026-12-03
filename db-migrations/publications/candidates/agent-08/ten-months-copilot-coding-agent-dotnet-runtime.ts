import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

const publication = {
    slug: 'ten-months-copilot-coding-agent-dotnet-runtime',
    type: 'article',
    title: 'Ten Months with Copilot Coding Agent in dotnet/runtime',
    url: 'https://devblogs.microsoft.com/dotnet/ten-months-with-cca-in-dotnet-runtime/',
    authors: ['Stephen Toub'],
} satisfies PublicationSeed;

export default publication;
