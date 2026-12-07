import { redirect } from 'next/navigation';

/** Legacy library URL: books are now discoverable through curated signal sets. */
export default function LibraryRedirect() {
    redirect('/sets');
}
