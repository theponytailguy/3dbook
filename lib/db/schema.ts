import {
  boolean,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';
import type {Book, BookPageContent, BookVisibility, RightsStatus} from '@/lib/books-data';

export const users = pgTable('user', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  emailVerified: boolean('emailVerified').notNull().default(false),
  image: text('image'),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
});

export const sessions = pgTable('session', {
  id: text('id').primaryKey(),
  expiresAt: timestamp('expiresAt').notNull(),
  token: text('token').notNull().unique(),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
  ipAddress: text('ipAddress'),
  userAgent: text('userAgent'),
  userId: text('userId')
    .notNull()
    .references(() => users.id, {onDelete: 'cascade'}),
});

export const accounts = pgTable('account', {
  id: text('id').primaryKey(),
  accountId: text('accountId').notNull(),
  providerId: text('providerId').notNull(),
  userId: text('userId')
    .notNull()
    .references(() => users.id, {onDelete: 'cascade'}),
  accessToken: text('accessToken'),
  refreshToken: text('refreshToken'),
  idToken: text('idToken'),
  accessTokenExpiresAt: timestamp('accessTokenExpiresAt'),
  refreshTokenExpiresAt: timestamp('refreshTokenExpiresAt'),
  scope: text('scope'),
  password: text('password'),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
});

export const verifications = pgTable('verification', {
  id: text('id').primaryKey(),
  identifier: text('identifier').notNull(),
  value: text('value').notNull(),
  expiresAt: timestamp('expiresAt').notNull(),
  createdAt: timestamp('createdAt').defaultNow(),
  updatedAt: timestamp('updatedAt').defaultNow(),
});

export const books = pgTable('books', {
  id: text('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  ownerId: text('ownerId').notNull(),
  title: text('title').notNull(),
  author: text('author').notNull(),
  description: text('description').notNull(),
  category: text('category').notNull(),
  language: text('language').notNull(),
  rightsStatus: text('rightsStatus').$type<RightsStatus>().notNull(),
  visibility: text('visibility').$type<BookVisibility>().notNull().default('draft'),
  pageCount: integer('pageCount').notNull(),
  createdAt: timestamp('createdAt', {withTimezone: true})
    .notNull()
    .defaultNow(),
  publishedAt: timestamp('publishedAt', {withTimezone: true}),
  accessionNumber: text('accessionNumber').notNull(),
  coverPalette: jsonb('coverPalette')
    .$type<Book['cover_palette']>()
    .notNull(),
  embedUrl: text('embedUrl'),
  pdfUrl: text('pdfUrl'),
  pdfFilename: text('pdfFilename'),
  pages: jsonb('pages').$type<BookPageContent[]>().notNull(),
});

export const bookmarks = pgTable(
  'bookmarks',
  {
    userId: text('userId').notNull(),
    bookId: text('bookId').notNull(),
    createdAt: timestamp('createdAt', {withTimezone: true})
      .notNull()
      .defaultNow(),
  },
  (table) => [primaryKey({columns: [table.userId, table.bookId]})]
);

export const readingProgress = pgTable(
  'reading_progress',
  {
    userId: text('userId').notNull(),
    bookId: text('bookId').notNull(),
    bookSlug: text('bookSlug').notNull(),
    currentPage: integer('currentPage').notNull(),
    totalPages: integer('totalPages').notNull(),
    updatedAt: timestamp('updatedAt', {withTimezone: true})
      .notNull()
      .defaultNow(),
  },
  (table) => [primaryKey({columns: [table.userId, table.bookId]})]
);

export const bookRequests = pgTable('book_requests', {
  id: text('id').primaryKey(),
  userId: text('userId').notNull(),
  title: text('title').notNull(),
  author: text('author').notNull(),
  category: text('category').notNull(),
  requesterName: text('requesterName').notNull(),
  requesterEmail: text('requesterEmail').notNull(),
  referenceUrl: text('referenceUrl'),
  notes: text('notes'),
  status: text('status').notNull().default('pending'),
  createdAt: timestamp('createdAt', {withTimezone: true})
    .notNull()
    .defaultNow(),
});

export const waitlist = pgTable('waitlist', {
  email: text('email').primaryKey(),
  createdAt: timestamp('createdAt', {withTimezone: true})
    .notNull()
    .defaultNow(),
});
