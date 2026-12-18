import careersData from '@/data/careers.json';

const MS_PER_DAY = 1000 * 60 * 60 * 24;

export function formatCareerDate(isoDate, lang = 'en') {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return '';

  return new Intl.DateTimeFormat(lang === 'ar' ? 'ar-PS' : 'en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'Asia/Hebron',
  }).format(date);
}

export function evaluateJobWindow(job, now = new Date()) {
  const publishedDate = new Date(job.publishedAt);
  const expiresDate = new Date(job.expiresAt);
  const nowMs = now.getTime();
  const isStarted = nowMs >= publishedDate.getTime();
  const isExpired = nowMs > expiresDate.getTime();
  const isActive = isStarted && !isExpired;
  const daysRemaining = isActive
    ? Math.max(0, Math.ceil((expiresDate.getTime() - nowMs) / MS_PER_DAY))
    : 0;

  return {
    isStarted,
    isExpired,
    isActive,
    daysRemaining,
  };
}

export function localizeJob(job, lang = 'en', now = new Date()) {
  const locale = lang === 'ar' ? 'ar' : 'en';
  const localized = job[locale] || job.en;
  const windowState = evaluateJobWindow(job, now);

  return {
    slug: job.slug,
    referenceCode: job.referenceCode,
    applyEmail: job.applyEmail || 'career@atlahub.tech',
    ogImage: job.ogImage || '/assets/images/careers/atlahub-careers-og-v2.jpg',
    publishedAt: job.publishedAt,
    expiresAt: job.expiresAt,
    publishedFormatted: formatCareerDate(job.publishedAt, locale),
    expiresFormatted: formatCareerDate(job.expiresAt, locale),
    featured: Boolean(job.featured),
    ...windowState,
    ...localized,
  };
}

export function getCareersContent(lang = 'en', now = new Date()) {
  const locale = lang === 'ar' ? 'ar' : 'en';
  const ui = careersData.ui[locale] || careersData.ui.en;
  const gallery = (careersData.gallery || []).map((item) => ({
    id: item.id,
    src: item.src,
    alt: item.alt?.[locale] || item.alt?.en || '',
    caption: item.caption?.[locale] || item.caption?.en || '',
  }));

  const allJobs = (careersData.jobs || []).map((job) => localizeJob(job, locale, now));
  const activeJobs = allJobs.filter((job) => job.isActive);

  return {
    ui,
    gallery,
    allJobs,
    activeJobs,
    hasActiveJobs: activeJobs.length > 0,
  };
}

export function getCareerJobBySlug(slug, lang = 'en', now = new Date()) {
  const rawJob = (careersData.jobs || []).find((job) => job.slug === slug);
  if (!rawJob) return null;
  return localizeJob(rawJob, lang, now);
}

export function getAllCareerSlugs() {
  return (careersData.jobs || []).map((job) => job.slug);
}
