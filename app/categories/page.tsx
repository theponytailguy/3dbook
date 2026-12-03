import type {Metadata} from 'next';
import {CategoryDirectory} from '@/components/categories/category-directory';
import {SiteHeader} from '@/components/navigation/site-header';
import {SiteFooter} from '@/components/navigation/site-footer';
import {getHomeData} from '@/lib/library-data';

export const metadata: Metadata = {
  title: 'Browse Subjects | 3DBook',
  description:
    'Explore the 3DBook digital reading room by subject, from architecture and natural history to science and cartography.',
};

export default async function CategoriesPage() {
  const {books, user} = await getHomeData();

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <SiteHeader user={user} />
      <main className="flex-1">
        <CategoryDirectory books={books} />
      </main>
      <SiteFooter />
    </div>
  );
}
