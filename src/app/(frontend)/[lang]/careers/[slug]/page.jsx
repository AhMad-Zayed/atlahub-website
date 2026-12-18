import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  Briefcase,
  Calendar,
  CheckCircle2,
  Clock,
  Mail,
  MapPin,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import content from '@/data/content.json';
import Navbar from '@/components/Layout/Navbar';
import Footer from '@/components/Layout/Footer';
import CareerApplicationForm from '@/components/Careers/CareerApplicationForm';
import ShareRoleButton from '@/components/Careers/ShareRoleButton';
import { getAllCareerSlugs, getCareerJobBySlug, getCareersContent } from '@/lib/careers';

export const revalidate = 3600;

export async function generateStaticParams() {
  const slugs = getAllCareerSlugs();
  return ['en', 'ar'].flatMap((lang) => slugs.map((slug) => ({ lang, slug })));
}

const SITE_URL = 'https://www.atlahub.tech';

export async function generateMetadata({ params }) {
  const { lang, slug } = await params;
  const locale = lang === 'ar' ? 'ar' : 'en';
  const job = getCareerJobBySlug(slug, locale);

  if (!job) {
    return {
      title: locale === 'ar' ? 'الشاغر غير موجود | أتلا هاب تك' : 'Role Not Found | Atla Hub Tech',
    };
  }

  const url = `${SITE_URL}/${locale}/careers/${job.slug}`;
  const ogImage = `${SITE_URL}/assets/images/careers/atlahub-careers-og-v2.jpg`;
  const title =
    locale === 'ar'
      ? `فرصة عمل: ${job.title} | أتلا هاب تك`
      : `Hiring: ${job.title} | Atla Hub Tech`;

  return {
    title,
    description: job.summary,
    alternates: {
      canonical: url,
      languages: {
        en: `${SITE_URL}/en/careers/${job.slug}`,
        ar: `${SITE_URL}/ar/careers/${job.slug}`,
      },
    },
    openGraph: {
      type: 'website',
      url,
      siteName: 'Atla Hub Tech',
      title,
      description: job.summary,
      locale: locale === 'ar' ? 'ar_PS' : 'en_US',
      images: [
        {
          url: ogImage,
          secureUrl: ogImage,
          type: 'image/jpeg',
          width: 1200,
          height: 630,
          alt: `${job.title} — Atla Hub Tech`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description: job.summary,
      images: [ogImage],
    },
  };
}

export default async function CareerDetailPage({ params }) {
  const { lang, slug } = await params;
  const locale = lang === 'ar' ? 'ar' : 'en';
  const isAr = locale === 'ar';
  const pageContent = content[locale] || content.en;
  const careers = getCareersContent(locale);
  const job = getCareerJobBySlug(slug, locale);

  if (!job) {
    notFound();
  }

  const { ui, gallery, hasActiveJobs } = careers;
  const BackIcon = isAr ? ArrowRight : ArrowLeft;
  const supportingPhotos = gallery.slice(1, 3);
  const emailSubject = encodeURIComponent(
    isAr
      ? `طلب توظيف — ${job.title} (${job.referenceCode})`
      : `Job Application — ${job.title} (${job.referenceCode})`
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Navbar
        lang={locale}
        navData={pageContent.nav}
        brandData={pageContent.brand}
        hasActiveCareers={hasActiveJobs}
      />

      {/* Corporate Header Band */}
      <header className="relative overflow-hidden bg-[#08111d] pb-16 pt-32 text-white md:pb-20 md:pt-36">
        <div className="pointer-events-none absolute inset-0 bg-tech-pattern" />
        <div className="pointer-events-none absolute -top-24 end-0 h-80 w-80 rounded-full bg-brand-blue/20 blur-3xl" />

        <div className="container relative z-10 mx-auto max-w-6xl px-6 text-start">
          <Link
            href={`/${locale}/careers`}
            className="inline-flex items-center gap-2 font-tajawal text-sm font-semibold text-brand-blue-light transition hover:text-white"
          >
            <BackIcon className="h-4 w-4" />
            <span>{ui.backToCareers}</span>
          </Link>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <span
              className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1 font-tajawal text-xs font-bold ${
                job.isActive
                  ? 'bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-400/30'
                  : 'bg-slate-700/60 text-slate-300 ring-1 ring-white/15'
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  job.isActive ? 'bg-emerald-400' : 'bg-slate-400'
                }`}
              />
              {job.isActive ? ui.openBadge : ui.closedBadge}
            </span>
            <span className="rounded-full border border-white/15 bg-white/[0.06] px-3.5 py-1 font-tajawal text-xs font-semibold text-slate-200">
              {job.department}
            </span>
            <span className="font-mono text-xs text-slate-400">{job.referenceCode}</span>
          </div>

          <h1 className="mt-5 max-w-4xl font-cairo text-3xl font-bold leading-tight text-white md:text-5xl">
            {job.title}
          </h1>
          {job.subtitleEn ? (
            <p className="mt-2 font-tajawal text-base font-semibold tracking-wide text-brand-blue-light">
              {job.subtitleEn}
            </p>
          ) : null}

          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 font-tajawal text-sm text-slate-300">
            <span className="inline-flex items-center gap-2">
              <MapPin className="h-4 w-4 text-brand-blue-light" />
              {job.location}
            </span>
            <span className="inline-flex items-center gap-2">
              <Briefcase className="h-4 w-4 text-brand-blue-light" />
              {job.employmentType}
            </span>
            <span className="inline-flex items-center gap-2">
              <Clock className="h-4 w-4 text-brand-blue-light" />
              {job.workMode}
            </span>
            <span className="inline-flex items-center gap-2">
              <Calendar className="h-4 w-4 text-brand-blue-light" />
              {ui.openUntil} {job.expiresFormatted}
            </span>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            {job.isActive ? (
              <a
                href="#apply"
                className="inline-flex items-center justify-center rounded-lg bg-gradient-to-r from-brand-blue to-brand-blue-light px-6 py-3 font-cairo text-sm font-bold text-white shadow-lg shadow-brand-blue/25 transition hover:opacity-95"
              >
                {ui.applyNow}
              </a>
            ) : null}
            <ShareRoleButton
              label={ui.labels.shareRole}
              copiedLabel={ui.labels.linkCopied}
              variant="dark"
            />
          </div>
        </div>
      </header>

      {/* Main Content & Sticky Sidebar */}
      <main className="container mx-auto max-w-6xl px-6 py-12 md:py-16">
        {/* Editorial Brand Illustration Hero */}
        {job.heroImage ? (
          <figure className="mb-12 overflow-hidden rounded-2xl border border-slate-200 bg-[#f4f8fc] shadow-md">
            <div className="relative mx-auto aspect-[16/9] w-full max-w-4xl">
              <Image
                src={job.heroImage}
                alt={gallery[0]?.alt || job.title}
                fill
                priority
                sizes="(max-width: 896px) 100vw, 896px"
                className="object-contain"
              />
            </div>
            {gallery[0]?.caption ? (
              <figcaption className="border-t border-slate-100 bg-white px-5 py-3 text-start font-tajawal text-xs font-semibold text-slate-600">
                {gallery[0].caption}
              </figcaption>
            ) : null}
          </figure>
        ) : null}

        <div className="grid items-start gap-10 lg:grid-cols-[1fr_340px]">
          {/* Primary Role Specification */}
          <div className="space-y-8 text-start">
            {/* About Atla Hub Tech & Role Overview */}
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
              <h2 className="font-cairo text-xl font-bold text-slate-900 md:text-2xl">
                {ui.labels.aboutCompany}
              </h2>
              <p className="mt-4 font-tajawal text-base leading-8 text-slate-700">
                {job.companyOverview}
              </p>

              <div className="mt-8 border-t border-slate-100 pt-7">
                <h2 className="font-cairo text-xl font-bold text-slate-900 md:text-2xl">
                  {ui.labels.aboutRole}
                </h2>
                <p className="mt-4 font-tajawal text-base leading-8 text-slate-700">
                  {job.roleOverview}
                </p>
              </div>
            </section>

            {/* Responsibilities */}
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
              <h2 className="font-cairo text-xl font-bold text-slate-900 md:text-2xl">
                {ui.labels.responsibilities}
              </h2>
              <ul className="mt-6 space-y-4">
                {job.responsibilities.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-3.5">
                    <span className="mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-brand-blue/10 font-mono text-xs font-bold text-brand-blue">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="font-tajawal text-base leading-7 text-slate-700">
                      {item}
                    </span>
                  </li>
                ))}
              </ul>
            </section>

            {/* Qualifications & Nice-to-Have */}
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
              <h2 className="font-cairo text-xl font-bold text-slate-900 md:text-2xl">
                {ui.labels.requirements}
              </h2>
              <ul className="mt-6 space-y-3.5">
                {job.requirements.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-3">
                    <CheckCircle2 className="mt-1 h-5 w-5 shrink-0 text-brand-blue" />
                    <span className="font-tajawal text-base leading-7 text-slate-700">
                      {item}
                    </span>
                  </li>
                ))}
              </ul>

              {job.niceToHave?.length ? (
                <div className="mt-8 rounded-xl border border-brand-blue/20 bg-brand-blue/[0.04] p-5">
                  <div className="flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-brand-blue" />
                    <h3 className="font-cairo text-base font-bold text-slate-900">
                      {ui.labels.niceToHave}
                    </h3>
                  </div>
                  <ul className="mt-3 space-y-2">
                    {job.niceToHave.map((bonus, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2.5 font-tajawal text-sm leading-7 text-slate-700"
                      >
                        <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-blue" />
                        <span>{bonus}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </section>

            {/* Workplace Culture & Photography */}
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
              <div className="flex items-start gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-blue/10 text-brand-blue">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="font-cairo text-xl font-bold text-slate-900">
                    {ui.labels.workplaceCulture}
                  </h2>
                  <p className="mt-3 font-tajawal text-base leading-8 text-slate-700">
                    {job.cultureNote}
                  </p>
                </div>
              </div>

              {supportingPhotos.length > 0 ? (
                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  {supportingPhotos.map((photo) => (
                    <figure
                      key={photo.id}
                      className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50"
                    >
                      <div className="relative aspect-[4/3] w-full">
                        <Image
                          src={photo.src}
                          alt={photo.alt}
                          fill
                          sizes="(max-width: 768px) 100vw, 400px"
                          className="object-cover"
                        />
                      </div>
                      <figcaption className="border-t border-slate-100 bg-white px-3.5 py-2.5 font-tajawal text-xs font-medium text-slate-600">
                        {photo.caption}
                      </figcaption>
                    </figure>
                  ))}
                </div>
              ) : null}
            </section>

            {/* Direct Online Application Form */}
            <CareerApplicationForm
              job={job}
              lang={locale}
              formCopy={ui.form}
              labels={ui.labels}
            />
          </div>

          {/* Sticky Sidebar Summary Card */}
          <aside className="space-y-6 lg:sticky lg:top-28">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 text-start shadow-sm">
              <h2 className="border-b border-slate-100 pb-4 font-cairo text-lg font-bold text-slate-900">
                {ui.labels.roleDetails}
              </h2>

              <dl className="mt-5 space-y-4 font-tajawal text-sm">
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    {ui.labels.department}
                  </dt>
                  <dd className="mt-1 font-semibold text-slate-900">{job.department}</dd>
                </div>

                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    {ui.labels.location}
                  </dt>
                  <dd className="mt-1 font-semibold text-slate-900">{job.location}</dd>
                </div>

                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    {ui.labels.employmentType}
                  </dt>
                  <dd className="mt-1 font-semibold text-slate-900">{job.employmentType}</dd>
                </div>

                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    {ui.labels.workMode}
                  </dt>
                  <dd className="mt-1 font-semibold text-slate-900">{job.workMode}</dd>
                </div>

                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    {ui.publishedOn}
                  </dt>
                  <dd className="mt-1 font-semibold text-slate-900">
                    {job.publishedFormatted}
                  </dd>
                </div>

                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    {ui.labels.deadline}
                  </dt>
                  <dd className="mt-1 font-semibold text-slate-900">
                    {job.expiresFormatted}
                  </dd>
                  {job.isActive ? (
                    <span className="mt-1.5 inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700">
                      {job.daysRemaining > 0
                        ? `${job.daysRemaining} ${ui.daysLeft}`
                        : ui.lastDay}
                    </span>
                  ) : (
                    <span className="mt-1.5 inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-bold text-slate-600">
                      {ui.closedBadge}
                    </span>
                  )}
                </div>

                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    {ui.labels.reference}
                  </dt>
                  <dd className="mt-1 font-mono text-xs font-bold text-slate-700">
                    {job.referenceCode}
                  </dd>
                </div>
              </dl>

              <div className="mt-6 flex flex-col gap-3 border-t border-slate-100 pt-5">
                {job.isActive ? (
                  <>
                    <a
                      href="#apply"
                      className="inline-flex w-full items-center justify-center rounded-lg bg-gradient-to-r from-brand-blue to-brand-blue-light px-5 py-3 font-cairo text-sm font-bold text-white shadow-md shadow-brand-blue/20 transition hover:opacity-95"
                    >
                      {ui.applyNow}
                    </a>
                    <a
                      href={`mailto:${job.applyEmail}?subject=${emailSubject}`}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-slate-300 bg-slate-50 px-4 py-2.5 font-tajawal text-xs font-semibold text-slate-700 transition hover:border-brand-blue hover:text-brand-blue"
                    >
                      <Mail className="h-4 w-4" />
                      <span>{job.applyEmail}</span>
                    </a>
                  </>
                ) : null}
                <ShareRoleButton
                  label={ui.labels.shareRole}
                  copiedLabel={ui.labels.linkCopied}
                  variant="light"
                />
              </div>
            </div>

            <div className="rounded-2xl border border-brand-blue/20 bg-brand-blue/[0.04] p-5 text-start">
              <div className="flex items-center gap-2 text-brand-blue">
                <ShieldCheck className="h-4 w-4" />
                <p className="font-cairo text-sm font-bold text-slate-900">
                  {ui.equalOpportunityTitle}
                </p>
              </div>
              <p className="mt-2 font-tajawal text-xs leading-6 text-slate-600">
                {ui.equalOpportunitySummary}
              </p>
            </div>
          </aside>
        </div>
      </main>

      <Footer
        lang={locale}
        navData={pageContent.nav}
        brandData={pageContent.brand}
        footerData={pageContent.footer}
      />
    </div>
  );
}
