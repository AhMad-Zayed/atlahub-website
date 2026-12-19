import { NextResponse } from 'next/server';
import { getMarkdownForPath } from '@/lib/ai-knowledge';

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const targetPath = request.headers.get('x-markdown-path') || searchParams.get('path') || '/';
  const { status, markdown } = getMarkdownForPath(targetPath);

  return new NextResponse(markdown, {
    status,
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      'Vary': 'Accept',
      'Cache-Control': status === 200
        ? 'public, max-age=600, s-maxage=600'
        : 'public, max-age=60, s-maxage=60',
    },
  });
}
