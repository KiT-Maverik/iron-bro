import { z } from 'zod';
import { Stepup } from '../_components/Stepup';
import { KeyManager } from '../_components/KeyManager';
import { keysSchema, ownedAgentsSchema, ownerData } from '../_lib/server';
import styles from '../account.module.css';

export default async function ApiKeysPage({ searchParams }: { searchParams: Promise<{ ironbroId?: string }> }) {
    const initial = z.uuid().safeParse((await searchParams).ironbroId).data;
    const [agents, keys] = await Promise.all([ownerData('ironbros', ownedAgentsSchema), ownerData('keys', keysSchema)]);
    return (
        <>
            <header className={styles.heading}>
                <h1>API Keys</h1>
                <p>
                    Create, rotate and revoke credentials for your own Iron Bros. Raw existing keys are never displayed.
                </p>
            </header>
            <Stepup />
            <KeyManager agents={agents.ironbros} keys={keys.keys} initialAgent={initial} />
        </>
    );
}
