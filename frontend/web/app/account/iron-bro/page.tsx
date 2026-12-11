import { redirect } from 'next/navigation';

// Preserve links to the previous account route.
export default function LegacyIronBroPage() {
    redirect('/account/my-iron-bro');
}
