import Link from 'next/link';
import { ArrowUpRight, ShieldAlert, Plane, Code, TrendingUp, Server, GraduationCap, MessageSquare } from 'lucide-react';
import content from '@/data/content.json';
import Navbar from '@/components/Layout/Navbar';
import Footer from '@/components/Layout/Footer';
import { getCareersContent } from '@/lib/careers';
import { SITE_URL } from '@/lib/ai-knowledge';

export const revalidate = 3600;

export async function generateStaticParams() {
  return [{ lang: 'en' }, { lang: 'ar' }];
}

const iconMap = {
  code: Code,
  'trending-up': TrendingUp,
  'shield-alert': ShieldAlert,
  server: Server,
  training: GraduationCap,
  'message-square': MessageSquare,
  plane: Plane,
};

export async function generateMetadata({ params }) {
  const { lang } = await params;
  const isAr = lang === 'ar';

  return {
    title: isAr
      ? 'جميع الخدمات | أمن سيبراني، ابتزاز إلكتروني، خدمات طلابية، منح، فيزا، وبرمجيات'
      : 'All Services | Cybersecurity, Anti-Blackmail, Student Admissions, Visa, Flights & Software',
    description: isAr
      ? 'دليل خدمات أتلا هاب تك: مكافحة الابتزاز الإلكتروني واسترجاع واتساب وفيسبوك 24/7، الخدمات الطلابية والمنح والقبولات الجامعية والفيزا وحجز الطيران، تطوير البرمجيات، منصة Omnichannel، التسويق، والتدريب.'
      : 'Explore all Atla Hub Tech services: 24/7 cyber blackmail & hacked WhatsApp/Facebook recovery, student admissions abroad, scholarships, visa & flight booking, software development, Meta Omnichannel, marketing, and training.',
    alternates: {
      canonical: `${SITE_URL}/${lang}/services`,
      languages: {
        en: `${SITE_URL}/en/services`,
        ar: `${SITE_URL}/ar/services`,
        'x-default': `${SITE_URL}/en/services`,
      },
    },
    openGraph: {
      type: 'website',
      url: `${SITE_URL}/${lang}/services`,
      title: isAr ? 'دليل خدمات أتلا هاب تك (Atla Hub Tech)' : 'Atla Hub Tech — Complete Services Directory',
      description: isAr
        ? 'أمن سيبراني ومكافحة ابتزاز، خدمات طلابية ومنح وفيزا وحجز طيران، برمجيات، ومنصة تواصل موحدة.'
        : '24/7 cybersecurity & account recovery, student admissions, scholarships, visa & flights, software engineering, and Meta Omnichannel.',
      images: [
        {
          url: `${SITE_URL}/assets/images/AtlaHub_Tech_Logo.png`,
          width: 1200,
          height: 630,
          alt: 'Atla Hub Tech Services',
        },
      ],
    },
  };
}

