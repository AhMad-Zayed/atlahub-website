import { getCareersContent } from '@/lib/careers';

const siteUrl = 'https://www.atlahub.tech';

export default function sitemap() {
  const now = new Date().toISOString();
  const { activeJobs } = getCareersContent('en');

  const careerPages = activeJobs.length > 0
    ? [
        { url: `${siteUrl}/ar/careers`, lastModified: now, changeFrequency: 'daily', priority: 0.9 },
        { url: `${siteUrl}/en/careers`, lastModified: now, changeFrequency: 'daily', priority: 0.9 },
        ...activeJobs.flatMap((job) => [
          {
            url: `${siteUrl}/ar/careers/${job.slug}`,
            lastModified: now,
            changeFrequency: 'daily',
            priority: 0.9,
          },
          {
            url: `${siteUrl}/en/careers/${job.slug}`,
            lastModified: now,
            changeFrequency: 'daily',
            priority: 0.9,
          },
        ]),
      ]
    : [];

  const serviceIds = [
    'cybersecurity-forensics',
    'student-services-travel',
    'omnichannel',
    'software-development',
    'digital-marketing-creative',
    'infrastructure',
    'training',
  ];

  const servicePages = [
    { url: `${siteUrl}/ar/anti-blackmail`, lastModified: now, changeFrequency: 'weekly', priority: 1.0 },
    { url: `${siteUrl}/en/anti-blackmail`, lastModified: now, changeFrequency: 'weekly', priority: 1.0 },
    { url: `${siteUrl}/en/services`, lastModified: now, changeFrequency: 'weekly', priority: 0.95 },
    { url: `${siteUrl}/ar/services`, lastModified: now, changeFrequency: 'weekly', priority: 0.95 },
    ...serviceIds.flatMap((id) => [
      { url: `${siteUrl}/en/services/${id}`, lastModified: now, changeFrequency: 'weekly', priority: 0.9 },
      { url: `${siteUrl}/ar/services/${id}`, lastModified: now, changeFrequency: 'weekly', priority: 0.9 },
    ]),
  ];

  const portfolioIds = ['software', 'media', 'training', 'marketing', 'design'];
  const portfolioPages = [
    { url: `${siteUrl}/en/portfolio`, lastModified: now, changeFrequency: 'monthly', priority: 0.85 },
    { url: `${siteUrl}/ar/portfolio`, lastModified: now, changeFrequency: 'monthly', priority: 0.85 },
    ...portfolioIds.flatMap((id) => [
      { url: `${siteUrl}/en/portfolio/${id}`, lastModified: now, changeFrequency: 'monthly', priority: 0.8 },
      { url: `${siteUrl}/ar/portfolio/${id}`, lastModified: now, changeFrequency: 'monthly', priority: 0.8 },
    ]),
  ];

  const trustPages = [
    { url: `${siteUrl}/en/about`, lastModified: now, changeFrequency: 'monthly', priority: 0.9 },
    { url: `${siteUrl}/ar/about`, lastModified: now, changeFrequency: 'monthly', priority: 0.9 },
    { url: `${siteUrl}/en/contact`, lastModified: now, changeFrequency: 'monthly', priority: 0.9 },
    { url: `${siteUrl}/ar/contact`, lastModified: now, changeFrequency: 'monthly', priority: 0.9 },
    { url: `${siteUrl}/en/pricing`, lastModified: now, changeFrequency: 'monthly', priority: 0.9 },
    { url: `${siteUrl}/ar/pricing`, lastModified: now, changeFrequency: 'monthly', priority: 0.9 },
    { url: `${siteUrl}/en/privacy`, lastModified: now, changeFrequency: 'yearly', priority: 0.6 },
    { url: `${siteUrl}/ar/privacy`, lastModified: now, changeFrequency: 'yearly', priority: 0.6 },
    { url: `${siteUrl}/en/terms`, lastModified: now, changeFrequency: 'yearly', priority: 0.5 },
    { url: `${siteUrl}/ar/terms`, lastModified: now, changeFrequency: 'yearly', priority: 0.5 },
    { url: `${siteUrl}/llms.txt`, lastModified: now, changeFrequency: 'weekly', priority: 0.85 },
    { url: `${siteUrl}/llms-full.txt`, lastModified: now, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${siteUrl}/AGENTS.md`, lastModified: now, changeFrequency: 'weekly', priority: 0.8 },
  ];

  return [
    { url: `${siteUrl}/en`, lastModified: now, changeFrequency: 'weekly', priority: 1.0 },
    { url: `${siteUrl}/ar`, lastModified: now, changeFrequency: 'weekly', priority: 1.0 },
    { url: `${siteUrl}/en/releases` },
    { url: `${siteUrl}/ar/releases` },
    ...servicePages,
    ...trustPages,
    ...careerPages,
    ...portfolioPages,
  ];
}
