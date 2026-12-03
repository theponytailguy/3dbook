'use client';

import React, {useState} from 'react';
import {toggleUserBookmark} from '@/app/actions/library';
import {INITIAL_BOOKS, type Book, type ReadingProgress, type UserProfile} from '@/lib/books-data';
import {SiteHeader} from '@/components/navigation/site-header';
import {HeroSection} from '@/components/home/hero-section';
import {BookGrid} from '@/components/home/book-grid';
import {SiteFooter} from '@/components/navigation/site-footer';
import {RequestBookModal} from '@/components/home/request-book-modal';

interface HomeClientProps {
  books: Book[];
  user: UserProfile | null;
  bookmarkedIds: string[];
  progressList: ReadingProgress[];
}

export function HomeClient({books, user, bookmarkedIds: savedIds, progressList}: HomeClientProps) {
  const [bookmarkOverrides, setBookmarkOverrides] = useState<Record<string, boolean>>({});
  const bookmarkedIds = new Set(savedIds);
  for (const [bookId, isSaved] of Object.entries(bookmarkOverrides)) {
    if (isSaved) bookmarkedIds.add(bookId);
    else bookmarkedIds.delete(bookId);
  }
  const progressMap = new Map(progressList.map((progress) => [progress.book_id, progress]));
  const [isRequestModalOpen, setIsRequestModalOpen] = useState(false);
  const [authPromptBook, setAuthPromptBook] = useState<Book | null>(null);

  const handleToggleBookmark = async (book: Book) => {
    if (!user) {
      setAuthPromptBook(book);
      return;
    }

    try {
      const isSaved = await toggleUserBookmark(book.id);
      setBookmarkOverrides((current) => ({...current, [book.id]: isSaved}));
    } catch {
      setAuthPromptBook(book);
    }
  };

  const featuredBook =
    books.find((b) => b.visibility === 'published') || INITIAL_BOOKS[0];

  return (
    <div className="min-h-screen flex flex-col bg-[#FBF9F5] text-[#1C1917]">
      <SiteHeader user={user} onOpenRequestModal={() => setIsRequestModalOpen(true)} />

      <main className="flex-1">
        <HeroSection
          featuredBook={featuredBook}
          onOpenRequestModal={() => setIsRequestModalOpen(true)}
        />

        <BookGrid
          books={books}
          user={user}
          bookmarkedIds={bookmarkedIds}
          progressMap={progressMap}
          onToggleBookmark={handleToggleBookmark}
          onOpenRequestModal={() => setIsRequestModalOpen(true)}
          authPromptBook={authPromptBook}
          onDismissAuthPrompt={() => setAuthPromptBook(null)}
        />
      </main>

      <SiteFooter onOpenRequestModal={() => setIsRequestModalOpen(true)} />

      <RequestBookModal
        user={user}
        isOpen={isRequestModalOpen}
        onClose={() => setIsRequestModalOpen(false)}
      />
    </div>
  );
}
