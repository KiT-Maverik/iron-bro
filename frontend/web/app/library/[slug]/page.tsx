import { permanentRedirect } from 'next/navigation';

/** Old book slugs cannot be mapped after removing legacy book metadata. */
export default function LegacyBookPage() {
    permanentRedirect('/sets');
}
