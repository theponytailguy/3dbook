import Link from 'next/link';
import {ArrowLeft} from 'lucide-react';
import type {BookCategoryDefinition} from '@/lib/book-categories';

interface CategoryIntroductionProps {
  category: BookCategoryDefinition;
  volumeCount: number;
}

export function CategoryIntroduction({category, volumeCount}: CategoryIntroductionProps) {
  return (
    <section className="border-b border-stone-200 bg-[#F5F2EA]">
      <div className="mx-auto flex w-full max-w-[1240px] flex-col gap-8 px-6 py-12 sm:py-16 lg:px-10">
        <Link
          href="/categories"
          className="inline-flex w-fit items-center gap-2 text-sm font-medium text-stone-600 transition-colors hover:text-stone-900 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1E3A8A]"
        >
          <ArrowLeft aria-hidden="true" className="h-4 w-4" />
          All subjects
        </Link>

        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div className="max-w-3xl">
            <p className="font-mono-tabular text-xs uppercase tracking-[0.16em] text-stone-500">
              3DBook · Subject collection
            </p>
            <h1 className="mt-3 text-balance font-serif-display text-4xl font-semibold tracking-tight text-stone-900 sm:text-5xl lg:text-6xl">
              {category.name}
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-stone-600 sm:text-base">
              {category.description}
            </p>
          </div>
          <p className="shrink-0 font-mono-tabular text-sm text-stone-600">
            {volumeCount} published {volumeCount === 1 ? 'volume' : 'volumes'}
          </p>
        </div>
      </div>
    </section>
  );
}
