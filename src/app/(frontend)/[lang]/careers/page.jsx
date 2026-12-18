import Link from 'next/link';
import Image from 'next/image';
import {
  ArrowUpRight,
  Briefcase,
  Calendar,
  Clock,
  MapPin,
  ShieldCheck,
} from 'lucide-react';
import content from '@/data/content.json';
import Navbar from '@/components/Layout/Navbar';
import Footer from '@/components/Layout/Footer';
import { getCareersContent } from '@/lib/careers';

export const revalidate = 3600;

export async function generateStaticParams() {
  return [{ lang: 'en' }, { lang: 'ar' }];
}

const SITE_URL = 'https://www.atlahub.tech';

export async function generateMetadata({ params }) {
  const { lang } = await params;
  const isAr = lang === 'ar';
  const url = `${SITE_URL}/${isAr ? 'ar' : 'en'}/careers`;
  const ogImage = `${SITE_URL}/assets/images/careers/atlahub-careers-og-v2.jpg`;

  const title = isAr
    ? 'فرص العمل | أتلا هاب تك (Atla Hub Tech)'
    : 'Careers | Atla Hub Tech';

  const description = isAr
    ? 'فرصة عمل في أتلا هاب تك برام الله — منسّق التسويق الرقمي وحسابات العملاء بدوام كامل ضمن بيئة عمل مريحة ومنفتحة وتكافؤ تام للفرص.'
    : 'Now hiring at Atla Hub Tech in Ramallah — Digital Marketing & Account Coordinator (Full-time) in an open, comfortable, equal-opportunity office.';

  return {
    title,
    description,
    alternates: {
      canonical: url,
      languages: {
        en: `${SITE_URL}/en/careers`,
        ar: `${SITE_URL}/ar/careers`,
      },
    },
    openGraph: {
      type: 'website',
      url,
      siteName: 'Atla Hub Tech',
      title,
      description,
      locale: isAr ? 'ar_PS' : 'en_US',
      images: [
        {
          url: ogImage,
          secureUrl: ogImage,
          type: 'image/jpeg',
          width: 1200,
          height: 630,
          alt: isAr
            ? 'فرص العمل في أتلا هاب تك — رام الله'
            : 'Careers at Atla Hub Tech — Ramallah',
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [ogImage],
    },
  };
}

export default async function CareersHubPage({ params }) {
  const { lang } = await params;
  const locale = lang === 'ar' ? 'ar' : 'en';
  const pageContent = content[locale] || content.en;
  const careers = getCareersContent(locale);
  const { ui, gallery, activeJobs, hasActiveJobs } = careers;
  const heroPhoto = gallery[0];
  const secondaryPhotos = gallery.slice(1, 3);

  return (
    <div className="min-h-screen bg-white text-slate-900">
      <Navbar
        lang={locale}
        navData={pageContent.nav}
        brandData={pageContent.brand}
        hasActiveCareers={hasActiveJobs}
      />

      {/* Corporate Dark Hero Band */}
      <section className="relative overflow-hidden bg-[#08111d] pb-20 pt-32 text-white md:pb-24 md:pt-36">
        <div className="pointer-events-none absolute inset-0 bg-tech-pattern" />
        <div className="pointer-events-none absolute inset-x-0 top-20 h-px bg-gradient-to-r from-transparent via-brand-blue-light/40 to-transparent" />
        <div className="pointer-events-none absolute -top-24 end-0 h-80 w-80 rounded-full bg-brand-blue/20 blur-3xl" />

        <div className="container relative z-10 mx-auto px-6">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="text-start lg:col-span-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-4 py-1.5">
                <span
                  className={`h-2 w-2 rounded-full ${
                    hasActiveJobs ? 'bg-emerald-400' : 'bg-slate-400'
                  }`}
                />
                <span className="font-tajawal text-xs font-semibold tracking-wide text-slate-100">
                  {ui.sectionEyebrow}
                </span>
              </div>

              <h1 className="mt-6 font-cairo text-4xl font-bold leading-tight text-white md:text-5xl">
                {ui.sectionHeadline}
              </h1>

              <p className="mt-5 max-w-xl font-tajawal text-base leading-8 text-slate-300 md:text-lg">
                {ui.sectionSubheadline}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <a
                  href="#open-positions"
                  className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-brand-blue to-brand-blue-light px-6 py-3.5 font-cairo text-sm font-bold text-white shadow-lg shadow-brand-blue/25 transition hover:opacity-95"
                >
                  <span>
                    {hasActiveJobs
                      ? `${activeJobs.length} ${
                          activeJobs.length === 1
                            ? ui.activeOpeningsLabel
                            : ui.activeOpeningsPlural
                        }`
                      : ui.noOpeningsTitle}
                  </span>
                  <ArrowUpRight className="h-4 w-4" />
                </a>

                <div className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/[0.04] px-4 py-3 text-xs font-semibold text-slate-200">
                  <ShieldCheck className="h-4 w-4 text-brand-blue-light" />
                  <span>{ui.equalOpportunityTitle}</span>
                </div>
              </div>
            </div>

            {heroPhoto ? (
              <div className="lg:col-span-6">
                <figure className="overflow-hidden rounded-2xl border border-white/15 bg-[#f4f8fc] shadow-2xl">
                  <div className="relative aspect-[16/9] w-full">
                    <Image
                      src={heroPhoto.src}
                      alt={heroPhoto.alt}
                      fill
                      priority
                      sizes="(max-width: 1024px) 100vw, 50vw"
                      className="object-cover"
                    />
                  </div>
                  <figcaption className="border-t border-white/10 bg-[#0d1829] px-5 py-3 text-start font-tajawal text-xs font-medium text-slate-300">
                    {heroPhoto.caption}
                  </figcaption>
                </figure>
              </div>
            ) : null}
          </div>
        </div>
      </section>

      {/* Open Positions Directory */}
      <section id="open-positions" className="scroll-mt-24 bg-white py-20 md:py-24">
        <div className="container mx-auto px-6">
          <div className="flex flex-col items-start justify-between gap-4 border-b border-slate-200 pb-6 text-start md:flex-row md:items-end">
            <div>
              <p className="font-tajawal text-xs font-bold uppercase tracking-[0.2em] text-brand-blue">
                {locale === 'ar' ? 'الشواغر الحالية' : 'Current Openings'}
              </p>
              <h2 className="mt-2 font-cairo text-3xl font-bold text-slate-900">
                {hasActiveJobs
                  ? locale === 'ar'
                    ? 'الوظائف المتاحة للتقديم'
                    : 'Open Positions'
                  : ui.noOpeningsTitle}
              </h2>
            </div>
            {hasActiveJobs ? (
              <p className="font-tajawal text-sm font-semibold text-slate-500">
                {activeJobs.length}{' '}
                {activeJobs.length === 1
                  ? ui.activeOpeningsLabel
                  : ui.activeOpeningsPlural}
              </p>
            ) : null}
          </div>

          {hasActiveJobs ? (
            <div className="mt-8 space-y-6">
              {activeJobs.map((job) => (
                <article
                  key={job.slug}
                  className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-brand-blue/40 hover:shadow-lg sm:p-8"
                >
                  <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
                    <div className="max-w-3xl text-start">
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 font-tajawal text-xs font-bold text-emerald-700 ring-1 ring-emerald-200">
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                          {ui.openBadge}
                        </span>
                        <span className="font-tajawal text-xs font-bold uppercase tracking-wider text-brand-blue">
                          {job.department}
                        </span>
                        <span className="font-mono text-xs text-slate-400">
                          {job.referenceCode}
                        </span>
                      </div>

                      <h3 className="mt-3 font-cairo text-2xl font-bold text-slate-900 transition-colors group-hover:text-brand-blue">
                        <Link href={`/${locale}/careers/${job.slug}`}>
                          {job.title}
                        </Link>
                      </h3>
                      {job.subtitleEn ? (
                        <p className="mt-0.5 font-tajawal text-xs font-semibold tracking-wide text-slate-500">
                          {job.subtitleEn}
                        </p>
                      ) : null}

                      <p className="mt-3 font-tajawal text-sm leading-7 text-slate-600 md:text-base">
                        {job.summary}
                      </p>

                      <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 font-tajawal text-xs font-semibold text-slate-600">
                        <span className="inline-flex items-center gap-1.5">
                          <MapPin className="h-4 w-4 text-brand-blue" />
                          {job.location}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Briefcase className="h-4 w-4 text-brand-blue" />
                          {job.employmentType}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Clock className="h-4 w-4 text-brand-blue" />
                          {job.workMode}
                        </span>
                        <span className="inline-flex items-center gap-1.5 text-slate-700">
                          <Calendar className="h-4 w-4 text-brand-blue" />
                          {ui.openUntil} {job.expiresFormatted}
                        </span>
                      </div>
                    </div>

                    <div className="flex shrink-0 flex-col items-start gap-2 lg:items-end">
                      <Link
                        href={`/${locale}/careers/${job.slug}`}
                        className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-brand-blue to-brand-blue-light px-6 py-3.5 font-cairo text-sm font-bold text-white shadow-md shadow-brand-blue/20 transition hover:opacity-95"
                      >
                        <span>{ui.viewRole}</span>
                        <ArrowUpRight className="h-4 w-4" />
                      </Link>
                      <span className="font-tajawal text-xs font-medium text-slate-500">
                        {job.daysRemaining > 0
                          ? `${job.daysRemaining} ${ui.daysLeft}`
                          : ui.lastDay}
                      </span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="mt-8 rounded-2xl border border-slate-200 bg-slate-50 p-10 text-start">
              <h3 className="font-cairo text-xl font-bold text-slate-900">
                {ui.noOpeningsTitle}
              </h3>
              <p className="mt-2 max-w-2xl font-tajawal text-sm leading-7 text-slate-600">
                {ui.noOpeningsDescription}
              </p>
              <Link
                href={`/${locale}#contact`}
                className="mt-5 inline-flex items-center gap-2 rounded-lg bg-brand-blue px-5 py-2.5 font-cairo text-sm font-bold text-white transition hover:bg-brand-blue-light"
              >
                <span>{pageContent.nav?.contact}</span>
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* Workplace Culture & Photography Showcase */}
      <section className="border-t border-slate-200/80 bg-slate-50 py-20 md:py-24">
        <div className="container mx-auto px-6">
          <div className="max-w-3xl text-start">
            <p className="font-tajawal text-xs font-bold uppercase tracking-[0.2em] text-brand-blue">
              {ui.equalOpportunityTitle}
            </p>
            <h2 className="mt-2 font-cairo text-3xl font-bold text-slate-900">
              {locale === 'ar'
                ? 'كيف نعمل في أتلا هاب تك'
                : 'How We Work at Atla Hub Tech'}
            </h2>
            <p className="mt-3 font-tajawal text-base leading-8 text-slate-600">
              {ui.equalOpportunitySummary}
            </p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {ui.pillars.map((pillar) => (
              <div
                key={pillar.title}
                className="rounded-2xl border border-slate-200 bg-white p-6 text-start shadow-sm"
              >
                <div className="mb-4 h-1 w-10 rounded-full bg-gradient-to-r from-brand-blue to-brand-blue-light" />
                <h3 className="font-cairo text-lg font-bold text-slate-900">
                  {pillar.title}
                </h3>
                <p className="mt-2.5 font-tajawal text-sm leading-7 text-slate-600">
                  {pillar.description}
                </p>
              </div>
            ))}
          </div>

          {secondaryPhotos.length > 0 ? (
            <div className="mt-10 grid gap-6 md:grid-cols-2">
              {secondaryPhotos.map((photo) => (
                <figure
                  key={photo.id}
                  className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
                >
                  <div className="relative aspect-[4/3] w-full bg-[#f8fafc]">
                    <Image
                      src={photo.src}
                      alt={photo.alt}
                      fill
                      sizes="(max-width: 768px) 100vw, 50vw"
                      className="object-cover"
                    />
                  </div>
                  <figcaption className="border-t border-slate-100 px-5 py-3.5 text-start font-tajawal text-sm font-semibold text-slate-700">
                    {photo.caption}
                  </figcaption>
                </figure>
              ))}
            </div>
          ) : null}
        </div>
      </section>

      {/* Transparent Hiring Process */}
      <section className="border-t border-slate-200/80 bg-white py-20 md:py-24">
        <div className="container mx-auto px-6">
          <div className="max-w-3xl text-start">
            <p className="font-tajawal text-xs font-bold uppercase tracking-[0.2em] text-brand-blue">
              {ui.processEyebrow}
            </p>
            <h2 className="mt-2 font-cairo text-3xl font-bold text-slate-900">
              {ui.processHeadline}
            </h2>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {ui.processSteps.map((item) => (
              <div
                key={item.step}
                className="rounded-2xl border border-slate-200 bg-slate-50/60 p-7 text-start"
              >
                <span className="font-mono text-sm font-bold text-brand-blue">
                  {item.step}
                </span>
                <h3 className="mt-3 font-cairo text-xl font-bold text-slate-900">
                  {item.title}
                </h3>
                <p className="mt-2.5 font-tajawal text-sm leading-7 text-slate-600">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Footer
        lang={locale}
        navData={pageContent.nav}
        brandData={pageContent.brand}
        footerData={pageContent.footer}
      />
    </div>
  );
}
