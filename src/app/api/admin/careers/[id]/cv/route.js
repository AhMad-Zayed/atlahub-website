import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { getCareerApplicationCv } from '@/lib/careers-store';

export async function GET(request, { params }) {
  const cookieStore = await cookies();
  const session = cookieStore.get('admin_session')?.value;
  if (session !== 'authenticated') {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await params;
  const cv = await getCareerApplicationCv(id);

  if (!cv) {
    return NextResponse.json({ message: 'CV not found' }, { status: 404 });
  }

  const safeDownloadName = String(cv.fileName || 'resume.pdf').replace(/["\r\n]/g, '_');

  return new NextResponse(cv.buffer, {
    status: 200,
    headers: {
      'Content-Type': cv.mimeType || 'application/octet-stream',
      'Content-Disposition': `attachment; filename="${safeDownloadName}"`,
      'Cache-Control': 'private, no-store',
    },
  });
}
