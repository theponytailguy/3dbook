import {BookReaderClient} from '@/components/reader/book-reader-client';
import {getReaderData} from '@/lib/library-data';

export default async function BookReadingPage({
  params,
}: {
  params: Promise<{slug: string}>;
}) {
  const {slug} = await params;
  const data = await getReaderData(slug);
  return <BookReaderClient key={slug} {...data} slug={slug} />;
}
