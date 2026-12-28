import Link from 'next/link';
import { ShieldAlert, Mail, Phone, MapPin, Plane } from 'lucide-react';
import content from '@/data/content.json';
import Navbar from '@/components/Layout/Navbar';
import Footer from '@/components/Layout/Footer';
import Contact from '@/components/Sections/Contact';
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
    title: isAr ? 'تواصل مع أتلا هاب تك (AtlaHub) 24/7' : 'Contact AtlaHub (24/7 Hotline)',
    description: isAr
      ? 'تواصل مع أتلا هاب تك (AtlaHub Tech / AtlaHub) على مدار الساعة لطوارئ الابتزاز الإلكتروني واسترجاع واتساب وفيسبوك، وللخدمات الطلابية والمنح والفيزا وحجز الطيران والمشاريع التقنية.'
      : 'Contact AtlaHub Tech (AtlaHub / AtlaHubTech) 24/7 for confidential individual cyber blackmail & hacked WhatsApp/Facebook recovery, student admissions, visas & flights, and software projects.',
    alternates: {
      canonical: `${SITE_URL}/${lang}/contact`,
      languages: {
        en: `${SITE_URL}/en/contact`,
        ar: `${SITE_URL}/ar/contact`,
        'x-default': `${SITE_URL}/en/contact`,
      },
    },
    openGraph: {
      type: 'website',
      url: `${SITE_URL}/${lang}/contact`,
      title: isAr ? 'تواصل مع أتلا هاب تك | 24/7' : 'Contact Atla Hub Tech | 24/7',
      description: isAr
        ? 'واتساب مباشر 24/7 وبسرية تامة لحالات الطوارئ السيبرانية وكافة خدمات الشركة.'
        : 'Direct 24/7 confidential WhatsApp and email contact for cybersecurity emergencies and all company services.',
      images: [
        {
          url: `${SITE_URL}/assets/images/AtlaHub_Tech_Logo.png`,
          width: 1200,
          height: 630,
          alt: 'Contact Atla Hub Tech',
        },
      ],
    },
  };
}

