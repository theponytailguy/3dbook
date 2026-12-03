'use client';

import Link from 'next/link';
import {ArrowRight, Bookmark, ExternalLink} from 'lucide-react';
import type {Book} from '@/lib/books-data';
import {BookCoverArt} from '@/components/home/book-cover-art';

interface BookCardProps {
  book: Book;
  isBookmarked: boolean;
  readingProgressPage?: number;
  onToggleBookmark: (book: Book) => void;
}

export function BookCard({
  book,
  isBookmarked,
  readingProgressPage,
  onToggleBookmark,
}: BookCardProps) {
  return (
    <article className="group flex min-w-0 flex-col">
      <Link
        href={`/read/${book.slug}`}
        aria-label={`Open ${book.title}`}
        className="block overflow-hidden border border-border focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-accent"
      >
        <div className="transition-transform duration-500 group-hover:scale-[1.018]">
          <BookCoverArt book={book} />
        </div>
      </Link>

      <div className="mt-4 flex items-center gap-2 truncate text-[10px] font-semibold uppercase tracking-[0.11em] text-foreground/55">
        <span>{book.category}</span>
        <span aria-hidden="true" className="text-highlight">/</span>
        <span className="font-mono-tabular">{book.page_count} pp.</span>
      </div>

      <h3 className="mt-2 line-clamp-2 font-serif text-2xl font-medium leading-[1.02] tracking-[-0.02em] text-foreground">
        <Link href={`/read/${book.slug}`} className="transition-colors hover:text-accent">
          {book.title}
        </Link>
      </h3>
      <p className="mt-1 text-xs text-foreground/65">{book.author}</p>

      {readingProgressPage && readingProgressPage > 1 ? (
        <p className="mt-3 text-xs text-accent">
          Last read: page {readingProgressPage} of {book.page_count}
        </p>
      ) : book.embed_url ? (
        <p className="mt-3 flex items-center gap-1.5 text-xs text-foreground/60">
          <ExternalLink aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">External 3D edition</span>
        </p>
      ) : (
        <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-foreground/65">
          {book.description}
        </p>
      )}

      <div className="mt-auto flex items-center justify-between gap-3 border-t border-border pt-4">
        <Link
          href={`/read/${book.slug}`}
          className="inline-flex items-center gap-2 text-xs font-semibold text-accent transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
        >
          {readingProgressPage && readingProgressPage > 1
            ? `Continue at page ${readingProgressPage}`
            : 'Open this volume'}
          <ArrowRight aria-hidden="true" className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
        </Link>
        <button
          type="button"
          onClick={() => onToggleBookmark(book)}
          aria-label={
            isBookmarked
              ? `Remove ${book.title} from bookmarks`
              : `Bookmark ${book.title}`
          }
          title={isBookmarked ? 'Saved in library' : 'Save to library'}
          className={`shrink-0 p-2 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
            isBookmarked
              ? 'text-accent'
              : 'text-foreground/50 hover:text-accent'
          }`}
        >
          <Bookmark
            aria-hidden="true"
            className="h-4 w-4"
            fill={isBookmarked ? 'currentColor' : 'none'}
          />
        </button>
      </div>
    </article>
  );
}
