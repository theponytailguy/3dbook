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
    <section className="mx-auto w-full max-w-[1320px] px-5 py-12 sm:px-8 sm:py-16 lg:px-12 lg:py-20">
      <div className="max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">
          The reading room / subject index
        </p>
        <h1 className="mt-4 text-balance font-serif text-5xl font-medium leading-none tracking-[-0.03em] text-foreground sm:text-6xl">
          Find your way in.
        </h1>
        <p className="mt-5 max-w-xl text-sm leading-relaxed text-foreground/70 sm:text-base">
          A field guide to the collection: browse by discipline, then open a
          volume and take your time with it.
        </p>
      </div>

      <div className="mt-12 border-t border-border">
        {BOOK_CATEGORIES.map((category) => {
          const count = books.filter(
            (book) => book.visibility === 'published' && book.category === category.name
          ).length;

          return (
            <Link
              key={category.slug}
              href={`/categories/${category.slug}`}
              className="group flex items-center gap-4 border-b border-border py-5 transition-colors hover:bg-foreground/[0.025] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:gap-7 sm:py-6"
            >
              <div className="relative h-24 w-28 shrink-0 overflow-hidden border border-border sm:h-28 sm:w-40">
                <Image
                  src={category.coverImage}
                  alt=""
                  fill
                  sizes="(max-width: 640px) 112px, 160px"
                  className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                />
              </div>
              <div className="min-w-0 flex-1 py-1">
                <h2 className="font-serif text-2xl font-medium leading-tight tracking-[-0.02em] text-foreground transition-colors group-hover:text-accent sm:text-3xl">
                  {category.name}
                </h2>
                <p className="mt-1.5 max-w-2xl text-xs leading-relaxed text-foreground/70 sm:text-sm">
                  {category.description}
                </p>
                <p className="mt-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-foreground/55 sm:hidden">
                  {count} {count === 1 ? 'volume' : 'volumes'}
                </p>
              </div>
              <div className="hidden shrink-0 items-center gap-5 text-xs text-foreground/60 sm:flex">
                <span>{count} {count === 1 ? 'volume' : 'volumes'}</span>
                <ArrowRight
                  aria-hidden="true"
                  className="h-4 w-4 transition-transform group-hover:translate-x-1 group-hover:text-accent"
                />
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
