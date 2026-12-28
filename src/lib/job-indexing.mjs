import { sign, timingSafeEqual } from 'node:crypto';

const SITE = 'https://www.atlahub.tech';
const OAUTH = 'https://oauth2.googleapis.com/token';
const API = 'https://indexing.googleapis.com/v3/urlNotifications';

export function isAuthorized(header, secret) {
  if (!secret || secret.length < 16) return false;
  const expected = Buffer.from('Bearer ' + secret);
  const actual = Buffer.from(header || '');
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

// Accept only records from the site's own careers data, never user-supplied URLs.
export function targets(jobs, now = Date.now()) {
  const output = new Map();
  for (const job of jobs) {
    const published = Date.parse(job.publishedAt);
    const expires = Date.parse(job.expiresAt);
    const changed = Date.parse(job.updatedAt ?? job.publishedAt);
    if (typeof job.slug !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(job.slug)
        || !(published <= changed && changed <= now && now <= expires)) continue;
    for (const lang of ['ar', 'en']) {
      const url = SITE + '/' + lang + '/careers/' + job.slug;
      output.set(url, { url, changed, expires, reference: job.referenceCode });
    }
  }
  return [...output.values()];
}

async function request(fetcher, url, options = {}) {
  return fetcher(url, { ...options, redirect: 'error', cache: 'no-store', signal: AbortSignal.timeout(8000) });
}

async function accessToken(credentials, fetcher) {
  const { client_email, private_key } = JSON.parse(credentials);
  if (!client_email || !private_key) throw new Error('Missing account data');
  const iat = Math.floor(Date.now() / 1000);
  const encode = value => Buffer.from(JSON.stringify(value)).toString('base64url');
  const input = encode({ alg: 'RS256', typ: 'JWT' }) + '.' + encode({
    iss: client_email, scope: 'https://www.googleapis.com/auth/indexing',
    aud: OAUTH, iat, exp: iat + 600,
  });
  const signature = sign('RSA-SHA256', Buffer.from(input), private_key).toString('base64url');
  const res = await request(fetcher, OAUTH, {
    method: 'POST',
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion: input + '.' + signature,
    }),
  });
  if (!res.ok) throw new Error('Token exchange failed');
  const { access_token } = await res.json();
  if (!access_token) throw new Error('Missing token');
  return access_token;
}

async function livePosting(fetcher, target) {
  const page = await request(fetcher, target.url);
  if (page.status !== 200 || /noindex/i.test(page.headers.get('x-robots-tag') || '')) return false;
  const html = await page.text();
  if (/<meta\b(?=[^>]*name=["'](?:robots|googlebot)["'])(?=[^>]*content=["'][^"']*noindex)/i.test(html)) return false;
  const scripts = html.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi);
  for (const [, raw] of scripts) {
    let schema;
    try { schema = JSON.parse(raw); } catch { continue; }
    if (schema?.['@type'] === 'JobPosting' && schema.url === target.url
        && schema.identifier?.value === target.reference
        && Date.parse(schema.validThrough) === target.expires) return true;
  }
  return false;
}

async function notify(fetcher, target, token) {
  const headers = { Authorization: 'Bearer ' + token };
  const previous = await request(fetcher, API + '/metadata?url=' + encodeURIComponent(target.url), { headers });
  if (previous.ok) {
    const data = await previous.json();
    // The REST schema uses camelCase and Google's usage guide shows snake_case.
    const update = data.latestUpdate ?? data.latest_update;
    const removal = data.latestRemove ?? data.latest_remove;
    const last = Date.parse(update?.notifyTime ?? update?.notify_time);
    const removed = Date.parse(removal?.notifyTime ?? removal?.notify_time);
    if (last >= target.changed && !(removed > last)) {
      return 'unchanged';
    }
  } else if (previous.status !== 404) {
    return 'metadata_error_' + previous.status;
  }
  if (!await livePosting(fetcher, target)) return 'live_check_failed';
  const response = await request(fetcher, API + ':publish', {
    method: 'POST',
    headers: { ...headers, 'Content-Type': 'application/json' },
    body: JSON.stringify({ url: target.url, type: 'URL_UPDATED' }),
  });
  return response.status === 200 ? 'accepted' : 'publish_error_' + response.status;
}

export async function syncJobs(jobs, credentials, fetcher = fetch, now = Date.now()) {
  const pending = targets(jobs, now);
  if (!pending.length) return [];
  const token = await accessToken(credentials, fetcher);
  const results = [];
  for (const target of pending) {
    try {
      results.push({ url: target.url, status: await notify(fetcher, target, token) });
    } catch {
      results.push({ url: target.url, status: 'request_failed' });
    }
  }
  return results;
}
