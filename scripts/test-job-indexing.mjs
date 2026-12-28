import assert from 'node:assert/strict';
import { generateKeyPairSync } from 'node:crypto';
import { test } from 'node:test';
import { isAuthorized, targets, syncJobs } from '../src/lib/job-indexing.mjs';

const job = {
  slug: 'account-specialist', publishedAt: '2026-12-18T00:00:00+02:00',
  expiresAt: '2027-01-18T23:59:59+02:00', referenceCode: 'TEST-01',
};
const now = Date.parse('2026-12-28T00:00:00Z');
const urls = ['ar', 'en'].map(lang => 'https://www.atlahub.tech/' + lang + '/careers/' + job.slug);
const { privateKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
const account = JSON.stringify({
  client_email: 'test@example.invalid',
  private_key: privateKey.export({ type: 'pkcs8', format: 'pem' }),
});

test('requires a configured bearer secret', () => {
  const secret = 'a'.repeat(32);
  assert.equal(isAuthorized('Bearer undefined', undefined), false);
  assert.equal(isAuthorized('Bearer ' + secret, secret), true);
  assert.equal(isAuthorized('Bearer ' + 'b'.repeat(32), secret), false);
  assert.equal(isAuthorized(null, secret), false);
});

test('only active, local, unique job URLs qualify', async () => {
  assert.deepEqual(targets([job, job], now).map(t => t.url), urls);
  assert.deepEqual(targets([{ ...job, slug: '../about' }], now), []);
  assert.deepEqual(targets([job], Date.parse(job.publishedAt) - 1), []);
  assert.deepEqual(await syncJobs([job], '', null, Date.parse(job.expiresAt) + 1), []);
});

function mock({ metadata = 404, status = 200, blocked = false, schemaType = 'JobPosting' } = {}) {
  const sent = [];
  const fetcher = async (url, options) => {
    assert.equal(options.redirect, 'error');
    if (url === 'https://oauth2.googleapis.com/token') {
      const claim = JSON.parse(Buffer.from(options.body.get('assertion').split('.')[1], 'base64url'));
      assert.equal(claim.scope, 'https://www.googleapis.com/auth/indexing');
      return Response.json({ access_token: 'fake' });
    }
    if (urls.includes(url)) {
      assert.equal(options.headers, undefined);
      const data = { '@type': schemaType, url, validThrough: job.expiresAt, identifier: { value: job.referenceCode } };
      return new Response((blocked ? '<meta name="robots" content="noindex">' : '') +
        '<script type="application/ld+json">' + JSON.stringify(data) + '</script>');
    }
    assert.equal(options.headers.Authorization, 'Bearer fake');
    const api = 'https://indexing.googleapis.com/v3/urlNotifications';
    if (url.startsWith(api + '/metadata?url=')) {
      assert.ok(urls.includes(new URL(url).searchParams.get('url')));
      return typeof metadata === 'number' ? new Response(null, { status: metadata }) : Response.json(metadata);
    }
    assert.equal(url, api + ':publish');
    assert.equal(options.method, 'POST');
    sent.push(JSON.parse(options.body));
    return Response.json({}, { status: sent.length === 1 ? status : 200 });
  };
  return { fetcher, sent };
}

test('submits both languages and records a partial failure accurately', async () => {
  const { fetcher, sent } = mock({ status: 403 });
  const rows = await syncJobs([job], account, fetcher, now);
  assert.deepEqual(sent, urls.map(url => ({ url, type: 'URL_UPDATED' })));
  assert.deepEqual(rows.map(r => r.status), ['publish_error_403', 'accepted']);
});

test('does not repeat successful updates unless the vacancy changed', async () => {
  const metadata = { latestUpdate: { notifyTime: '2026-12-20T00:00:00Z' } };
  const { fetcher, sent } = mock({ metadata });
  assert.deepEqual((await syncJobs([job], account, fetcher, now)).map(r => r.status), ['unchanged', 'unchanged']);
  assert.equal(sent.length, 0);
  await syncJobs([{ ...job, updatedAt: '2026-12-22T00:00:00Z' }], account, fetcher, now);
  assert.equal(sent.length, 2);
});

test('avoids publishing after failed metadata checks, noindex, or missing job markup', async () => {
  for (const config of [{ metadata: 429 }, { blocked: true }, { schemaType: 'Organization' }]) {
    const { fetcher, sent } = mock(config);
    const rows = await syncJobs([job], account, fetcher, now);
    assert.equal(sent.length, 0);
    assert.ok(rows.every(r => r.status === (config.metadata ? 'metadata_error_429' : 'live_check_failed')));
  }
});

test('recognizes the alternate timestamp format in the Google usage guide', async () => {
  const metadata = { latest_update: { notify_time: '2026-12-20T00:00:00.123456789Z' } };
  const { fetcher, sent } = mock({ metadata });
  await syncJobs([job], account, fetcher, now);
  assert.equal(sent.length, 0);
  metadata.latest_remove = { notify_time: '2026-12-23T00:00:00Z' };
  await syncJobs([job], account, fetcher, now);
  assert.equal(sent.length, 2);
});
