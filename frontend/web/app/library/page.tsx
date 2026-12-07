import { permanentRedirect } from 'next/navigation';

/** The standalone engineering library was replaced by curated Signal Sets. */
export default function LegacyLibraryPage() {
    permanentRedirect('/sets');
}
