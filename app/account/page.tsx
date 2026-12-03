import {AccountClient} from '@/components/account/account-client';
import {getAccountData} from '@/lib/library-data';

export default async function AccountPage() {
  const data = await getAccountData();
  return <AccountClient {...data} />;
}
