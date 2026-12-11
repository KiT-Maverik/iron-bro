import { getOwner } from '../_lib/server';
import { PasswordSettings } from '../_components/PasswordSettings';
import { AccountEmailSettings } from '../_components/AccountEmailSettings';

export default async function AccountSecurityPage() {
    const owner = await getOwner();
    return (
        <>
            <AccountEmailSettings email={owner.email} />
            <PasswordSettings hasPassword={owner.hasPassword} />
        </>
    );
}
