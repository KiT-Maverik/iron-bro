import { Stepup } from '../_components/Stepup';
import { KeyManager } from '../_components/KeyManager';
import { keysSchema, ownedAgentsSchema, ownerData } from '../_lib/server';
import styles from '../account.module.css';

export default async function ApiKeysPage() {
    const [accounts, keys] = await Promise.all([
        ownerData('ironbros', ownedAgentsSchema),
        ownerData('keys', keysSchema),
    ]);
    if (accounts.ironbros.length > 1) throw new Error('Account ownership integrity violation');
    return (
        <>
            <header className={styles.heading}>
                <h1>API Keys</h1>
                <p>
                    Create, rotate and revoke independent credentials for your Iron Bro account. Any number of external
                    clients can connect; existing raw keys are never displayed.
                </p>
            </header>
            <Stepup />
            <KeyManager agent={accounts.ironbros[0]} keys={keys.keys} />
        </>
    );
}
