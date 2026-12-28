import { offers, chatLink } from '@/lib/offers.mjs';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import content from '@/data/content.json';
import { ArrowUpRight } from 'lucide-react';
import Navbar from '@/components/Layout/Navbar';
import Footer from '@/components/Layout/Footer';
import { getPortfolioCategoriesForService } from '@/components/Portfolio/portfolioSectors';
import { getMergedPortfolio } from '@/lib/portfolio-content';
import { getCareersContent } from '@/lib/careers';
import { SITE_URL, SUPPORTED_LANGS } from '@/lib/ai-knowledge';

export async function generateMetadata({ params }) {
  const { lang, id } = await params;
  const locale = SUPPORTED_LANGS.has(lang) ? lang : 'en';
  const pageContent = content[locale] || content.en;
  const serviceOverview = pageContent.services?.list?.find((item) => item.id === id);
  const serviceDetail = pageContent.serviceDetails?.[id];

  if (!serviceOverview || !serviceDetail) {
    return { title: 'Service Not Found | Atla Hub Tech' };
  }

  const shortTitles = {
    en: {
      'cybersecurity-forensics': 'Cybersecurity, Anti-Blackmail & Recovery',
      'student-services-travel': 'Student Admissions, Scholarships, Visa & Flights',
      'software-development': 'Software, Web & Mobile Development',
      'digital-marketing-creative': 'Digital Marketing & Media Production',
      infrastructure: 'Business Email & Infrastructure Hosting',
      training: 'Applied Tech & Cybersecurity Training',
    },
    ar: {
      'cybersecurity-forensics': 'الأمن السيبراني ومكافحة الابتزاز واسترجاع الحسابات',
      'student-services-travel': 'الخدمات الطلابية، المنح، القبولات، الفيزا والطيران',
      'software-development': 'تطوير البرمجيات والمواقع والتطبيقات',
      'digital-marketing-creative': 'التسويق الرقمي والإنتاج الإبداعي',
      infrastructure: 'البنية التحتية واستضافة البريد',
      training: 'التدريب المهني والأمن السيبراني',
    },
  };

  return {
    title: shortTitles[locale]?.[id] || serviceDetail.title,
    description: serviceDetail.subtitle || serviceOverview.description,
    keywords: serviceDetail.keywords || undefined,
    alternates: {
      canonical: `${SITE_URL}/${locale}/services/${id}`,
      languages: {
        en: `${SITE_URL}/en/services/${id}`,
        ar: `${SITE_URL}/ar/services/${id}`,
        'x-default': `${SITE_URL}/en/services/${id}`,
      },
    },
    openGraph: {
      type: 'website',
      url: `${SITE_URL}/${locale}/services/${id}`,
      title: `${serviceDetail.title} | Atla Hub Tech`,
      description: serviceDetail.subtitle || serviceOverview.description,
      images: [
        {
          url: `${SITE_URL}/assets/images/AtlaHub_Tech_Logo.png`,
          width: 1200,
          height: 630,
          alt: serviceDetail.title,
        },
      ],
    },
  };
}