export default async function ContactPage({ params }) {
  const { lang } = await params;
  const locale = lang === 'ar' ? 'ar' : 'en';
  const isAr = locale === 'ar';
  const pageContent = content[locale] || content.en;
  const careers = getCareersContent(locale);

  const contactSchema = {
    '@context': 'https://schema.org',
    '@type': 'ContactPage',
    name: isAr ? 'تواصل مع أتلا هاب تك' : 'Contact Atla Hub Tech',
    url: `${SITE_URL}/${locale}/contact`,
    mainEntity: {
      '@type': 'Organization',
      name: 'Atla Hub Tech',
      telephone: '+972522977790',
      email: 'info@atlahub.tech',
      sameAs: [
        'https://www.linkedin.com/company/atlahub-tech',
        'https://github.com/AhMad-Zayed',
      ],
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Jerusalem / Ramallah',
        addressCountry: 'PS',
      },
    },
  };

  return (
    <div className="min-h-screen bg-[#08111d] text-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(contactSchema) }}
      />
      <Navbar
        lang={locale}
        navData={pageContent.nav}
        brandData={pageContent.brand}
        hasActiveCareers={careers.hasActiveJobs}
      />

      <section className="relative overflow-hidden border-b border-white/10 pb-16 pt-32 md:pt-36">
        <div className="pointer-events-none absolute inset-0 bg-tech-pattern" />
        <div className="container relative z-10 mx-auto px-6">
          <div className="max-w-3xl text-start">
            <p className="font-tajawal text-xs font-bold uppercase tracking-[0.3em] text-brand-blue-light">
              {isAr ? 'قنوات التواصل الرسمية' : 'Official Contact Channels'}
            </p>
            <h1 className="mt-4 font-cairo text-4xl font-bold leading-tight md:text-6xl">
              {isAr ? 'تواصل مع فريق أتلا هاب تك مباشرة' : 'Contact Atla Hub Tech Directly'}
            </h1>
            <div className="mt-5 flex flex-wrap gap-3">
              <a href="#contact" className="rounded-full bg-cyan-300 px-5 py-3 font-bold text-slate-950">{isAr ? 'أرسل طلبك' : 'Send an inquiry'}</a>
              <a href="tel:+972522977790" className="rounded-full border border-white/40 px-5 py-3 font-bold text-white">
                {isAr ? 'اتصل بنا' : 'Call us'} <bdi dir="ltr">+972 52-297-7790</bdi>
              </a>
            </div>
            <p className="mt-5 font-tajawal text-lg leading-8 text-slate-300">
              {isAr
                ? 'سواء كنت بحاجة لتدخل عاجل وسري في قضية ابتزاز إلكتروني أو سرقة واتساب/فيسبوك، أو ترغب بالتقديم لمنحة دراسية وقبول جامعي وفيزا وحجز طيران، أو تبحث عن شريك لتطوير مشروعك التقني — نحن هنا على مدار الساعة.'
                : 'Whether you need immediate confidential help with cyber blackmail or a stolen WhatsApp/Facebook account, guidance for scholarships, university admissions, visas & flights, or an enterprise software partner — our team is ready 24/7.'}
            </p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-4 text-start">
            <a
              data-service="cybersecurity-forensics" href="https://wa.me/972522977790"
              target="_blank"
              rel="noreferrer"
              className="rounded-2xl border border-rose-500/35 bg-rose-950/25 p-6 transition hover:border-rose-400"
            >
              <ShieldAlert className="h-6 w-6 text-rose-400" />
              <h2 className="mt-4 font-cairo text-lg font-bold text-white">
                {isAr ? 'طوارئ واتساب 24/7' : '24/7 WhatsApp Hotline'}
              </h2>
              <p className="mt-2 font-mono text-sm text-rose-200" dir="ltr">+972 52-297-7790</p>
              <p className="mt-2 font-tajawal text-xs leading-6 text-slate-300">
                {isAr ? 'للطوارئ السيبرانية (ابتزاز / سرقة حسابات) بسرية تامة.' : 'Confidential cyber blackmail & account recovery line.'}
              </p>
            </a>

            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
              <Mail className="h-6 w-6 text-brand-blue-light" />
              <h2 className="mt-4 font-cairo text-lg font-bold text-white">
                {isAr ? 'البريد الإلكتروني' : 'Email Addresses'}
              </h2>
              <p className="mt-2 font-mono text-sm text-slate-200"><a href="mailto:info@atlahub.tech">info@atlahub.tech</a></p>
              <p className="mt-1 font-mono text-xs text-slate-400"><a href="mailto:azayed@atlahub.tech">azayed@atlahub.tech</a></p>
              <p className="mt-1 font-mono text-xs text-slate-400"><a href="mailto:career@atlahub.tech">career@atlahub.tech</a></p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
              <Plane className="h-6 w-6 text-brand-blue-light" />
              <h2 className="mt-4 font-cairo text-lg font-bold text-white">
                {isAr ? 'الخدمات الطلابية والسفر' : 'Student & Travel Desk'}
              </h2>
              <p className="mt-2 font-tajawal text-xs leading-6 text-slate-300">
                {isAr
                  ? 'قبولات جامعية بالخارج، منح دراسية، فيزا وتأشيرات، وحجز تذاكر طيران.'
                  : 'University admissions abroad, scholarships, visa files, and flight bookings.'}
              </p>
              <Link href={`/${locale}/services/student-services-travel`} className="mt-3 inline-block text-xs font-bold text-brand-blue-light hover:underline">
                {isAr ? 'عرض التفاصيل' : 'View Details'}
              </Link>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
              <MapPin className="h-6 w-6 text-brand-blue-light" />
              <h2 className="mt-4 font-cairo text-lg font-bold text-white">
                {isAr ? 'الموقع ونطاق الخدمة' : 'Locations & Coverage'}
              </h2>
              <p className="mt-2 font-tajawal text-sm text-slate-200">
                {isAr ? 'القدس ورام الله، فلسطين' : 'Jerusalem & Ramallah, Palestine'}
              </p>
              <p className="mt-2 font-tajawal text-xs leading-6 text-slate-300">
                {isAr ? 'نخدم كافة مناطق فلسطين والوطن العربي والعملاء الدوليين.' : 'Serving all of Palestine, the Arab world, and international clients.'}
              </p>
            </div>
          </div>
        </div>
      </section>

      <Contact data={pageContent.contact} />

      <Footer
        lang={locale}
        navData={pageContent.nav}
        brandData={pageContent.brand}
        footerData={pageContent.footer}
      />
    </div>
  );
}
