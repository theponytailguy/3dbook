import {HomeClient} from '@/components/home/home-client';
import {getHomeData} from '@/lib/library-data';

export default async function HomePage() {
  const data = await getHomeData();
  return <HomeClient {...data} />;
}
