import { redirect } from 'next/navigation';

// Keep existing bookmarked links working after the account UI route rename.
export default function LegacyOwnedIronbrosPage() {
    redirect('/account/my-iron-bro');
}
