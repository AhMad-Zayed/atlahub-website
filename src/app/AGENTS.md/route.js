import { NextResponse } from 'next/server';
import { generateAgentsMd } from '@/lib/ai-knowledge';

export const revalidate = 3600;

export async function GET() {
  return new NextResponse(generateAgentsMd(), {
    status: 200,
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, s-maxage=3600',
      'Vary': 'Accept',
    },
  });
}
