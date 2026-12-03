import Image from 'next/image';
import Link from 'next/link';
import {ArrowRight} from 'lucide-react';
import type {Book} from '@/lib/books-data';
import {BOOK_CATEGORIES} from '@/lib/book-categories';

interface CategoryDirectoryProps {
  books: Book[];
}

export function CategoryDirectory({books}: CategoryDirectoryProps) {
  return (
    <section className="mx-auto w-full max-w-[1240px] px-6 py-14 sm:py-20 lg:px-10">
      <div className="max-w-2xl">
        <p className="font-mono-tabular text-xs uppercase tracking-[0.16em] text-stone-500">
          The reading room · Subject index
        </p>
        <h1 className="mt-3 text-balance font-serif-display text-4xl font-semibold tracking-tight text-stone-900 sm:text-5xl">
          Browse by subject
        </h1>
        <p className="mt-4 max-w-xl text-sm leading-relaxed text-stone-600 sm:text-base">
          Explore the collection through its subjects. Each section gathers published
          volumes around a shared field of study.
        </p>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {BOOK_CATEGORIES.map((category) => {
          const count = books.filter(
            (book) => book.visibility === 'published' && book.category === category.name
          ).length;

          return (
            <Link
              key={category.slug}
              href={`/categories/${category.slug}`}
              className="group flex min-h-full flex-col overflow-hidden border border-stone-200 bg-white transition-colors hover:border-stone-400 hover:bg-stone-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A8A]"
            >
              <div className="relative aspect-[16/9] w-full overflow-hidden border-b border-stone-200 bg-stone-100">
                <Image
                  src={category.coverImage}
                  alt=""
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
              </div>
              <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
                <div>
                  <div className="flex items-start justify-between gap-4">
                    <h2 className="font-serif-display text-2xl font-semibold text-stone-900">
                      {category.name}
                    </h2>
                    <span className="shrink-0 rounded-full border border-stone-200 px-2.5 py-1 font-mono-tabular text-[11px] text-stone-600">
                      {count} {count === 1 ? 'volume' : 'volumes'}
                    </span>
                  </div>
                  <p className="mt-3 max-w-sm text-sm leading-relaxed text-stone-600">
                    {category.description}
                  </p>
                </div>
                <span className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-stone-800">
                  Explore subject
                  <ArrowRight
                    aria-hidden="true"
                    className="h-4 w-4 transition-transform group-hover:translate-x-1"
                  />
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
