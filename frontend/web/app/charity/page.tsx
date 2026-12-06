import { permanentRedirect } from 'next/navigation';

/** Keep existing bookmarks and search links pointing at the canonical Build for Good page. */
export default function LegacyCharityRedirect() {
    permanentRedirect('/build-for-good');
}
