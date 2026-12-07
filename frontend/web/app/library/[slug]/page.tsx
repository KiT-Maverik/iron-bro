import { redirect } from 'next/navigation';

/** Legacy book URLs no longer have a stable slug-to-set mapping. */
export default function LegacyBookRedirect() {
    redirect('/sets');
}
