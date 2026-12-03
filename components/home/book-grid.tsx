'use client';

import React, {useMemo, useState} from 'react';
import Link from 'next/link';
import {Search, BookPlus, X, ArrowRight} from 'lucide-react';
import type {Book, ReadingProgress, UserProfile} from '@/lib/books-data';
import {BOOK_CATEGORIES} from '@/lib/book-categories';
import {BookCard} from '@/components/home/book-card';

interface BookGridProps {
  books: Book[];
  user: UserProfile | null;
  bookmarkedIds: Set<string>;
  progressMap: Map<string, ReadingProgress>;
  onToggleBookmark: (book: Book) => void;
  onOpenRequestModal: () => void;
  authPromptBook: Book | null;
  onDismissAuthPrompt: () => void;
  initialCategory?: Book['category'];
  showCategoryTabs?: boolean;
  title?: string;
}

const CATEGORIES: Array<Book['category'] | 'All'> = [
  'All',
  ...BOOK_CATEGORIES.map(({name}) => name),
];

type SortMode = 'recent' | 'title-asc' | 'pages-desc';

export function BookGrid({
  books,
  bookmarkedIds,
  progressMap,
  onToggleBookmark,
  onOpenRequestModal,
  authPromptBook,
  onDismissAuthPrompt,
  initialCategory,
  showCategoryTabs = true,
  title = 'The catalogue',
}: BookGridProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory ?? 'All');
  const [sortMode, setSortMode] = useState<SortMode>('recent');

  const filteredBooks = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const matchingBooks = books.filter((book) => {
      if (book.visibility !== 'published') return false;
      if (selectedCategory !== 'All' && book.category !== selectedCategory) return false;
      if (!query) return true;
      return (
        book.title.toLowerCase().includes(query) ||
        book.author.toLowerCase().includes(query) ||
        book.category.toLowerCase().includes(query) ||
        book.description.toLowerCase().includes(query)
      );
    });

    return [...matchingBooks].sort((a, b) => {
      if (sortMode === 'title-asc') return a.title.localeCompare(b.title);
      if (sortMode === 'pages-desc') return b.page_count - a.page_count;
      return (
        new Date(b.published_at || b.created_at).getTime() -
        new Date(a.published_at || a.created_at).getTime()
      );
    });
  }, [books, searchQuery, selectedCategory, sortMode]);

  return (
    <section id="catalogue" className="bg-background py-14 sm:py-16 lg:py-20">
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-12">
        <div className="grid gap-7 border-b border-border pb-7 lg:grid-cols-[minmax(0,1fr)_minmax(440px,0.9fr)] lg:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent">
              The collection <span className="px-1 text-highlight">/</span>{' '}
              {filteredBooks.length} {filteredBooks.length === 1 ? 'volume' : 'volumes'}
            </p>
            <h2 className="mt-3 font-serif text-4xl font-medium leading-none tracking-[-0.03em] text-foreground sm:text-5xl">
              {title}
            </h2>
          </div>

          <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
            <div className="relative min-w-0">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-0 top-1/2 h-4 w-4 -translate-y-1/2 text-foreground/45"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Search title or author"
                aria-label="Search books by title, author, or category"
                className="w-full border-b border-border bg-transparent py-2 pl-6 pr-8 text-sm text-foreground placeholder:text-foreground/45 focus:border-accent focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-0 top-1/2 -translate-y-1/2 p-1 text-foreground/55 transition-colors hover:text-accent"
                >
                  <X aria-hidden="true" className="h-4 w-4" />
                </button>
              )}
            </div>

            <div className="flex items-end gap-4">
              <label className="flex min-w-0 flex-col gap-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-foreground/55">
                Order by
                <select
                  value={sortMode}
                  onChange={(event) => setSortMode(event.target.value as SortMode)}
                  aria-label="Sort published books"
                  className="max-w-[160px] cursor-pointer border-b border-border bg-transparent py-2 text-xs font-medium normal-case tracking-normal text-foreground focus:border-accent focus:outline-none"
                >
                  <option value="recent">Recently added</option>
                  <option value="title-asc">Title A–Z</option>
                  <option value="pages-desc">Page count</option>
                </select>
              </label>
              <button
                type="button"
                onClick={onOpenRequestModal}
                className="inline-flex min-h-9 shrink-0 items-center gap-2 border border-accent px-3 py-2 text-xs font-semibold text-accent transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                <BookPlus aria-hidden="true" className="h-3.5 w-3.5" />
                <span>Request a book</span>
              </button>
            </div>
          </div>
        </div>

        {showCategoryTabs && (
          <>
            <div
              id="categories"
              className="mt-6 flex items-center gap-5 overflow-x-auto border-b border-border"
              role="tablist"
              aria-label="Book categories"
            >
              {CATEGORIES.map((category) => {
                const active = selectedCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSelectedCategory(category)}
                    className={`shrink-0 border-b-2 px-0.5 pb-3 pt-1 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                      active
                        ? 'border-accent text-accent'
                        : 'border-transparent text-foreground/60 hover:text-foreground'
                    }`}
                  >
                    {category === 'All' ? 'All volumes' : category}
                  </button>
                );
              })}
            </div>
            <div className="mt-3 flex justify-end">
              <Link
                href="/categories"
                className="inline-flex items-center gap-2 text-xs font-medium text-foreground/65 transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
              >
                Subject index
                <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
              </Link>
            </div>
          </>
        )}

        {authPromptBook && (
          <div className="mt-6 flex flex-col items-start justify-between gap-4 border-y border-border py-4 sm:flex-row sm:items-center">
            <p className="text-sm leading-relaxed text-foreground/80">
              Sign in to save{' '}
              <span className="font-serif-display font-semibold italic">
                “{authPromptBook.title}”
              </span>{' '}
              and keep your reading position across sessions.
            </p>
            <div className="flex shrink-0 items-center gap-4">
              <Link
                href="/account"
                className="border-b border-accent pb-1 text-xs font-semibold text-accent transition-colors hover:text-foreground"
              >
                Sign in
              </Link>
              <button
                type="button"
                onClick={onDismissAuthPrompt}
                className="py-1 text-xs text-foreground/60 transition-colors hover:text-foreground"
              >
                Dismiss
              </button>
            </div>
          </div>
        )}

        {filteredBooks.length === 0 ? (
          <div className="mx-auto mt-14 max-w-xl border-y border-border py-12 text-center">
            <h3 className="font-serif text-2xl font-medium text-foreground">
              No matching books found
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-foreground/70">
              No published books match “{searchQuery || selectedCategory}”. Reset
              the filters or request a title for the collection.
            </p>
            <div className="mt-6 flex items-center justify-center gap-5">
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('All');
                }}
                className="border-b border-accent pb-1 text-xs font-semibold text-accent transition-colors hover:text-foreground"
              >
                Reset filters
              </button>
              <button
                type="button"
                onClick={onOpenRequestModal}
                className="border-b border-foreground/30 pb-1 text-xs font-semibold text-foreground transition-colors hover:border-accent hover:text-accent"
              >
                Request a book
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-9 grid grid-cols-1 gap-x-7 gap-y-12 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-8 lg:gap-y-14">
            {filteredBooks.map((book) => (
              <BookCard
                key={book.id}
                book={book}
                isBookmarked={bookmarkedIds.has(book.id)}
                readingProgressPage={progressMap.get(book.id)?.current_page}
                onToggleBookmark={onToggleBookmark}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
