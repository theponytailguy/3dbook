import Image from 'next/image';
import Link from 'next/link';
import {ArrowLeft} from 'lucide-react';
import type {BookCategoryDefinition} from '@/lib/book-categories';

interface CategoryIntroductionProps {
  category: BookCategoryDefinition;
  volumeCount: number;
}

export function CategoryIntroduction({category, volumeCount}: CategoryIntroductionProps) {
  return (
    <section className="border-b border-border bg-background">
      <div className="mx-auto grid w-full max-w-[1320px] grid-cols-1 items-center gap-9 px-5 py-10 sm:px-8 sm:py-14 md:grid-cols-[minmax(0,0.9fr)_minmax(300px,1fr)] md:gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(320px,0.72fr)] lg:gap-16 lg:px-12 lg:py-16">
        <div>
          <Link
            href="/categories"
            className="inline-flex w-fit items-center gap-2 text-xs font-medium text-foreground/65 transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
          >
            <ArrowLeft aria-hidden="true" className="h-4 w-4" />
            Subject index
          </Link>
          <p className="mt-8 text-xs font-semibold uppercase tracking-[0.18em] text-accent">
            Subject collection
          </p>
          <h1 className="mt-3 text-balance font-serif text-5xl font-medium leading-none tracking-[-0.03em] text-foreground sm:text-6xl lg:text-7xl">
            {category.name}
          </h1>
          <p className="mt-5 max-w-xl text-sm leading-relaxed text-foreground/70 sm:text-base">
            {category.description}
          </p>
          <p className="mt-6 border-t border-border pt-3 text-xs font-medium text-foreground/65">
            {volumeCount} published {volumeCount === 1 ? 'volume' : 'volumes'}
          </p>
        </div>

        <figure className="w-full">
          <div className="relative aspect-[16/10] overflow-hidden border border-border">
            <Image
              src={category.coverImage}
              alt=""
              fill
              sizes="(max-width: 1024px) 100vw, 48vw"
              className="object-cover"
              priority
            />
          </div>
          <figcaption className="mt-2 flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.14em] text-foreground/55">
            <span>Collection plate</span>
            <span>{category.name}</span>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
