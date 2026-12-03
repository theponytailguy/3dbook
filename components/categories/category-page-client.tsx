'use client';

import {useState} from 'react';
import {toggleUserBookmark} from '@/app/actions/library';
import type {Book, ReadingProgress, UserProfile} from '@/lib/books-data';
import type {BookCategoryDefinition} from '@/lib/book-categories';
import {SiteHeader} from '@/components/navigation/site-header';
import {SiteFooter} from '@/components/navigation/site-footer';
import {BookGrid} from '@/components/home/book-grid';
import {RequestBookModal} from '@/components/home/request-book-modal';
import {CategoryIntroduction} from '@/components/categories/category-introduction';

interface CategoryPageClientProps {
  category: BookCategoryDefinition;
  books: Book[];
  user: UserProfile | null;
  bookmarkedIds: string[];
  progressList: ReadingProgress[];
}

export function CategoryPageClient({
  category,
  books,
  user,
  bookmarkedIds: savedIds,
  progressList,
}: CategoryPageClientProps) {
  const [bookmarkOverrides, setBookmarkOverrides] = useState<Record<string, boolean>>({});
  const bookmarkedIds = new Set(savedIds);
  for (const [bookId, isSaved] of Object.entries(bookmarkOverrides)) {
    if (isSaved) bookmarkedIds.add(bookId);
    else bookmarkedIds.delete(bookId);
  }

  const [isRequestModalOpen, setIsRequestModalOpen] = useState(false);
  const [authPromptBook, setAuthPromptBook] = useState<Book | null>(null);
  const progressMap = new Map(progressList.map((progress) => [progress.book_id, progress]));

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

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <SiteHeader user={user} onOpenRequestModal={() => setIsRequestModalOpen(true)} />
      <main className="flex-1">
        <CategoryIntroduction category={category} volumeCount={books.length} />
        <BookGrid
          books={books}
          user={user}
          bookmarkedIds={bookmarkedIds}
          progressMap={progressMap}
          onToggleBookmark={handleToggleBookmark}
          onOpenRequestModal={() => setIsRequestModalOpen(true)}
          authPromptBook={authPromptBook}
          onDismissAuthPrompt={() => setAuthPromptBook(null)}
          initialCategory={category.name}
          showCategoryTabs={false}
          title={`Volumes in ${category.name}`}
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