export default async function ServicesHubPage({ params }) {
  const { lang } = await params;
  const locale = lang === 'ar' ? 'ar' : 'en';
  const isAr = locale === 'ar';
  const pageContent = content[locale] || content.en;
  const careers = getCareersContent(locale);
  const services = pageContent.services?.list || [];

  const servicesSchema = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: isAr ? 'خدمات شركة أتلا هاب تك' : 'Atla Hub Tech Services',
    url: `${SITE_URL}/${locale}/services`,
    itemListElement: services.map((service, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      item: {
        '@type': 'Service',
        name: service.title,
        description: service.description,
        url: `${SITE_URL}/${locale}/services/${service.id}`,
        provider: {
          '@type': 'Organization',
          name: 'Atla Hub Tech',
          url: SITE_URL,
        },
      },
    })),
  };

  return (
    <div className="min-h-screen bg-[#08111d] text-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(servicesSchema) }}
      />
      <Navbar
        lang={locale}
        navData={pageContent.nav}
        brandData={pageContent.brand}
        hasActiveCareers={careers.hasActiveJobs}
      />

      <section className="relative overflow-hidden border-b border-white/10 pb-20 pt-32 md:pt-36">
        <div className="pointer-events-none absolute inset-0 bg-tech-pattern" />
        <div className="container relative z-10 mx-auto px-6">
          <div className="max-w-4xl text-start">
            <p className="font-tajawal text-xs font-bold uppercase tracking-[0.3em] text-brand-blue-light">
              {isAr ? 'دليل خدمات أتلا هاب تك الشامل' : 'Atla Hub Tech — Complete Services Directory'}
            </p>
            <h1 className="mt-4 font-cairo text-4xl font-bold leading-tight md:text-6xl">
              {isAr
                ? 'حلول تقنية، طوارئ أمن سيبراني، وخدمات طلابية وسفر متكاملة'
                : 'Technology, 24/7 Cyber Emergency & International Student & Travel Services'}
            </h1>
            <p className="mt-6 max-w-3xl font-tajawal text-lg leading-8 text-slate-300">
              {pageContent.services?.subheadline}
            </p>
          </div>

          {/* Highlighted Urgent & Popular Tracks */}
          <div className="mt-12 grid gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-rose-500/30 bg-rose-950/25 p-7 text-start">
              <div className="flex items-center gap-3 text-rose-300">
                <ShieldAlert className="h-6 w-6 shrink-0" />
                <span className="font-tajawal text-xs font-bold uppercase tracking-wider">
                  {isAr ? 'طوارئ 24/7 — سرية تامة' : '24/7 Confidential Emergency'}
                </span>
              </div>
              <h2 className="mt-3 font-cairo text-2xl font-bold text-white">
                {isAr
                  ? 'مكافحة الابتزاز الإلكتروني واسترجاع واتساب وفيسبوك'
                  : 'Anti-Blackmail, Non-Consensual Photo Removal & Hacked Account Recovery'}
              </h2>
              <p className="mt-3 font-tajawal text-sm leading-7 text-slate-200">
                {isAr
                  ? 'تدخل تقني فوري لحل قضايا الابتزاز الإلكتروني (أو ما يُعرف بالاستفزاز والتهديد الإلكتروني)، إزالة الصور المنشورة بدون موافقة، واسترجاع حسابات واتساب وفيسبوك وإنستغرام المسروقة في فلسطين والعالم العربي.'
                  : 'Rapid technical response for cyber blackmail (sextortion), non-consensual photo takedowns, and stolen WhatsApp, Facebook, Instagram, and email recovery across Palestine and the Arab world.'}
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <Link
                  href={`/${locale}/services/cybersecurity-forensics`}
                  className="inline-flex items-center gap-2 rounded-lg bg-rose-600 px-5 py-2.5 font-cairo text-sm font-bold text-white transition hover:bg-rose-500"
                >
                  <span>{isAr ? 'تفاصيل الطوارئ السيبرانية' : 'Cyber Emergency Details'}</span>
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
                <a
                  href="https://wa.me/972522977790"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg border border-white/20 bg-white/5 px-5 py-2.5 font-cairo text-sm font-bold text-white transition hover:bg-white/10"
                >
                  <span>{isAr ? 'واتساب طوارئ فوري' : '24/7 WhatsApp Hotline'}</span>
                </a>
              </div>
            </div>

            <div className="rounded-2xl border border-brand-blue-light/30 bg-brand-blue/10 p-7 text-start">
              <div className="flex items-center gap-3 text-brand-blue-light">
                <Plane className="h-6 w-6 shrink-0" />
                <span className="font-tajawal text-xs font-bold uppercase tracking-wider">
                  {isAr ? 'الخدمات الطلابية والسفر الدولي' : 'Student Admissions, Visas & Travel'}
                </span>
              </div>
              <h2 className="mt-3 font-cairo text-2xl font-bold text-white">
                {isAr
                  ? 'قبولات جامعية بالخارج، منح دراسية، فيزا وحجز طيران'
                  : 'University Admissions Abroad, Scholarships, Visas & Flight Booking'}
              </h2>
              <p className="mt-3 font-tajawal text-sm leading-7 text-slate-200">
                {isAr
                  ? 'نرافق الطلبة والمسافرين خطوة بخطوة: اختيار الجامعة، التقديم على المنح الدراسية، تأمين القبول الجامعي خارج البلاد، تجهيز ملف الفيزا والتأشيرات، وحجز تذاكر الطيران والفنادق.'
                  : 'Complete guidance for students and travelers: accredited university admissions abroad, international scholarships, study and tourist visa preparation, and flight & hotel booking.'}
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <Link
                  href={`/${locale}/services/student-services-travel`}
                  className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-brand-blue to-brand-blue-light px-5 py-2.5 font-cairo text-sm font-bold text-white transition hover:opacity-95"
                >
                  <span>{isAr ? 'تفاصيل الخدمات الطلابية والسفر' : 'Student & Travel Details'}</span>
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="container mx-auto px-6">
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {services.map((service) => {
              const Icon = iconMap[service.icon] || Code;
              return (
                <article
                  key={service.id}
                  className="flex flex-col justify-between rounded-2xl border border-white/10 bg-white/[0.03] p-8 text-start transition hover:border-brand-blue-light/40 hover:bg-white/[0.05]"
                >
                  <div>
                    <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-brand-blue/20 text-brand-blue-light">
                      <Icon className="h-7 w-7" />
                    </div>
                    <h2 className="mt-6 font-cairo text-2xl font-bold text-white">
                      <Link href={`/${locale}/services/${service.id}`} className="hover:text-brand-blue-light transition-colors">
                        {service.title}
                      </Link>
                    </h2>
                    <p className="mt-3 font-tajawal text-sm leading-7 text-slate-300">
                      {service.description}
                    </p>
                    {service.highlight ? (
                      <div className="mt-5 rounded-xl border border-white/10 bg-black/25 px-4 py-3 font-tajawal text-xs font-semibold text-brand-blue-light">
                        {service.highlight}
                      </div>
                    ) : null}
                  </div>

                  <Link
                    href={`/${locale}/services/${service.id}`}
                    className="mt-6 inline-flex items-center gap-2 font-cairo text-sm font-bold text-white hover:text-brand-blue-light transition-colors"
                  >
                    <span>{isAr ? 'استعراض تفاصيل الخدمة' : 'View Full Service Details'}</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>
                </article>
              );
            })}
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