export default async function ServiceDetailPage({ params }) {
  const { lang, id } = await params;
  if (!SUPPORTED_LANGS.has(lang)) {
    notFound();
  }
  const pageContent = content[lang] || content.en;
  const portfolio = await getMergedPortfolio(pageContent.portfolio);
  const serviceOverview = pageContent.services?.list?.find((item) => item.id === id);
  const serviceDetail = pageContent.serviceDetails?.[id];
  const ar = lang === 'ar';
  const formUrl = `/${lang}/contact?service=${id}#contact`;
  const isTrainingService = id === 'training';
  const categoryIds = getPortfolioCategoriesForService(id, portfolio);
  const featuredCategories = categoryIds
    .map((categoryId) => {
      const category = portfolio?.list?.find((entry) => entry.id === categoryId);
      const detail = portfolio?.details?.[categoryId];

      if (!category || !detail) {
        return null;
      }

      return {
        ...category,
        detail,
      };
    })
    .filter(Boolean);

  if (!serviceOverview || !serviceDetail) {
    notFound();
  }

  const careers = getCareersContent(lang);

  const serviceJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: serviceDetail.title,
    description: serviceDetail.valueProposition || serviceDetail.subtitle,
    serviceType: serviceOverview.title,
    url: `${SITE_URL}/${lang}/services/${id}`,
    areaServed: ['Palestine', 'Jerusalem', 'Ramallah', 'Middle East', 'Worldwide'],
    provider: {
      '@type': 'Organization',
      name: 'Atla Hub Tech',
      alternateName: 'أتلا هاب تك',
      url: SITE_URL,
      telephone: '+972522977790',
      email: 'info@atlahub.tech',
    },
  };

  const faqJsonLd = serviceDetail.faqs?.length
    ? {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: serviceDetail.faqs.map((faq) => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: faq.answer,
          },
        })),
      }
    : null;

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      <Navbar
        lang={lang}
        navData={pageContent.nav}
        brandData={pageContent.brand}
        hasActiveCareers={careers.hasActiveJobs}
      />
      <section className="pt-20">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceJsonLd) }}
        />
        {faqJsonLd ? (
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
          />
        ) : null}
        <div className="border-b border-white/10 bg-white/[0.02]">
        <div className="container mx-auto px-6 py-20">
          <Link
            href={`/${lang}/services`}
            className="inline-flex items-center gap-2 text-sm font-bold text-brand-blue-light transition-colors hover:text-white"
          >
            <span>{lang === 'ar' ? 'العودة إلى دليل الخدمات' : 'Back to Services Directory'}</span>
          </Link>

          <div className="mt-10 max-w-4xl">
            <p className="text-sm uppercase tracking-[0.3em] text-brand-blue-light">
              {lang === 'ar' ? 'حلول متخصصة' : 'Specialized Service'}
            </p>
            <h1 className="mt-4 font-cairo text-4xl font-bold tracking-tight md:text-6xl">
              {serviceDetail.title}
            </h1>
            <p className="mt-6 max-w-3xl text-lg leading-8 text-slate-200">
              {serviceDetail.subtitle}
            </p>
            <div className="mt-6 max-w-2xl border-s-2 border-cyan-300 ps-4">
              <p className="leading-7 text-slate-100">{offers[id][ar ? 0 : 1]}</p>
              <div className="mt-5 flex flex-wrap gap-3 font-bold">
                <Link href={formUrl} data-service={id} className="rounded-full bg-cyan-300 px-5 py-3 text-slate-950 hover:bg-cyan-200">
                  {id === 'cybersecurity-forensics' ? (ar ? 'اطلب تواصلاً خاصاً' : 'Request a private reply') : (ar ? 'اطلب عرض سعر' : 'Request a quote')}
                </Link>
                <a href={chatLink(id, ar)} data-service={id} target="_blank" rel="noreferrer" className="rounded-full border border-emerald-300 px-5 py-3 text-emerald-200 hover:bg-emerald-950">
                  {ar ? 'اسأل على واتساب' : 'Ask on WhatsApp'}
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-6 py-16 md:py-20">
        <div className="grid gap-10 lg:grid-cols-[1.3fr_0.7fr]">
          <div className="space-y-10">
            <section className="rounded-3xl border border-white/10 bg-white/[0.03] p-8">
              <h2 className="font-cairo text-2xl font-bold">
                {lang === 'ar' ? 'القيمة العملية' : 'Value Proposition'}
              </h2>
              <p className="mt-4 text-base leading-8 text-slate-200">
                {serviceDetail.valueProposition}
              </p>
            </section>

            <section className="rounded-3xl border border-white/10 bg-white/[0.03] p-8">
              <h2 className="font-cairo text-2xl font-bold">
                {lang === 'ar' ? 'النطاق التقني' : 'Technical Scope'}
              </h2>
              <ul className="mt-6 space-y-4">
                {serviceDetail.technicalScope.map((item) => (
                  <li key={item} className="flex items-start gap-3 text-slate-200">
                    <span className="mt-2 h-2 w-2 rounded-full bg-brand-blue-light"></span>
                    <span className="leading-7">{item}</span>
                  </li>
                ))}
              </ul>
            </section>
          </div>

          <div className="space-y-10">
            <section className="rounded-3xl border border-white/10 bg-white/[0.03] p-8">
              <h2 className="font-cairo text-2xl font-bold">
                {lang === 'ar' ? 'آلية التنفيذ' : 'Process'}
              </h2>
              <ol className="mt-6 space-y-5">
                {serviceDetail.process.map((step, index) => (
                  <li key={step} className="rounded-2xl border border-white/10 bg-black/20 p-5">
                    <p className="text-sm font-bold uppercase tracking-[0.2em] text-brand-blue-light">
                      {lang === 'ar' ? `المرحلة ${index + 1}` : `Step ${index + 1}`}
                    </p>
                    <p className="mt-3 leading-7 text-slate-200">{step}</p>
                  </li>
                ))}
              </ol>
            </section>

            <section className="rounded-3xl border border-white/10 bg-white/[0.03] p-8">
              <h2 className="font-cairo text-2xl font-bold">
                {lang === 'ar' ? 'لماذا أتلا هاب تك' : 'Why AtlaHub Tech'}
              </h2>
              <p className="mt-4 leading-8 text-slate-200">{serviceDetail.whyUs}</p>
            </section>

            <section className="rounded-3xl border border-brand-blue/20 bg-brand-blue/10 p-8">
              <p className="text-sm uppercase tracking-[0.25em] text-brand-blue-light">
                {lang === 'ar' ? 'تواصل مباشر وسريع' : 'Direct Consultation & Support'}
              </p>
              <h3 className="mt-3 font-cairo text-2xl font-bold">{serviceOverview.title}</h3>
              <p className="mt-4 leading-7 text-gray-200">{serviceOverview.description}</p>
              <div className="mt-6 flex flex-wrap gap-3">
                <a
                  data-service={id} href={chatLink(id, ar)}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-brand-blue to-brand-blue-light px-5 py-3 font-cairo text-sm font-bold text-white transition hover:opacity-95"
                >
                  <span>
                    {id === 'cybersecurity-forensics'
                      ? lang === 'ar'
                        ? 'واتساب طوارئ سري 24/7'
                        : '24/7 Confidential WhatsApp'
                      : lang === 'ar'
                        ? 'تواصل عبر واتساب الآن'
                        : 'Chat on WhatsApp'}
                  </span>
                  <ArrowUpRight className="h-4 w-4" />
                </a>
                <Link
                  data-service={id} href={formUrl}
                  className="inline-flex items-center gap-2 rounded-lg border border-white/20 bg-white/5 px-5 py-3 font-cairo text-sm font-bold text-white transition hover:bg-white/10"
                >
                  <span>{lang === 'ar' ? 'نموذج التواصل' : 'Contact Form'}</span>
                </Link>
              </div>
            </section>
          </div>
        </div>

        {serviceDetail.faqs?.length ? (
          <section className="mt-16 border-t border-white/10 pt-16 text-start">
            <p className="text-sm uppercase tracking-[0.3em] text-brand-blue-light">
              {lang === 'ar' ? 'الأسئلة الشائعة' : 'Frequently Asked Questions'}
            </p>
            <h2 className="mt-4 font-cairo text-3xl font-bold md:text-4xl">
              {lang === 'ar' ? 'إجابات سريعة حول هذه الخدمة' : 'Common Questions About This Service'}
            </h2>
            <div className="mt-8 grid gap-6 md:grid-cols-2">
              {serviceDetail.faqs.map((faq) => (
                <article
                  key={faq.question}
                  className="rounded-2xl border border-white/10 bg-white/[0.03] p-6"
                >
                  <h3 className="font-cairo text-lg font-bold text-white">{faq.question}</h3>
                  <p className="mt-3 font-tajawal text-sm leading-7 text-slate-300">{faq.answer}</p>
                </article>
              ))}
            </div>
          </section>
        ) : null}

        {featuredCategories.length ? (
          <section className="mt-16 border-t border-white/10 pt-16">
            <div className="mb-10 max-w-3xl">
              <p className={`text-sm uppercase tracking-[0.3em] ${isTrainingService ? 'text-[#fda4af]' : 'text-brand-blue-light'}`}>
                {isTrainingService
                  ? lang === 'ar' ? 'قصة نجاح' : 'Success Story'
                  : lang === 'ar' ? 'أعمال مرتبطة' : 'Relevant Work'}
              </p>
              <h2 className="mt-4 font-cairo text-3xl font-bold md:text-4xl">
                {isTrainingService
                  ? lang === 'ar' ? 'نماذج نجاح من برامج التدريب' : 'Training Success Stories'
                  : lang === 'ar' ? 'مشاريع بارزة في هذا القطاع' : 'Featured Projects in this Sector'}
              </h2>
              <p className="mt-4 max-w-2xl leading-8 text-slate-200">
                {isTrainingService
                  ? lang === 'ar'
                    ? 'نماذج مختارة من برامج تدريبية قادها أحمد زايد وتركز على التمكين المجتمعي، وبناء المهارات، والأثر التربوي القابل للتكرار.'
                    : "Selected training engagements led by Ahmad Zayed, focused on community empowerment, skill transfer, and repeatable educational impact."
                  : lang === 'ar'
                    ? 'نماذج مختارة من الأعمال المرتبطة مباشرة بهذا المسار الخدمي، مع تركيز على التنفيذ الفعلي والأثر التشغيلي.'
                    : 'Selected work directly tied to this service lane, focused on practical delivery and operational impact.'}
              </p>
            </div>

            <div className="grid gap-6 xl:grid-cols-2">
              {featuredCategories.map((category) => (
                <article
                  key={category.id}
                  className={`overflow-hidden rounded-[2rem] border shadow-[0_24px_80px_rgba(2,6,23,0.24)] ${
                    isTrainingService
                      ? 'border-white/12 bg-[linear-gradient(180deg,rgba(15,23,42,0.9),rgba(8,17,29,0.96))]'
                      : 'border-white/10 bg-white/[0.03]'
                  }`}
                >
                  <div className={`border-b px-7 py-6 ${isTrainingService ? 'border-white/12 bg-[radial-gradient(circle_at_top_left,rgba(239,68,68,0.12),transparent_34%),radial-gradient(circle_at_top_right,rgba(34,211,238,0.14),transparent_30%)]' : 'border-white/10'}`}>
                    <div className="flex items-start justify-between gap-5">
                      <div>
                        <p className="text-xs uppercase tracking-[0.3em] text-slate-400">
                          {category.title}
                        </p>
                        <h3 className="mt-3 font-cairo text-2xl font-bold text-white">
                          {category.detail.title}
                        </h3>
                      </div>
                      <span className={`rounded-full border px-4 py-2 text-sm ${isTrainingService ? 'border-white/15 bg-white/10 text-white' : 'border-white/10 bg-black/20 text-slate-200'}`}>
                        {category.projectCount} {portfolio.projectsLabel}
                      </span>
                    </div>
                    <p className="mt-4 max-w-2xl leading-8 text-slate-200">
                      {category.detail.subtitle}
                    </p>
                  </div>

                  <div className="space-y-5 px-7 py-6">
                    {category.detail.projects.map((project) => (
                      <div
                        key={project.name}
                        className={`rounded-[1.5rem] border p-5 ${
                          isTrainingService
                            ? 'border-white/12 bg-[linear-gradient(135deg,rgba(255,255,255,0.08),rgba(255,255,255,0.03))]'
                            : 'border-white/10 bg-black/20'
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <h4 className="font-cairo text-xl font-semibold text-white">{project.name}</h4>
                          {isTrainingService ? (
                            <span className="rounded-full bg-gradient-to-r from-[#ef4444] via-[#ec4899] via-[#f97316] to-[#22d3ee] px-3 py-1 font-tajawal text-xs font-semibold uppercase tracking-[0.24em] text-slate-950">
                              {lang === 'ar' ? 'أثر تدريبي' : 'Training Impact'}
                            </span>
                          ) : null}
                        </div>
                        <p className="mt-3 leading-7 text-slate-200">{project.result}</p>

                        {project.links?.length ? (
                          <div className="mt-4 flex flex-wrap gap-3">
                            {project.links
                              .filter((linkItem) => linkItem.type === 'website')
                              .map((linkItem) => (
                                <a
                                  key={linkItem.url}
                                  href={linkItem.url}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-4 py-2 text-xs font-semibold uppercase tracking-[0.24em] text-slate-200 transition-all duration-300 hover:border-brand-blue/50 hover:bg-white/[0.07] hover:text-white"
                                >
                                  <span>{linkItem.label}</span>
                                  <ArrowUpRight className="h-3.5 w-3.5" />
                                </a>
                              ))}
                          </div>
                        ) : null}
                      </div>
                    ))}

                    <Link
                      href={`/${lang}/portfolio/${category.id}`}
                      className="inline-flex items-center gap-3 rounded-full border border-white/14 px-5 py-3 text-sm font-medium text-slate-200 transition-all duration-300 hover:border-white/25 hover:bg-white/[0.04] hover:text-white"
                    >
                      <span>{lang === 'ar' ? 'عرض القسم' : 'View Category'}</span>
                      <ArrowUpRight className="h-4 w-4" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </section>
        ) : null}
      </div>
      </section>
      <Footer
        lang={lang}
        navData={pageContent.nav}
        brandData={pageContent.brand}
        footerData={pageContent.footer}
      />
    </div>
  );
}
