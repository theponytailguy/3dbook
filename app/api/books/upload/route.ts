import {put} from '@vercel/blob';
import {NextResponse, type NextRequest} from 'next/server';
import {requireAdmin} from '@/lib/auth-utils';

const MAX_PDF_BYTES = 45 * 1024 * 1024;

export async function POST(request: NextRequest) {
  if (request.headers.get('origin') !== request.nextUrl.origin) {
    return NextResponse.json({error: 'Not authorized.'}, {status: 403});
  }

  try {
    await requireAdmin();
    const formData = await request.formData();
    const file = formData.get('file');

    if (!(file instanceof File) || file.size === 0 || file.size > MAX_PDF_BYTES) {
      return NextResponse.json(
        {error: 'Choose a PDF smaller than 45 MB.'},
        {status: 400}
      );
    }

    const header = await file.slice(0, 5).text();
    if (
      (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) ||
      header !== '%PDF-'
    ) {
      return NextResponse.json({error: 'The selected file is not a valid PDF.'}, {
        status: 400,
      });
    }

    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '-').slice(-120) || 'book.pdf';
    const blob = await put(`3dbook/${safeName}`, file, {
      access: 'private',
      addRandomSuffix: true,
      contentType: 'application/pdf',
    });

    return NextResponse.json({pathname: blob.pathname});
  } catch (error) {
    const status = error instanceof Error && error.message === 'Unauthorized'
      ? 401
      : error instanceof Error && error.message === 'Forbidden'
        ? 403
        : 500;
    return NextResponse.json(
      {error: status === 500 ? 'Upload failed. Please try again.' : 'Not authorized.'},
      {status}
    );
  }
}
