import { NextResponse } from 'next/server';
import { getCareersContent } from '@/lib/careers';

export const revalidate = 3600;

const SITE_URL = 'https://www.atlahub.tech';

function cdata(value = '') {
  return `<![CDATA[${String(value).replace(/]]>/g, ']]]]><![CDATA[>')}]]>`;
}

function buildDescription(job, ui) {
  const parts = [
    job.companyOverview,
    '',
    ...job.jobObjective,
    '',
    ...job.responsibilityGroups.flatMap((g) => [
      `${g.title}:`,
      ...g.items.map((item) => `- ${item}`),
      '',
    ]),
    `${ui.labels.academicQualifications}:`,
    ...job.academicQualifications.map((item) => `- ${item}`),
    '',
    `${ui.labels.professionalExperience}:`,
    ...job.professionalExperience.map((item) => `- ${item}`),
    '',
    `${ui.labels.competencies}:`,
    ...job.competencies.map((item) => `- ${item}`),
    '',
    `Apply directly: ${SITE_URL}/${job._lang}/careers/${job.slug}`,
    `Email: ${job.applyEmail} (Ref: ${job.referenceCode})`,
  ];
  return parts.join('\n');
}

export async function GET() {
  const ar = getCareersContent('ar');
  const en = getCareersContent('en');
  const nowIso = new Date().toISOString();

  const items = [
    ...ar.activeJobs.map((job) => ({ ...job, _lang: 'ar', _ui: ar.ui })),
    ...en.activeJobs.map((job) => ({ ...job, _lang: 'en', _ui: en.ui })),
  ];

  const jobsXml = items
    .map((job) => {
      const url = `${SITE_URL}/${job._lang}/careers/${job.slug}`;
      return `  <job>
    <id>${cdata(`${job.referenceCode}-${job._lang.toUpperCase()}`)}</id>
    <referencenumber>${cdata(job.referenceCode)}</referencenumber>
    <title>${cdata(job.title)}</title>
    <company>${cdata('Atla Hub Tech')}</company>
    <url>${cdata(url)}</url>
    <apply_url>${cdata(`${url}#apply`)}</apply_url>
    <city>${cdata(job._lang === 'ar' ? 'رام الله' : 'Ramallah')}</city>
    <state>${cdata('West Bank')}</state>
    <country>${cdata('PS')}</country>
    <location>${cdata(job.location)}</location>
    <jobtype>${cdata('Full-time')}</jobtype>
    <category>${cdata(job.department)}</category>
    <language>${cdata(job._lang)}</language>
    <date>${cdata(job.publishedAt.slice(0, 10))}</date>
    <expiration_date>${cdata(job.expiresAt.slice(0, 10))}</expiration_date>
    <email>${cdata(job.applyEmail)}</email>
    <description>${cdata(buildDescription(job, job._ui))}</description>
  </job>`;
    })
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<source>
  <publisher>Atla Hub Tech</publisher>
  <publisherurl>${SITE_URL}</publisherurl>
  <lastBuildDate>${nowIso}</lastBuildDate>
${jobsXml}
</source>
`;

  return new NextResponse(xml, {
    status: 200,
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
    },
  });
}
