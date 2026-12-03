import {get} from '@vercel/blob';
import {NextResponse, type NextRequest} from 'next/server';
import {eq} from 'drizzle-orm';
import {db} from '@/lib/db';
import {books} from '@/lib/db/schema';
import {getCurrentUserProfile} from '@/lib/auth-utils';
import {getBookBySlug} from '@/lib/library-data';

export async function GET(
  request: NextRequest,
  {params}: {params: Promise<{slug: string}>}
) {
  const {slug} = await params;

  try {
    const book = await getBookBySlug(slug);
    if (!book?.pdf_storage_key) return new NextResponse('Not found', {status: 404});

    const user = await getCurrentUserProfile();
    if (book.visibility !== 'published' && !user) {
      return new NextResponse('Not found', {status: 404});
    }

    const [databaseBook] = await db
      .select({ownerId: books.ownerId, pdfUrl: books.pdfUrl})
      .from(books)
      .where(eq(books.slug, slug))
      .limit(1);

    if (!databaseBook?.pdfUrl || databaseBook.pdfUrl !== book.pdf_storage_key) {
      return new NextResponse('Not found', {status: 404});
    }
    if (book.visibility !== 'published' && user?.id !== databaseBook.ownerId && user?.role !== 'admin') {
      return new NextResponse('Not found', {status: 404});
    }

    const result = await get(databaseBook.pdfUrl, {
      access: 'private',
      ifNoneMatch: request.headers.get('if-none-match') ?? undefined,
    });
    if (!result) return new NextResponse('Not found', {status: 404});

    if (result.statusCode === 304) {
      return new NextResponse(null, {
        status: 304,
        headers: {
          ETag: result.blob.etag,
          'Cache-Control': 'private, no-cache',
        },
      });
    }

    return new NextResponse(result.stream, {
      headers: {
        'Content-Type': result.blob.contentType,
        ETag: result.blob.etag,
        'Cache-Control': 'private, no-cache',
        'Content-Disposition': `inline; filename="${(book.pdf_filename ?? 'book.pdf').replace(/["\\\r\n]/g, '')}"`,
      },
    });
  } catch {
    return NextResponse.json({error: 'Unable to serve this document.'}, {status: 500});
  }
}
