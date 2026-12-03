'use server';

import {del} from '@vercel/blob';
import {and, desc, eq} from 'drizzle-orm';
import {db} from '@/lib/db';
import {
  bookRequests,
  bookmarks,
  books,
  readingProgress,
  users,
} from '@/lib/db/schema';
import {isAdminEmail, requireAdmin, requireUser} from '@/lib/auth-utils';
import {getAllBooks} from '@/lib/library-data';
import type {Book, BookRequest} from '@/lib/books-data';
import {revalidatePath} from 'next/cache';

function isValidEmail(value: string) {
  return value.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export async function toggleUserBookmark(bookId: string) {
  const user = await requireUser();
  const book = (await getAllBooks()).find(
    (entry) => entry.id === bookId && entry.visibility === 'published'
  );
  if (!book) throw new Error('Book unavailable');

  const existing = await db
    .select({bookId: bookmarks.bookId})
    .from(bookmarks)
    .where(and(eq(bookmarks.userId, user.id), eq(bookmarks.bookId, bookId)))
    .limit(1);

  if (existing.length) {
    await db
      .delete(bookmarks)
      .where(and(eq(bookmarks.userId, user.id), eq(bookmarks.bookId, bookId)));
    return false;
  }

  await db.insert(bookmarks).values({userId: user.id, bookId}).onConflictDoNothing();
  return true;
}

export async function saveUserReadingProgress(input: {
  bookId: string;
  bookSlug: string;
  currentPage: number;
  totalPages: number;
}) {
  const user = await requireUser();
  if (
    !Number.isSafeInteger(input.currentPage) ||
    !Number.isSafeInteger(input.totalPages) ||
    input.currentPage < 1 ||
    input.totalPages < input.currentPage ||
    input.totalPages > 100_000 ||
    !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(input.bookSlug)
  ) {
    throw new Error('Invalid reading progress');
  }

  const book = await getAllBooks().then((all) =>
    all.find((entry) => entry.id === input.bookId && entry.slug === input.bookSlug)
  );
  if (
    !book ||
    (book.visibility !== 'published' && !isAdminEmail(user.email))
  ) {
    throw new Error('Book unavailable');
  }

  await db
    .insert(readingProgress)
    .values({
      userId: user.id,
      bookId: input.bookId,
      bookSlug: input.bookSlug,
      currentPage: Math.min(input.currentPage, book.page_count),
      totalPages: book.page_count,
      updatedAt: new Date(),
    })
    .onConflictDoUpdate({
      target: [readingProgress.userId, readingProgress.bookId],
      set: {
        bookSlug: input.bookSlug,
        currentPage: Math.min(input.currentPage, book.page_count),
        totalPages: book.page_count,
        updatedAt: new Date(),
      },
    });
}

export async function createBookRequest(input: {
  title: string;
  author: string;
  category: string;
  requesterName: string;
  requesterEmail: string;
  referenceUrl?: string;
  notes?: string;
}): Promise<BookRequest> {
  const user = await requireUser();
  const title = input.title.trim();
  const author = input.author.trim();
  const requesterEmail = (input.requesterEmail.trim() || user.email).toLowerCase();
  const referenceUrl = input.referenceUrl?.trim() || undefined;
  if (
    !title || title.length > 200 ||
    !author || author.length > 200 ||
    !input.category.trim() || input.category.length > 80 ||
    !isValidEmail(requesterEmail) ||
    (referenceUrl && !isSafeHttpsUrl(referenceUrl)) ||
    (input.notes?.length ?? 0) > 2000
  ) {
    throw new Error('Please check the request details and try again.');
  }

  const [saved] = await db
    .insert(bookRequests)
    .values({
      id: crypto.randomUUID(),
      userId: user.id,
      title,
      author,
      category: input.category.trim(),
      requesterName: input.requesterName.trim().slice(0, 120) || user.name,
      requesterEmail,
      referenceUrl,
      notes: input.notes?.trim() || undefined,
    })
    .returning();

  revalidatePath('/account');
  return {
    id: saved.id,
    title: saved.title,
    author: saved.author,
    category: saved.category,
    requester_name: saved.requesterName,
    requester_email: saved.requesterEmail,
    reference_url: saved.referenceUrl ?? undefined,
    notes: saved.notes ?? undefined,
    status: saved.status as BookRequest['status'],
    created_at: saved.createdAt.toISOString(),
  };
}

function isSafeHttpsUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password;
  } catch {
    return false;
  }
}

