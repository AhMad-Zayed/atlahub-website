import Link from 'next/link';
import { ArrowUpRight, ShieldCheck, Globe2, Award, MapPin } from 'lucide-react';
import content from '@/data/content.json';
import Navbar from '@/components/Layout/Navbar';
import Footer from '@/components/Layout/Footer';
import { getCareersContent } from '@/lib/careers';
import { SITE_URL } from '@/lib/ai-knowledge';

export const revalidate = 3600;

export async function generateStaticParams() {
  return [{ lang: 'en' }, { lang: 'ar' }];
}

export async function generateMetadata({ params }) {
  const { lang } = await params;
  const isAr = lang === 'ar';

  return {
    title: isAr ? 'عن أتلا هاب تك والمؤسس أحمد زايد' : 'About Atla Hub Tech & Founder Ahmad Zayed',
    description: isAr
      ? 'تعرّف على شركة أتلا هاب تك (Atla Hub Tech) التي أسسها أحمد زايد في القدس ورام الله: مزود تقنيات معتمد من ميتا، طوارئ أمن سيبراني ومكافحة ابتزاز 24/7، خدمات طلابية ومنح وفيزا وسفر، وتطوير برمجيات.'
      : 'Learn about Atla Hub Tech, founded by Ahmad Zayed in Jerusalem & Ramallah: Verified Meta Tech Provider, 24/7 cybersecurity & anti-blackmail emergency response, software engineering, and international student & travel services.',
    alternates: {
      canonical: `${SITE_URL}/${lang}/about`,
      languages: {
        en: `${SITE_URL}/en/about`,
        ar: `${SITE_URL}/ar/about`,
        'x-default': `${SITE_URL}/en/about`,
      },
    },
    openGraph: {
      type: 'website',
      url: `${SITE_URL}/${lang}/about`,
      title: isAr ? 'عن أتلا هاب تك | Atla Hub Tech' : 'About Atla Hub Tech',
      description: isAr
        ? 'شركة تقنية واستشارية رائدة من القدس ورام الله بقيادة أحمد زايد.'
        : 'Leading Jerusalem & Ramallah technology, cybersecurity, and student/travel advisory firm founded by Ahmad Zayed.',
      images: [
        {
          url: `${SITE_URL}/assets/images/AtlaHub_Tech_Logo.png`,
          width: 1200,
          height: 630,
          alt: 'Atla Hub Tech',
        },
      ],
    },
  };
}

