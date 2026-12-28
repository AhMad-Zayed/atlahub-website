import careers from '@/data/careers.json';
import { isAuthorized, syncJobs } from '@/lib/job-indexing.mjs';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 60;

export async function GET(request) {
  const secret = process.env.CRON_SECRET;
  const account = process.env.GOOGLE_INDEXING_SERVICE_ACCOUNT_JSON;
  if (!secret && !account) return new Response(null, { status: 204 });
  if (!isAuthorized(request.headers.get('authorization'), secret)) {
    return new Response(null, { status: 401 });
  }
  if (!account) return Response.json({ error: 'Missing indexing account' }, { status: 503 });

  try {
    const results = await syncJobs(careers.jobs, account);
    const ok = results.every(r => ['accepted', 'unchanged'].includes(r.status));
    console.info('Job indexing notifications', results);
    return Response.json({ results }, { status: ok ? 200 : 502 });
  } catch {
    // Never log the credentials, OAuth response, or signed assertion.
    console.error('Job indexing authentication failed');
    return Response.json({ error: 'Indexing authentication failed' }, { status: 502 });
  }
}
