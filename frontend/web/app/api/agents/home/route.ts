import { homePageContent } from '../../../../content/home.content';

// Public, static and data-only. It shares its source with the human homepage.
export const dynamic = 'force-static';

export function GET() {
    return Response.json(homePageContent);
}
