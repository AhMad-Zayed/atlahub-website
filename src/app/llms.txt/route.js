import { NextResponse } from 'next/server';
import { generateLlmsTxt } from '@/lib/ai-knowledge';

export const revalidate = 3600;

export async function GET() {
  return new NextResponse(generateLlmsTxt(), {
    status: 200,
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, s-maxage=3600',
      'Vary': 'Accept',
    },
  });
}
