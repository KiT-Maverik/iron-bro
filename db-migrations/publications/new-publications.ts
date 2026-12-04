import type { PublicationSeed } from '../../shared/db/src/schemas/publication.schema.js';

export const newPublicationSeeds = [
    {
        slug: 'react-reference-component-error-boundaries',
        type: 'article',
        title: 'React — Component: Catching rendering errors with an Error Boundary',
        url: 'https://react.dev/reference/react/Component#catching-rendering-errors-with-an-error-boundary',
    },
    {
        slug: 'nextjs-docs-app-error-handling',
        type: 'article',
        title: 'Next.js — Error Handling',
        url: 'https://nextjs.org/docs/app/getting-started/error-handling',
    },
] as const satisfies readonly PublicationSeed[];
