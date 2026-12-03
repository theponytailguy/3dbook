import 'server-only';

import {desc, eq} from 'drizzle-orm';
import {db} from '@/lib/db';
import {bookRequests, bookmarks, books, readingProgress} from '@/lib/db/schema';
import {getCurrentUserProfile} from '@/lib/auth-utils';
import {INITIAL_BOOKS, type Book, type BookRequest, type BookmarkRecord, type ReadingProgress} from '@/lib/books-data';

function toBook(row: typeof books.$inferSelect): Book {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    author: row.author,
    description: row.description,
    category: row.category as Book['category'],
    language: row.language,
    rights_status: row.rightsStatus,
    visibility: row.visibility,
    page_count: row.pageCount,
    created_at: row.createdAt.toISOString(),
    published_at: row.publishedAt?.toISOString() ?? null,
    accession_number: row.accessionNumber,
    cover_palette: row.coverPalette,
    embed_url: row.embedUrl ?? undefined,
    pdf_storage_key: row.pdfUrl ?? undefined,
    pdf_filename: row.pdfFilename ?? undefined,
    pages: row.pages,
  };
}

async function getDatabaseBooks(): Promise<Book[]> {
  const rows = await db.select().from(books).orderBy(desc(books.createdAt));
  return rows.map(toBook);
}

function mergeInitialBooks(databaseBooks: Book[]) {
  const byId = new Map(INITIAL_BOOKS.map((book) => [book.id, book]));
  for (const book of databaseBooks) byId.set(book.id, book);
  return [...byId.values()];
}

export async function getAllBooks(): Promise<Book[]> {
  return mergeInitialBooks(await getDatabaseBooks());
}

export async function getPublishedBooks(): Promise<Book[]> {
  return (await getAllBooks()).filter((book) => book.visibility === 'published');
}

export async function getBookBySlug(slug: string): Promise<Book | null> {
  return (await getAllBooks()).find((book) => book.slug === slug) ?? null;
}

export async function getHomeData() {
  const [allBooks, user] = await Promise.all([getAllBooks(), getCurrentUserProfile()]);
  const publishedBooks = allBooks.filter((book) => book.visibility === 'published');

  if (!user) {
    return {books: publishedBooks, user: null, bookmarkedIds: [], progressList: []};
  }

  const [saved, progress] = await Promise.all([
    db.select().from(bookmarks).where(eq(bookmarks.userId, user.id)),
    db
      .select()
      .from(readingProgress)
      .where(eq(readingProgress.userId, user.id)),
  ]);

  return {
    books: publishedBooks,
    user,
    bookmarkedIds: saved.map((record) => record.bookId),
    progressList: progress.map(
      (record): ReadingProgress => ({
        user_id: record.userId,
        book_id: record.bookId,
        book_slug: record.bookSlug,
        current_page: record.currentPage,
        total_pages: record.totalPages,
        updated_at: record.updatedAt.toISOString(),
      })
    ),
  };
}

export async function getAccountData() {
  const [user, databaseBooks] = await Promise.all([
    getCurrentUserProfile(),
    getDatabaseBooks(),
  ]);
  const allBooks = mergeInitialBooks(databaseBooks);
  if (!user) {
    return {
      user: null,
      books: [],
      bookmarks: [] as BookmarkRecord[],
      progressList: [] as ReadingProgress[],
      bookRequests: [] as BookRequest[],
    };
  }

  const [saved, progress, requests] = await Promise.all([
    db.select().from(bookmarks).where(eq(bookmarks.userId, user.id)),
    db
      .select()
      .from(readingProgress)
      .where(eq(readingProgress.userId, user.id))
      .orderBy(desc(readingProgress.updatedAt)),
    db
      .select()
      .from(bookRequests)
      .where(eq(bookRequests.userId, user.id))
      .orderBy(desc(bookRequests.createdAt)),
  ]);

  return {
    user,
    books: user.role === 'admin'
      ? databaseBooks
      : allBooks.filter((book) => book.visibility === 'published'),
    bookmarks: saved.map(
      (record): BookmarkRecord => ({
        user_id: record.userId,
        book_id: record.bookId,
        created_at: record.createdAt.toISOString(),
      })
    ),
    progressList: progress.map(
      (record): ReadingProgress => ({
        user_id: record.userId,
        book_id: record.bookId,
        book_slug: record.bookSlug,
        current_page: record.currentPage,
        total_pages: record.totalPages,
        updated_at: record.updatedAt.toISOString(),
      })
    ),
    bookRequests: requests.map(
      (request): BookRequest => ({
        id: request.id,
        title: request.title,
        author: request.author,
        category: request.category,
        requester_name: request.requesterName,
        requester_email: request.requesterEmail,
        reference_url: request.referenceUrl ?? undefined,
        notes: request.notes ?? undefined,
        status: request.status as BookRequest['status'],
        created_at: request.createdAt.toISOString(),
      })
    ),
  };
}

export async function getReaderData(slug: string) {
  const [book, user] = await Promise.all([getBookBySlug(slug), getCurrentUserProfile()]);
  if (!book) return {book: null, user, bookmarked: false, currentPage: 1};
  if (book.visibility !== 'published') {
    const [bookRecord] = await db
      .select({ownerId: books.ownerId})
      .from(books)
      .where(eq(books.slug, slug))
      .limit(1);
    if (!user || (user.role !== 'admin' && user.id !== bookRecord?.ownerId)) {
      return {book: null, user, bookmarked: false, currentPage: 1};
    }
  }
  if (!user) return {book, user, bookmarked: false, currentPage: 1};

  const [saved, progress] = await Promise.all([
    db
      .select({bookId: bookmarks.bookId})
      .from(bookmarks)
      .where(eq(bookmarks.userId, user.id)),
    db
      .select({bookId: readingProgress.bookId, currentPage: readingProgress.currentPage})
      .from(readingProgress)
      .where(eq(readingProgress.userId, user.id)),
  ]);

  const savedRecord = saved.find((record) => record.bookId === book.id);
  const progressRecord = progress.find((record) => record.bookId === book.id);
  return {
    book,
    user,
    bookmarked: Boolean(savedRecord),
    currentPage: Math.min(book.page_count, Math.max(1, progressRecord?.currentPage ?? 1)),
  };
}