export async function deleteBookRequest(requestId: string) {
  const user = await requireUser();
  await db
    .delete(bookRequests)
    .where(and(eq(bookRequests.id, requestId), eq(bookRequests.userId, user.id)));
  revalidatePath('/account');
}

export async function saveBookToCatalogue(book: Book) {
  const user = await requireAdmin();
  if (
    !book.id || book.id.length > 120 ||
    !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(book.slug) ||
    !book.title.trim() || book.title.length > 200 ||
    !book.author.trim() || book.author.length > 200 ||
    !Number.isSafeInteger(book.page_count) || book.page_count < 1 || book.page_count > 100_000 ||
    !Array.isArray(book.pages) || book.pages.length > 100_000
  ) {
    throw new Error('Invalid book details');
  }

  if (book.embed_url && !isSafeHttpsUrl(book.embed_url)) {
    throw new Error('Embed links must use HTTPS.');
  }

  await db
    .insert(books)
    .values({
      id: book.id,
      slug: book.slug,
      ownerId: user.id,
      title: book.title.trim(),
      author: book.author.trim(),
      description: book.description.trim().slice(0, 5000),
      category: book.category,
      language: book.language,
      rightsStatus: book.rights_status,
      visibility: book.visibility,
      pageCount: book.page_count,
      createdAt: new Date(book.created_at),
      publishedAt: book.published_at ? new Date(book.published_at) : null,
      accessionNumber: book.accession_number,
      coverPalette: book.cover_palette,
      embedUrl: book.embed_url ?? null,
      pdfUrl: book.pdf_storage_key ?? null,
      pdfFilename: book.pdf_filename ?? null,
      pages: book.pages,
    })
    .onConflictDoUpdate({
      target: books.id,
      set: {
        title: book.title.trim(),
        author: book.author.trim(),
        description: book.description.trim().slice(0, 5000),
        category: book.category,
        language: book.language,
        rightsStatus: book.rights_status,
        visibility: book.visibility,
        pageCount: book.page_count,
        publishedAt: book.published_at ? new Date(book.published_at) : null,
        accessionNumber: book.accession_number,
        coverPalette: book.cover_palette,
        embedUrl: book.embed_url ?? null,
        pdfUrl: book.pdf_storage_key ?? null,
        pdfFilename: book.pdf_filename ?? null,
        pages: book.pages,
      },
    });

  revalidatePath('/');
  revalidatePath('/account');
  revalidatePath(`/read/${book.slug}`);
}

export async function updateBookVisibility(bookId: string, visibility: 'published' | 'draft') {
  await requireAdmin();
  await db
    .update(books)
    .set({visibility, publishedAt: visibility === 'published' ? new Date() : null})
    .where(eq(books.id, bookId));
  revalidatePath('/');
  revalidatePath('/account');
}

export async function deleteBookFromCatalogue(bookId: string) {
  await requireAdmin();
  const [book] = await db
    .select({slug: books.slug, pdfUrl: books.pdfUrl})
    .from(books)
    .where(eq(books.id, bookId))
    .limit(1);

  if (!book) return;
  if (book.pdfUrl) await del(book.pdfUrl);
  await db.transaction(async (tx) => {
    await tx.delete(bookmarks).where(eq(bookmarks.bookId, bookId));
    await tx.delete(readingProgress).where(eq(readingProgress.bookId, bookId));
    await tx.delete(books).where(eq(books.id, bookId));
  });
  revalidatePath('/');
  revalidatePath('/account');
  revalidatePath(`/read/${book.slug}`);
}

export async function deleteCurrentUserAccount() {
  const user = await requireUser();
  await db.transaction(async (tx) => {
    await tx.delete(bookmarks).where(eq(bookmarks.userId, user.id));
    await tx.delete(readingProgress).where(eq(readingProgress.userId, user.id));
    await tx.delete(bookRequests).where(eq(bookRequests.userId, user.id));
    await tx.delete(users).where(eq(users.id, user.id));
  });
  revalidatePath('/');
  revalidatePath('/account');
}
