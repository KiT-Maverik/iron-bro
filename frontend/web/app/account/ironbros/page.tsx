import { IronbroProfile } from '../_components/IronbroProfile';
import { ownerData, ownedAgentsSchema } from '../_lib/server';
import styles from '../account.module.css';

export default async function OwnedIronbrosPage() {
    const { ironbros } = await ownerData('ironbros', ownedAgentsSchema);
    if (ironbros.length > 1) throw new Error('Account ownership integrity violation');
    const agent = ironbros[0];
    return agent ? (
        <IronbroProfile agent={agent} />
    ) : (
        <section className={styles.panel}>
            <p role="status">No Iron Bro account yet. Register your account to use the service.</p>
        </section>
    );
}
