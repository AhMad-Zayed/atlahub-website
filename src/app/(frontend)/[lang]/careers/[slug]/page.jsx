import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  Briefcase,
  Calendar,
  Mail,
  MapPin,
} from 'lucide-react';
import content from '@/data/content.json';
import Navbar from '@/components/Layout/Navbar';
import Footer from '@/components/Layout/Footer';
import CareerApplicationForm from '@/components/Careers/CareerApplicationForm';
import ShareRoleButton from '@/components/Careers/ShareRoleButton';
import {
  getAllCareerSlugs,
  getCareerJobBySlug,
  getCareersContent,
} from '@/lib/careers';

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
      title: locale === 'ar' ? 'الشاغر غير موجود' : 'Vacancy Not Found',
    };
  }

  const url = `${SITE_URL}/${locale}/careers/${job.slug}`;
  const ogImage = `${SITE_URL}${job.ogImage}`;
  const title =
    locale === 'ar'
      ? `شاغر: ${job.title}`
      : `Vacancy: ${job.title}`;

  return {
    title,
    description: job.summary,
    keywords:
      locale === 'ar'
        ? [
            'وظائف رام الله',
            'وظائف تسويق رقمي رام الله',
            'وظائف شاغرة فلسطين',
            'مسؤول تسويق رقمي رام الله',
            'إدارة حسابات عملاء رام الله',
            'وظائف سوشال ميديا فلسطين',
            'وظائف تسويق بالذكاء الاصطناعي فلسطين',
            'Atla Hub Tech',
            'أتلا هاب تك',
          ]
        : [
            'Digital Marketing Jobs Ramallah',
            'Account Specialist Jobs Palestine',
            'Marketing Jobs West Bank',
            'Social Media Jobs Ramallah',
            'AI Video Marketing Jobs Palestine',
            'Ramallah Vacancies 2026',
            'Atla Hub Tech Careers',
          ],
    alternates: {
      canonical: url,
      languages: {
        en: `${SITE_URL}/en/careers/${job.slug}`,
        ar: `${SITE_URL}/ar/careers/${job.slug}`,
      },
      types: {
        'application/xml': `${SITE_URL}/careers/feed.xml`,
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
  const heroArt = gallery[0];
  const supportingArt = gallery.slice(1, 3);
  const BackIcon = isAr ? ArrowRight : ArrowLeft;
  const emailSubject = encodeURIComponent(
    isAr
      ? `طلب توظيف — ${job.title} (${job.referenceCode})`
      : `Job Application — ${job.title} (${job.referenceCode})`
  );

  const escapeHtml = (str = '') =>
    String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');

  const jobPostingJsonLd = job.isActive
    ? {
        '@context': 'https://schema.org/',
        '@type': 'JobPosting',
        title: job.title,
        description: [
          `<p>${escapeHtml(job.companyOverview)}</p>`,
          ...job.jobObjective.map((p) => `<p>${escapeHtml(p)}</p>`),
          ...job.responsibilityGroups.map(
            (g) =>
              `<h3>${escapeHtml(g.title)}</h3><ul>${g.items
                .map((i) => `<li>${escapeHtml(i)}</li>`)
                .join('')}</ul>`
          ),
          `<h3>${escapeHtml(ui.labels.academicQualifications)}</h3><ul>${job.academicQualifications
            .map((i) => `<li>${escapeHtml(i)}</li>`)
            .join('')}</ul>`,
          `<h3>${escapeHtml(ui.labels.professionalExperience)}</h3><ul>${job.professionalExperience
            .map((i) => `<li>${escapeHtml(i)}</li>`)
            .join('')}</ul>`,
          `<h3>${escapeHtml(ui.labels.competencies)}</h3><ul>${job.competencies
            .map((i) => `<li>${escapeHtml(i)}</li>`)
            .join('')}</ul>`,
        ].join(''),
        identifier: {
          '@type': 'PropertyValue',
          name: 'Atla Hub Tech',
          value: job.referenceCode,
        },
        datePosted: job.publishedAt.slice(0, 10),
        validThrough: job.expiresAt,
        employmentType: 'FULL_TIME',
        directApply: true,
        url: `${SITE_URL}/${locale}/careers/${job.slug}`,
        hiringOrganization: {
          '@type': 'Organization',
          name: 'Atla Hub Tech',
          sameAs: SITE_URL,
          logo: `${SITE_URL}/assets/images/AtlaHub_Tech_Logo.png`,
        },
        jobLocation: {
          '@type': 'Place',
          address: {
            '@type': 'PostalAddress',
            streetAddress: job.streetAddress,
            postalCode: job.postalCode,
            addressLocality: 'Ramallah',
            addressRegion: 'West Bank',
            addressCountry: 'PS',
          },
        },
        applicantLocationRequirements: {
          '@type': 'Country',
          name: 'Palestine',
        },
      }
    : null;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {jobPostingJsonLd ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jobPostingJsonLd) }}
        />
      ) : null}
      <Navbar
        lang={locale}
        navData={pageContent.nav}
        brandData={pageContent.brand}
        hasActiveCareers={hasActiveJobs}
      />

      {/* Corporate Header Band */}
      <header className="border-b border-slate-800 bg-[#08111d] pb-12 pt-28 text-white md:pb-14 md:pt-32">
        <div className="container mx-auto max-w-6xl px-6 text-start">
          <Link
            href={`/${locale}/careers`}
            className="inline-flex items-center gap-2 font-tajawal text-sm font-medium text-brand-blue-light transition hover:text-white"
          >
            <BackIcon className="h-4 w-4" aria-hidden="true" />
            <span>{ui.backToCareers}</span>
          </Link>

          <div className="mt-6 flex flex-wrap items-center gap-3 text-xs font-medium text-slate-300">
            <span className="font-tajawal font-semibold text-brand-blue-light">
              {ui.labels.vacancyNotice}
            </span>
            <span className="text-slate-600" aria-hidden="true">|</span>
            <span dir="ltr" className="font-mono text-slate-300">
              {job.referenceCode}
            </span>
            <span className="text-slate-600" aria-hidden="true">|</span>
            <span className={job.isActive ? 'text-emerald-300' : 'text-slate-400'}>
              {job.isActive ? ui.openBadge : ui.closedBadge}
            </span>
          </div>

          <h1 className="mt-3 max-w-4xl font-cairo text-3xl font-bold leading-snug text-white md:text-4xl">
            {job.title}
          </h1>
          {job.subtitleSecondary ? (
            <p
              dir={isAr ? 'ltr' : 'rtl'}
              className="mt-1.5 inline-block font-tajawal text-base font-medium text-slate-300"
            >
              {job.subtitleSecondary}
            </p>
          ) : null}

          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2.5 font-tajawal text-sm text-slate-300">
            <span className="inline-flex items-center gap-2">
              <MapPin className="h-4 w-4 text-brand-blue-light" aria-hidden="true" />
              {job.location}
            </span>
            <span className="inline-flex items-center gap-2">
              <Briefcase className="h-4 w-4 text-brand-blue-light" aria-hidden="true" />
              {job.workMode}
            </span>
            <span className="inline-flex items-center gap-2">
              <Calendar className="h-4 w-4 text-brand-blue-light" aria-hidden="true" />
              <span>
                {ui.openUntil}: {job.expiresFormatted}
              </span>
            </span>
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            {job.isActive ? (
              <a
                href="#apply"
                className="inline-flex items-center justify-center rounded-lg bg-brand-blue px-6 py-2.5 font-cairo text-sm font-bold text-white transition hover:bg-brand-blue-light"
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

      {/* Main Content + Concise Summary Sidebar */}
      <main className="container mx-auto max-w-6xl px-6 py-10 md:py-14">
        {heroArt ? (
          <figure className="mb-10 overflow-hidden rounded-xl border border-slate-200 bg-[#f4f8fc] shadow-sm">
            <div className="relative mx-auto aspect-[16/9] w-full max-w-4xl">
              <Image
                src={heroArt.src}
                alt={heroArt.alt}
                fill
                priority
                sizes="(max-width: 896px) 100vw, 896px"
                className="object-contain"
              />
            </div>
            <figcaption className="border-t border-slate-100 bg-white px-5 py-2.5 text-start font-tajawal text-xs font-semibold text-slate-600">
              {heroArt.caption}
            </figcaption>
          </figure>
        ) : null}

        <div className="grid items-start gap-8 lg:grid-cols-[1fr_320px]">
          {/* Authoritative Vacancy Specification */}
          <div className="space-y-8 text-start">
            {/* About & Job Objective */}
            <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
              <h2 className="font-cairo text-xl font-bold text-slate-900">
                {ui.labels.aboutCompany}
              </h2>
              <p className="mt-3 font-tajawal text-base leading-8 text-slate-700">
                {job.companyOverview}
              </p>

              <div className="mt-7 border-t border-slate-100 pt-7">
                <h2 className="font-cairo text-xl font-bold text-slate-900">
                  {ui.labels.jobObjective}
                </h2>
                <div className="mt-3 space-y-3">
                  {job.jobObjective.map((paragraph, idx) => (
                    <p key={idx} className="font-tajawal text-base leading-8 text-slate-700">
                      {paragraph}
                    </p>
                  ))}
                </div>
              </div>
            </section>

            {/* Key Responsibilities (Grouped by Domain) */}
            <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
              <h2 className="border-b border-slate-100 pb-4 font-cairo text-xl font-bold text-slate-900">
                {ui.labels.responsibilities}
              </h2>

              <div className="mt-6 space-y-7">
                {job.responsibilityGroups.map((group) => (
                  <div key={group.title}>
                    <h3 className="font-cairo text-base font-bold text-brand-blue">
                      {group.title}
                    </h3>
                    <ul className="mt-3 space-y-2.5">
                      {group.items.map((item, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-3 font-tajawal text-sm leading-7 text-slate-700 md:text-base"
                        >
                          <span
                            className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-slate-400"
                            aria-hidden="true"
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>

            {/* Academic Qualifications & Mandatory Professional Experience */}
            <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
              <div>
                <h2 className="font-cairo text-xl font-bold text-slate-900">
                  {ui.labels.academicQualifications}
                </h2>
                <ul className="mt-3 space-y-2.5">
                  {job.academicQualifications.map((item, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-3 font-tajawal text-sm leading-7 text-slate-700 md:text-base"
                    >
                      <span
                        className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-blue"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-7 border-t border-slate-100 pt-7">
                <h2 className="font-cairo text-xl font-bold text-slate-900">
                  {ui.labels.professionalExperience}
                </h2>
                <ul className="mt-4 space-y-2.5">
                  {job.professionalExperience.map((item, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-3 font-tajawal text-sm leading-7 text-slate-700 md:text-base"
                    >
                      <span
                        className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-blue"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </section>

            {/* Essential Competencies & Preferred Qualifications */}
            <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
              <div>
                <h2 className="font-cairo text-xl font-bold text-slate-900">
                  {ui.labels.competencies}
                </h2>
                <ul className="mt-4 space-y-2.5">
                  {job.competencies.map((item, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-3 font-tajawal text-sm leading-7 text-slate-700 md:text-base"
                    >
                      <span
                        className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-slate-400"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-7 border-t border-slate-100 pt-7">
                <h2 className="font-cairo text-xl font-bold text-slate-900">
                  {ui.labels.preferredQualifications}
                </h2>
                <ul className="mt-4 space-y-2.5">
                  {job.preferredQualifications.map((item, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-3 font-tajawal text-sm leading-7 text-slate-700 md:text-base"
                    >
                      <span
                        className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-slate-400"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </section>

            {/* Application, Selection Process & Equal Opportunity */}
            <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
              <h2 className="font-cairo text-xl font-bold text-slate-900">
                {ui.labels.recruitmentProcess}
              </h2>

              <p className="mt-4 font-tajawal text-sm font-semibold text-slate-800 md:text-base">
                {job.recruitment.attachmentsIntro}
              </p>
              <ul className="mt-3 space-y-2">
                {job.recruitment.attachments.map((item, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-3 font-tajawal text-sm leading-7 text-slate-700 md:text-base"
                  >
                    <span
                      className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-blue"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-6 space-y-3 border-t border-slate-100 pt-5 font-tajawal text-sm leading-7 text-slate-700 md:text-base">
                <p>
                  {job.recruitment.channelNote}{' '}
                  <a
                    href={`mailto:${job.applyEmail}?subject=${emailSubject}`}
                    dir="ltr"
                    className="inline-block font-semibold text-brand-blue hover:underline"
                  >
                    {job.applyEmail}
                  </a>
                </p>
                <p>{job.recruitment.selectionNote}</p>
                <p className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700">
                  {job.recruitment.equalOpportunity}
                </p>
              </div>

              {supportingArt.length > 0 ? (
                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  {supportingArt.map((art) => (
                    <figure
                      key={art.id}
                      className="overflow-hidden rounded-xl border border-slate-200 bg-[#f8fafc]"
                    >
                      <div className="relative aspect-[4/3] w-full">
                        <Image
                          src={art.src}
                          alt={art.alt}
                          fill
                          sizes="(max-width: 768px) 100vw, 400px"
                          className="object-cover"
                        />
                      </div>
                      <figcaption className="border-t border-slate-100 bg-white px-3.5 py-2.5 font-tajawal text-xs font-medium text-slate-600">
                        {art.caption}
                      </figcaption>
                    </figure>
                  ))}
                </div>
              ) : null}
            </section>

            {/* Screening Application Form */}
            <CareerApplicationForm
              job={job}
              lang={locale}
              formCopy={ui.form}
              labels={ui.labels}
            />
          </div>

          {/* Concise Sticky Vacancy Summary Sidebar */}
          <aside className="lg:sticky lg:top-28">
            <div className="rounded-xl border border-slate-200 bg-white p-6 text-start shadow-sm">
              <h2 className="border-b border-slate-100 pb-3.5 font-cairo text-base font-bold text-slate-900">
                {ui.labels.roleDetails}
              </h2>

              <dl className="mt-4 space-y-4 font-tajawal text-sm">
                <div>
                  <dt className="text-xs font-medium text-slate-500">
                    {ui.labels.reference}
                  </dt>
                  <dd dir="ltr" className="mt-0.5 inline-block font-mono text-sm font-bold text-slate-900">
                    {job.referenceCode}
                  </dd>
                </div>

                <div>
                  <dt className="text-xs font-medium text-slate-500">
                    {ui.labels.department}
                  </dt>
                  <dd className="mt-0.5 font-semibold text-slate-900">
                    {job.department}
                  </dd>
                </div>

                <div>
                  <dt className="text-xs font-medium text-slate-500">
                    {ui.labels.location}
                  </dt>
                  <dd className="mt-0.5 font-semibold text-slate-900">
                    {job.streetAddress && <span className="block">{job.streetAddress}</span>}
                    {job.location}
                    {job.postalCode && <bdi dir="ltr" className="ms-1">{job.postalCode}</bdi>}
                  </dd>
                </div>

                <div>
                  <dt className="text-xs font-medium text-slate-500">
                    {ui.labels.workMode}
                  </dt>
                  <dd className="mt-0.5 font-semibold text-slate-900">
                    {job.workMode}
                  </dd>
                </div>

                <div>
                  <dt className="text-xs font-medium text-slate-500">
                    {ui.publishedOn}
                  </dt>
                  <dd className="mt-0.5 font-semibold text-slate-900">
                    {job.publishedFormatted}
                  </dd>
                </div>

                <div>
                  <dt className="text-xs font-medium text-slate-500">
                    {ui.labels.deadline}
                  </dt>
                  <dd className="mt-0.5 font-semibold text-slate-900">
                    {job.expiresFormatted}
                  </dd>
                </div>
              </dl>

              <div className="mt-6 flex flex-col gap-2.5 border-t border-slate-100 pt-5">
                {job.isActive ? (
                  <>
                    <a
                      href="#apply"
                      className="inline-flex w-full items-center justify-center rounded-lg bg-brand-blue px-4 py-2.5 font-cairo text-sm font-bold text-white transition hover:bg-brand-blue-light"
                    >
                      {ui.applyNow}
                    </a>
                    <a
                      href={`mailto:${job.applyEmail}?subject=${emailSubject}`}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-slate-300 bg-slate-50 px-4 py-2.5 font-tajawal text-xs font-semibold text-slate-700 transition hover:border-brand-blue hover:text-brand-blue"
                    >
                      <Mail className="h-4 w-4" aria-hidden="true" />
                      <span dir="ltr">{job.applyEmail}</span>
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
