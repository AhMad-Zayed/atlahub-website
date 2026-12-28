import crypto from 'crypto';
import { NextResponse } from 'next/server';

function applyIdentityCookie(response, atlaUid) {
  if (!atlaUid) {
    return response;
  }

  response.cookies.set('atla_uid', atlaUid, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 60 * 60 * 24 * 365,
  });

  return response;
}

function appendVaryAccept(response) {
  const existing = response.headers.get('Vary') || '';
  if (!existing.toLowerCase().split(',').map((v) => v.trim()).includes('accept')) {
    response.headers.set('Vary', existing ? `${existing}, Accept` : 'Accept');
  }
  return response;
}

function wantsMarkdown(request) {
  const accept = (request.headers.get('accept') || '').toLowerCase();
  if (!accept.includes('text/markdown')) {
    return false;
  }
  if (!accept.includes('text/html')) {
    return true;
  }
  const mdMatch = accept.match(/text\/markdown(?:;[^,]*q=([0-9.]+))?/);
  const htmlMatch = accept.match(/text\/html(?:;[^,]*q=([0-9.]+))?/);
  const mdQ = mdMatch?.[1] ? parseFloat(mdMatch[1]) : 1.0;
  const htmlQ = htmlMatch?.[1] ? parseFloat(htmlMatch[1]) : 1.0;
  return mdQ >= htmlQ;
}

const CRAWLER_RE =
  /gptbot|oai-searchbot|chatgpt-user|claudebot|claude-searchbot|claude-web|anthropic-ai|perplexitybot|googlebot|google-extended|bingbot|applebot|duckduckbot|yandex|baiduspider|facebookexternalhit|facebot|meta-externalagent|whatsapp|twitterbot|linkedinbot|telegrambot|slackbot|discordbot|is-agentic|curl|wget|python-requests/i;

export async function proxy(request) {
  const path = request.nextUrl.pathname;

  // Content negotiation: serve Markdown to AI agents requesting Accept: text/markdown
  if (request.method === 'GET' && wantsMarkdown(request)) {
    const mdHeaders = new Headers(request.headers);
    mdHeaders.set('x-markdown-path', path);
    const markdownUrl = new URL('/api/markdown', request.url);
    markdownUrl.searchParams.set('path', path);
    return NextResponse.rewrite(markdownUrl, {
      request: {
        headers: mdHeaders,
      },
    });
  }

  const userAgent = request.headers.get('user-agent') || '';
  const isCrawler = CRAWLER_RE.test(userAgent);

  if (path === '/' && ['GET','HEAD'].includes(request.method)) {
    const url = request.nextUrl.clone();
    url.pathname = !isCrawler && /^ar\b/i.test(request.headers.get('accept-language') || '') ? '/ar' : '/en';
    const response = NextResponse.redirect(url,307);
    response.headers.set('Cache-Control','private, no-store');
    response.headers.set('Vary','Accept-Language, Accept');
    return response;
  }

  const langMatch = path.match(/^\/(en|ar)(?:\/|$)/);
  const currentLang = langMatch?.[1] || 'en';
  const existingUid = request.cookies.get('atla_uid')?.value;
  const atlaUid = isCrawler || request.cookies.get('atla_consent')?.value !== 'accepted' ? '' : (existingUid || crypto.randomUUID());
  const fingerprintCookie = request.cookies.get('atla_fp')?.value || '';
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set('x-current-lang', currentLang);
  requestHeaders.set('x-atla-uid', atlaUid);
  if (fingerprintCookie) {
    requestHeaders.set('x-atla-fingerprint', fingerprintCookie);
  }

  const nextResponse = appendVaryAccept(
    NextResponse.next({
      request: {
        headers: requestHeaders,
      },
    })
  );

  const match = path.match(/^\/(en|ar)\/admin(?:\/(.*))?$/);
  if (!match) {
    return applyIdentityCookie(nextResponse, atlaUid);
  }

  const [, lang, adminPath = ''] = match;
  const normalizedAdminPath = adminPath.replace(/\/$/, '');
  const isDashboardRoute = normalizedAdminPath === 'dashboard' || normalizedAdminPath.startsWith('dashboard/');
  const isLoginRoute = normalizedAdminPath === 'login';

  const session = request.cookies.get('admin_session')?.value;

  if (isDashboardRoute && session !== 'authenticated') {
    const loginUrl = new URL(`/${lang}/admin/login`, request.url);
    loginUrl.searchParams.set('next', path);
    return applyIdentityCookie(NextResponse.redirect(loginUrl), atlaUid);
  }

  if (isLoginRoute && session === 'authenticated') {
    return applyIdentityCookie(NextResponse.redirect(new URL(`/${lang}/admin/dashboard`, request.url)), atlaUid);
  }

  return applyIdentityCookie(nextResponse, atlaUid);
}

export const config = {
  matcher: [
    '/((?!_next/|api/|admin(?:/|$)|assets/|pics/|uploads/|robots\\.txt$|sitemap\\.xml$|llms\\.txt$|llms-full\\.txt$|AGENTS\\.md$|careers/feed\\.xml$|favicon\\.ico$|atlahub[0-9a-f]+\\.txt$|.*\\.(?:png|jpg|jpeg|gif|webp|svg|ico|css|js|map|woff|woff2|ttf|eot|xml|pdf|docx)$).*)',
  ],
};
