'use client';

import Link from 'next/link';
import {ArrowDown, ArrowRight} from 'lucide-react';
import type {Book} from '@/lib/books-data';
import {BookCoverArt} from '@/components/home/book-cover-art';

interface HeroSectionProps {
  featuredBook: Book;
}

export function HeroSection({featuredBook}: HeroSectionProps) {
  return (
    <section
      id="hero"
      aria-labelledby="hero-title"
      className="border-b border-border bg-background"
    >
      <div className="mx-auto grid w-full max-w-[1320px] grid-cols-1 items-center gap-10 px-5 py-12 sm:px-8 sm:py-16 md:grid-cols-[minmax(0,1fr)_minmax(220px,0.56fr)] md:gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(280px,0.62fr)] lg:gap-20 lg:px-12 lg:py-20">
        <div>
          <p className="flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-accent">
            <span aria-hidden="true" className="h-px w-8 bg-highlight" />
            A digital reading room
          </p>
          <h1
            id="hero-title"
            className="mt-7 max-w-[11ch] text-balance font-serif text-6xl font-medium leading-[0.94] tracking-[-0.035em] text-foreground sm:text-7xl lg:text-8xl"
          >
            Books, with their pages back.
          </h1>
          <p className="mt-6 max-w-lg text-base leading-relaxed text-foreground/75 sm:text-lg">
            A home for books worth reading slowly: archival editions, thoughtful
            monographs, and page-turning digital volumes.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-3">
            <a
              href="#catalogue"
              className="inline-flex items-center gap-2 border-b border-accent py-2 text-sm font-semibold text-accent transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
            >
              Browse the collection
              <ArrowDown aria-hidden="true" className="h-4 w-4" />
            </a>
            <Link
              href="/categories"
              className="inline-flex items-center gap-2 py-2 text-sm font-medium text-foreground/75 transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
            >
              Find a subject
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
          </div>
          <p className="mt-12 max-w-md border-t border-border pt-4 text-xs leading-relaxed text-foreground/65">
            Each edition opens as an interactive book, made for turning one page
            at a time.
          </p>
        </div>

        <div className="mx-auto w-full max-w-[280px] lg:mr-10">
          <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-foreground/60">
            On the shelf
          </p>
          <Link
            href={`/read/${featuredBook.slug}`}
            aria-label={`Read ${featuredBook.title}`}
            className="group block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
          >
            <div className="origin-bottom -rotate-1 border border-foreground/10 shadow-[12px_12px_0_rgba(36,40,32,0.08)] transition-transform duration-500 group-hover:rotate-0">
              <BookCoverArt book={featuredBook} />
            </div>
            <div className="mt-5 flex items-start justify-between gap-4 border-t border-border pt-3 text-xs">
              <span className="font-medium text-foreground">
                {featuredBook.category}
              </span>
              <span className="font-mono-tabular text-foreground/65">
                {featuredBook.accession_number}
              </span>
            </div>
          </Link>
        </div>
      </div>
    </section>
  );
}
