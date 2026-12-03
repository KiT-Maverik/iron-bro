import { aboutContent } from '../../../../content/about.content';

// Public, static and data-only. It shares its source with /about.
export const dynamic = 'force-static';

export function GET() {
    return Response.json(aboutContent);
}
