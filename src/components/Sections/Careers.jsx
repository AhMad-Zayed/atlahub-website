import Link from 'next/link';
import Image from 'next/image';
import { ArrowUpRight, Briefcase, Calendar, MapPin } from 'lucide-react';

export function CareersAnnouncementBar({ careersData, lang = 'en' }) {
  const { ui, activeJobs, hasActiveJobs } = careersData || {};
  const featuredJob = activeJobs?.[0];

  if (!hasActiveJobs || !featuredJob) {
    return null;
  }

  return (
    <div className="border-y border-brand-blue/30 bg-[#08111d] text-white">
      <div className="container mx-auto flex flex-col items-start justify-between gap-3 px-6 py-4 text-start md:flex-row md:items-center">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="inline-flex items-center gap-2 rounded-full bg-emerald-500/15 px-3 py-0.5 font-tajawal text-xs font-bold text-emerald-300 ring-1 ring-emerald-400/30">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
            {ui.openBadge}
          </span>
          <span className="font-cairo text-sm font-bold text-white md:text-base">
            {featuredJob.title}
          </span>
          <span className="hidden text-slate-600 md:inline" aria-hidden="true">|</span>
          <span className="font-tajawal text-xs text-slate-300 md:text-sm">
            {featuredJob.location} · {featuredJob.workMode}
          </span>
        </div>

        <Link
          href={`/${lang}/careers/${featuredJob.slug}`}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-brand-blue px-4 py-2 font-cairo text-xs font-bold text-white transition hover:bg-brand-blue-light md:text-sm"
        >
          <span>{ui.viewRole}</span>
          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}

export default function Careers({ careersData, lang = 'en' }) {
  const { ui, gallery = [], activeJobs = [], hasActiveJobs } = careersData || {};
  const featuredJob = activeJobs[0];
  const heroArt = gallery[0];
  const isAr = lang === 'ar';

  if (!hasActiveJobs || !featuredJob) {
    return null;
  }

  return (
    <section
      id="careers"
      className="border-t border-slate-200 bg-white py-20 text-slate-900 md:py-24"
    >
      <div className="container mx-auto max-w-6xl px-6">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="text-start lg:col-span-7">
            <div className="flex flex-wrap items-center gap-3 text-xs font-semibold">
              <span className="font-tajawal text-brand-blue">
                {ui.labels.vacancyNotice}
              </span>
              <span className="text-slate-300" aria-hidden="true">|</span>
              <span dir="ltr" className="font-mono text-slate-600">
                {featuredJob.referenceCode}
              </span>
              <span className="text-slate-300" aria-hidden="true">|</span>
              <span className="font-tajawal text-emerald-700">
                {ui.openBadge}
              </span>
            </div>

            <h2 className="mt-3 font-cairo text-3xl font-bold leading-snug text-slate-900 md:text-4xl">
              {featuredJob.title}
            </h2>
            {featuredJob.subtitleSecondary ? (
              <p
                dir={isAr ? 'ltr' : 'rtl'}
                className="mt-1 inline-block font-tajawal text-sm font-medium text-slate-500"
              >
                {featuredJob.subtitleSecondary}
              </p>
            ) : null}

            <p className="mt-4 font-tajawal text-base leading-8 text-slate-600">
              {featuredJob.summary}
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2.5 border-y border-slate-100 py-4 font-tajawal text-xs font-semibold text-slate-700 md:text-sm">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-brand-blue" aria-hidden="true" />
                {featuredJob.location}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Briefcase className="h-4 w-4 text-brand-blue" aria-hidden="true" />
                {featuredJob.workMode}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-4 w-4 text-brand-blue" aria-hidden="true" />
                {ui.openUntil}: {featuredJob.expiresFormatted}
              </span>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link
                href={`/${lang}/careers/${featuredJob.slug}`}
                className="inline-flex items-center gap-2 rounded-lg bg-brand-blue px-6 py-3 font-cairo text-sm font-bold text-white transition hover:bg-brand-blue-light"
              >
                <span>{ui.viewRole}</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href={`/${lang}/careers`}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-3 font-cairo text-sm font-bold text-slate-700 transition hover:border-brand-blue hover:text-brand-blue"
              >
                <span>{ui.backToCareers}</span>
              </Link>
            </div>
          </div>

          {heroArt ? (
            <div className="lg:col-span-5">
              <figure className="overflow-hidden rounded-xl border border-slate-200 bg-[#f4f8fc] shadow-sm">
                <div className="relative aspect-[16/9] w-full">
                  <Image
                    src={heroArt.src}
                    alt={heroArt.alt}
                    fill
                    sizes="(max-width: 1024px) 100vw, 42vw"
                    className="object-cover"
                  />
                </div>
                <figcaption className="border-t border-slate-100 bg-white px-4 py-2.5 text-start font-tajawal text-xs font-medium text-slate-600">
                  {heroArt.caption}
                </figcaption>
              </figure>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
