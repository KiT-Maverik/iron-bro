import { notFound, redirect } from 'next/navigation';
export const dynamic = 'force-dynamic';

/** Old email-step links return to the durable registration stepper. */
export default async function LegacyVerify({
    params,
}: {
    params: Promise<{ token: string }>;
}) {
    const { token } = await params;
    if (!/^ibclaim_[A-Za-z0-9_-]{43}$/.test(token)) notFound();
    redirect('/claim/' + encodeURIComponent(token));
}
