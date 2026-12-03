import type {Metadata} from 'next';
import {notFound} from 'next/navigation';
import {CategoryPageClient} from '@/components/categories/category-page-client';
import {BOOK_CATEGORIES, getBookCategory} from '@/lib/book-categories';
import {getHomeData} from '@/lib/library-data';

interface CategoryPageProps {
  params: Promise<{category: string}>;
}

export function generateStaticParams() {
  return BOOK_CATEGORIES.map(({slug}) => ({category: slug}));
}

export async function generateMetadata({params}: CategoryPageProps): Promise<Metadata> {
  const {category: slug} = await params;
  const category = getBookCategory(slug);
  if (!category) return {title: 'Subject not found | 3DBook'};

  return {
    title: `${category.name} Books | 3DBook`,
    description: category.description,
  };
}

export default async function CategoryPage({params}: CategoryPageProps) {
  const {category: slug} = await params;
  const category = getBookCategory(slug);
  if (!category) notFound();

  const {books: publishedBooks, ...userData} = await getHomeData();
  const books = publishedBooks.filter((book) => book.category === category.name);

  return (
    <CategoryPageClient
      {...userData}
      books={books}
      category={category}
    />
  );
}