export default async function AboutPage({ params }) {
  const { lang } = await params;
  const locale = lang === 'ar' ? 'ar' : 'en';
  const isAr = locale === 'ar';
  const pageContent = content[locale] || content.en;
  const careers = getCareersContent(locale);

  const aboutSchema = {
    '@context': 'https://schema.org',
    '@type': 'AboutPage',
    name: isAr ? 'عن أتلا هاب تك' : 'About Atla Hub Tech',
    url: `${SITE_URL}/${locale}/about`,
    mainEntity: {
      '@type': 'Organization',
      name: 'Atla Hub Tech',
      alternateName: 'أتلا هاب تك',
      url: SITE_URL,
      sameAs: [
        'https://www.linkedin.com/company/atlahub-tech',
        'https://www.facebook.com/AtlaHub',
        'https://github.com/AhMad-Zayed',
      ],
      founder: {
        '@type': 'Person',
        name: 'Ahmad Zayed',
        alternateName: 'أحمد زايد',
        jobTitle: 'Founder & Lead Specialist',
        email: 'azayed@atlahub.tech',
      },
    },
  };

  return (
    <div className="min-h-screen bg-[#08111d] text-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(aboutSchema) }}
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
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="text-start lg:col-span-7">
              <p className="font-tajawal text-xs font-bold uppercase tracking-[0.3em] text-brand-blue-light">
                {isAr ? 'من نحن — أتلا هاب تك' : 'About Atla Hub Tech'}
              </p>
              <h1 className="mt-4 font-cairo text-4xl font-bold leading-tight md:text-6xl">
                {isAr
                  ? 'شركة تقنية واستشارية متكاملة انطلقت من القدس نحو العالم'
                  : 'Precision Technology, Cyber Protection & Global Opportunity from Jerusalem'}
              </h1>
              <p className="mt-6 font-tajawal text-lg leading-8 text-slate-300">
                {isAr
                  ? 'تأسست شركة أتلا هاب تك (Atla Hub Tech) على يد أحمد زايد (Ahmad Zayed) في القدس مع مكتب عمليات في رام الله، فلسطين. نجمع بين الهندسة البرمجية المتقدمة، والاستجابة الطارئة للأمن السيبراني ومكافحة الابتزاز واسترجاع الحسابات على مدار الساعة، ومنصة أتلاهاب الشاملة المعتمدة رسمياً من ميتا، بالإضافة إلى قسم متكامل للخدمات الطلابية والمنح الدراسية والقبولات الجامعية خارج البلاد والفيزا وحجز الطيران.'
                  : 'Founded and led by Ahmad Zayed in Jerusalem with operations in Ramallah, Palestine, Atla Hub Tech unites elite software engineering, 24/7 confidential cybersecurity and anti-blackmail response, our officially Verified Meta Tech Provider Omnichannel platform, digital marketing, applied training, and international student admissions, scholarships, visa, and travel advisory.'}
              </p>
              <div className="mt-8 flex flex-wrap gap-4">
                <Link
                  href={`/${locale}/services`}
                  className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-brand-blue to-brand-blue-light px-6 py-3 font-cairo text-sm font-bold text-white transition hover:opacity-95"
                >
                  <span>{isAr ? 'استعراض جميع الخدمات' : 'Explore All Services'}</span>
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
                <Link
                  href={`/${locale}/contact`}
                  className="inline-flex items-center gap-2 rounded-lg border border-white/20 bg-white/5 px-6 py-3 font-cairo text-sm font-bold text-white transition hover:bg-white/10"
                >
                  <span>{isAr ? 'تواصل معنا' : 'Contact Our Team'}</span>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-3xl border border-white/15 bg-white/[0.03] p-6">
                <img
                  src="/assets/images/founder.jpg"
                  alt="Ahmad Zayed — Founder of Atla Hub Tech"
                  className="aspect-square w-full rounded-2xl object-cover"
                />
                <div className="mt-5 text-start">
                  <h2 className="font-cairo text-2xl font-bold text-white">
                    {isAr ? 'أحمد زايد (Ahmad Zayed)' : 'Ahmad Zayed'}
                  </h2>
                  <p className="mt-1 font-tajawal text-sm font-semibold text-brand-blue-light">
                    {isAr ? 'المؤسس والقائد التقني — أتلا هاب تك' : 'Founder & Lead Specialist — Atla Hub Tech'}
                  </p>
                  <p className="mt-3 font-tajawal text-sm leading-7 text-slate-300">
                    {isAr
                      ? 'خبير في تطوير الأنظمة، الأمن السيبراني والتحقيق الرقمي، والتدريب التقني التطبيقي، يقود فريق أتلا هاب تك لخدمة الشركات والمؤسسات والأفراد والطلبة في فلسطين والعالم العربي.'
                      : 'Specialist in software architecture, cybersecurity & digital forensics, and applied technical training, leading Atla Hub Tech in serving businesses, institutions, individuals, and students across Palestine and the Arab world.'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="container mx-auto px-6">
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 text-start">
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
              <Award className="h-7 w-7 text-brand-blue-light" />
              <h2 className="mt-4 font-cairo text-xl font-bold">
                {isAr ? 'مزود تقنيات معتمد من ميتا' : 'Verified Meta Tech Provider'}
              </h2>
              <p className="mt-2 font-tajawal text-sm leading-7 text-slate-300">
                {isAr
                  ? 'شريك تقني معتمد لربط WhatsApp Business API وماسنجر وإنستغرام عبر منصة أتلاهاب الشاملة.'
                  : 'Officially verified for WhatsApp Business API, Instagram, and Facebook Messenger integrations via AtlaHub Omnichannel.'}
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
              <ShieldCheck className="h-7 w-7 text-brand-blue-light" />
              <h2 className="mt-4 font-cairo text-xl font-bold">
                {isAr ? 'حماية واستجابة 24/7' : '24/7 Cyber Crisis Response'}
              </h2>
              <p className="mt-2 font-tajawal text-sm leading-7 text-slate-300">
                {isAr
                  ? 'سرية تامة وتدخل سريع في قضايا الابتزاز الإلكتروني وسرقة واتساب وفيسبوك وحذف الصور غير الموافق عليها.'
                  : 'Strictly confidential intervention for cyber blackmail, stolen WhatsApp/Facebook recovery, and non-consensual photo takedowns.'}
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
              <Globe2 className="h-7 w-7 text-brand-blue-light" />
              <h2 className="mt-4 font-cairo text-xl font-bold">
                {isAr ? 'خدمات طلابية وسفر عالمية' : 'Global Student & Travel Hub'}
              </h2>
              <p className="mt-2 font-tajawal text-sm leading-7 text-slate-300">
                {isAr
                  ? 'قبولات جامعية خارج البلاد، منح دراسية، تجهيز ملفات الفيزا، وحجز تذاكر الطيران والفنادق.'
                  : 'University admissions abroad, international scholarships, visa preparation, and flight bookings.'}
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
              <MapPin className="h-7 w-7 text-brand-blue-light" />
              <h2 className="mt-4 font-cairo text-xl font-bold">
                {isAr ? 'القدس ورام الله — فلسطين' : 'Jerusalem & Ramallah, Palestine'}
              </h2>
              <p className="mt-2 font-tajawal text-sm leading-7 text-slate-300">
                {isAr
                  ? 'حضور محلي راسخ مع تقديم خدمات عن بُعد وميدانية لجميع مناطق فلسطين والوطن العربي والعالم.'
                  : 'Rooted in Jerusalem and Ramallah while delivering remote and on-ground services across Palestine, MENA, and worldwide.'}
              </p>
            </div>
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
