import Link from 'next/link';
import Image from 'next/image';
import { ArrowUpRight, Briefcase, Calendar, MapPin } from 'lucide-react';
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

  const title = isAr ? 'الشواغر الوظيفية' : 'Careers & Open Vacancies';

  const description = isAr
    ? 'شاغر مسؤول/ة التسويق الرقمي وإدارة حسابات العملاء (AHT-DM-2026-01) في أتلا هاب تك (AtlaHub Tech) — رام الله، فلسطين. آخر موعد للتقديم: 18 كانون الثاني 2027.'
    : 'Now recruiting Digital Marketing & Account Specialist (AHT-DM-2026-01) at AtlaHub Tech (AtlaHub) in Ramallah, Palestine. Deadline: January 18, 2027.';

  return {
    title,
    description,
    alternates: {
      canonical: url,
      languages: {
        en: `${SITE_URL}/en/careers`,
        ar: `${SITE_URL}/ar/careers`,
        'x-default': `${SITE_URL}/en/careers`,
      },
    },
    openGraph: {
      type: 'website',
      url,
      siteName: 'AtlaHub Tech',
      title: `${title} | AtlaHub Tech`,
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
            ? 'الشواغر الوظيفية في أتلا هاب تك — رام الله'
            : 'Vacancies at Atla Hub Tech — Ramallah',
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
  const isAr = locale === 'ar';
  const pageContent = content[locale] || content.en;
  const { ui, gallery, activeJobs, hasActiveJobs } = getCareersContent(locale);
  const heroArt = gallery[0];
  const supportingArt = gallery.slice(1, 3);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Navbar
        lang={locale}
        navData={pageContent.nav}
        brandData={pageContent.brand}
        hasActiveCareers={hasActiveJobs}
      />

      {/* Corporate Header Band */}
      <header className="border-b border-slate-800 bg-[#08111d] pb-14 pt-32 text-white md:pb-16 md:pt-36">
        <div className="container mx-auto max-w-6xl px-6">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="text-start lg:col-span-6">
              <p className="font-tajawal text-xs font-semibold tracking-wider text-brand-blue-light">
                {ui.hubEyebrow}
              </p>
              <h1 className="mt-3 font-cairo text-3xl font-bold text-white md:text-4xl">
                {ui.hubHeadline}
              </h1>
              <p className="mt-4 max-w-2xl font-tajawal text-base leading-8 text-slate-300">
                {ui.hubSubheadline}
              </p>
            </div>

            {heroArt ? (
              <div className="lg:col-span-6">
                <figure className="overflow-hidden rounded-xl border border-white/15 bg-[#f4f8fc] shadow-xl">
                  <div className="relative aspect-[16/9] w-full">
                    <Image
                      src={heroArt.src}
                      alt={heroArt.alt}
                      fill
                      priority
                      sizes="(max-width: 1024px) 100vw, 50vw"
                      className="object-cover"
                    />
                  </div>
                  <figcaption className="border-t border-white/10 bg-[#0d1829] px-4 py-2.5 text-start font-tajawal text-xs font-medium text-slate-300">
                    {heroArt.caption}
                  </figcaption>
                </figure>
              </div>
            ) : null}
          </div>
        </div>
      </header>

      {/* Open Vacancies List */}
      <main className="container mx-auto max-w-6xl px-6 py-12 md:py-16">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4 text-start">
          <h2 className="font-cairo text-xl font-bold text-slate-900">
            {hasActiveJobs
              ? `${activeJobs.length} ${
                  activeJobs.length === 1
                    ? ui.activeOpeningsLabel
                    : ui.activeOpeningsPlural
                }`
              : ui.noOpeningsTitle}
          </h2>
          <a
            href="mailto:career@atlahub.tech"
            dir="ltr"
            className="font-tajawal text-sm font-semibold text-brand-blue hover:underline"
          >
            career@atlahub.tech
          </a>
        </div>

        {hasActiveJobs ? (
          <div className="mt-6 space-y-5">
            {activeJobs.map((job) => (
              <article
                key={job.slug}
                className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-brand-blue/40 sm:p-8"
              >
                <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
                  <div className="max-w-2xl text-start">
                    <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-slate-500">
                      <span dir="ltr" className="font-mono font-semibold text-slate-700">
                        {job.referenceCode}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-tajawal font-semibold text-brand-blue">
                        {job.department}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-tajawal font-semibold text-emerald-700">
                        {ui.openBadge}
                      </span>
                    </div>

                    <h3 className="mt-2.5 font-cairo text-2xl font-bold text-slate-900">
                      <Link
                        href={`/${locale}/careers/${job.slug}`}
                        className="transition hover:text-brand-blue"
                      >
                        {job.title}
                      </Link>
                    </h3>
                    {job.subtitleSecondary ? (
                      <p
                        dir={isAr ? 'ltr' : 'rtl'}
                        className="mt-1 inline-block font-tajawal text-sm font-medium text-slate-500"
                      >
                        {job.subtitleSecondary}
                      </p>
                    ) : null}

                    <p className="mt-3 font-tajawal text-sm leading-7 text-slate-600 md:text-base">
                      {job.summary}
                    </p>

                    <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 font-tajawal text-xs font-semibold text-slate-600">
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="h-4 w-4 text-brand-blue" aria-hidden="true" />
                        {job.location}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Briefcase className="h-4 w-4 text-brand-blue" aria-hidden="true" />
                        {job.workMode}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="h-4 w-4 text-brand-blue" aria-hidden="true" />
                        {ui.openUntil}: {job.expiresFormatted}
                      </span>
                    </div>
                  </div>

                  <div className="shrink-0">
                    <Link
                      href={`/${locale}/careers/${job.slug}`}
                      className="inline-flex items-center gap-2 rounded-lg bg-brand-blue px-5 py-3 font-cairo text-sm font-bold text-white transition hover:bg-brand-blue-light"
                    >
                      <span>{ui.viewRole}</span>
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="mt-6 rounded-xl border border-slate-200 bg-white p-8 text-start">
            <h3 className="font-cairo text-lg font-bold text-slate-900">
              {ui.noOpeningsTitle}
            </h3>
            <p className="mt-2 font-tajawal text-sm leading-7 text-slate-600">
              {ui.noOpeningsDescription}
            </p>
          </div>
        )}
        {supportingArt.length > 0 ? (
          <section className="mt-12 grid gap-6 md:grid-cols-2">
            {supportingArt.map((art) => (
              <figure
                key={art.id}
                className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"
              >
                <div className="relative aspect-[4/3] w-full bg-[#f8fafc]">
                  <Image
                    src={art.src}
                    alt={art.alt}
                    fill
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="object-cover"
                  />
                </div>
                <figcaption className="border-t border-slate-100 px-5 py-3 text-start font-tajawal text-xs font-semibold text-slate-600">
                  {art.caption}
                </figcaption>
              </figure>
            ))}
          </section>
        ) : null}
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
