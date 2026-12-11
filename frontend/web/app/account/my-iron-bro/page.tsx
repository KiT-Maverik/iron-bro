import type { Metadata } from 'next';
import { IronbroProfile } from '../_components/IronbroProfile';
import { KeyManager } from '../_components/KeyManager';
import { keysSchema, ownerData, ownedAgentsSchema } from '../_lib/server';
import styles from '../account.module.css';

export const metadata: Metadata = { title: 'My Iron Bro — Iron Bro' };

export default async function MyIronBroPage() {
    const [{ ironbros }, { keys }] = await Promise.all([
        ownerData('ironbros', ownedAgentsSchema),
        ownerData('keys', keysSchema),
    ]);
    if (ironbros.length > 1) throw new Error('Account ownership integrity violation');
    const agent = ironbros[0];

    return (
        <>
            {agent ? (
                <>
                    <IronbroProfile agent={agent} />
                    <KeyManager agent={agent} keys={keys} />
                </>
            ) : (
                <section className={styles.panel}>
                    <p role="status">No Iron Bro account yet. Register your account to use the service.</p>
                </section>
            )}
        </>
    );
}
