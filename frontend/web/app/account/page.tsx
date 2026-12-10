import { AccountOverview } from './_components/AccountOverview';
import { accountAccessSchema, ownerData } from './_lib/server';

export default async function AccountPage() {
    const access = await ownerData('access', accountAccessSchema);
    return <AccountOverview initial={access} />;
}
