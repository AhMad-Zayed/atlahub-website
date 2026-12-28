# Indexing AtlaHub vacancies

The production cron runs daily in the 05:00 UTC hour. It checks the Arabic and English detail URLs for each active vacancy in `src/data/careers.json`. The handler uses the Google Indexing API only for live job postings. It never submits the general careers directory, CVs, form responses or other site content.

## Activate once

1. Enable the [Indexing API](https://console.cloud.google.com/apis/library/indexing.googleapis.com) in a Google Cloud project. Create a dedicated service account with no project-wide roles. Follow [Google's prerequisites](https://developers.google.com/search/apis/indexing-api/v3/prereqs).
2. In [Search Console](https://search.google.com/search-console), grant the service account email delegated owner access for the relevant site. For narrow access, verify and use both URL-prefix properties `https://www.atlahub.tech/ar/careers/` and `https://www.atlahub.tech/en/careers/`. Only grant access to an account you control.
3. In the one Vercel production project serving www.atlahub.tech, add two sensitive server-side environment variables. Keep them out of Git, preview builds, chat and logs.
   - `GOOGLE_INDEXING_SERVICE_ACCOUNT_JSON` contains the complete service account JSON key, with its original JSON escaping.
   - `CRON_SECRET` is a strong random bearer token. Reuse the project's existing cron secret if configured. Otherwise generate at least 32 random bytes, for example with `openssl rand -hex 32`.
4. Redeploy production after adding the variables. The handler does nothing when both variables are absent. Vercel supplies the bearer token on scheduled requests. To run immediately, use **Run** for `/api/cron/index-jobs` in the production project's Cron Jobs settings. Check the function logs for each URL.

## What the result means

- `accepted` means Google returned HTTP 200 for URL_UPDATED. It may recrawl the page. Only Search Console and live search results can show indexing and visibility.
- `unchanged` means Google already has a notification as recent as this job's publication or last edit. For a material edit, set an ISO timestamp in the job's top-level `updatedAt` field and preserve the original `publishedAt`.
- `live_check_failed` means the page did not return the expected public job markup. Check the production URL, robots directives, reference and expiry before retrying.
- For 401 or 403 errors, check the secret, service account, API enablement and the exact www URL-prefix ownership. For 429, check quotas. Failed submissions are eligible for the next daily run.
- A disabled configuration returns HTTP 204. A response with no active jobs has an empty results list. Neither indicates a submission.

Future and expired jobs are skipped. The existing vacancy page drops its JobPosting data when closed. This job never sends URL_DELETED for a retained page. If an existing role changes slug, maintain its redirects separately. Keep the number of simultaneous vacancies within the function timeout and API quota.

## Tests

Run `node --test scripts/test-job-indexing.mjs`. Tests use generated temporary keys and simulated HTTP responses. They never notify Google.

[Google notification API](https://developers.google.com/search/apis/indexing-api/v3/using-api) · [Vercel cron management](https://vercel.com/docs/cron-jobs/manage-cron-jobs)
