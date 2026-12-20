import { notFound } from 'next/navigation';
import content from '@/data/content.json';
import Navbar from '@/components/Layout/Navbar';
import Footer from '@/components/Layout/Footer';
import Hero from '@/components/Sections/HeroSlider';
import Services from '@/components/Sections/Services';
import Process from '@/components/Sections/Process';
import Portfolio from '@/components/Sections/Portfolio';
import Founder from '@/components/Sections/Founder';
import Clients from '@/components/Sections/Clients';
import Academy from '@/components/Sections/Academy';
import WhyUs from '@/components/Sections/WhyUs';
import Careers, { CareersAnnouncementBar } from '@/components/Sections/Careers';
import Contact from '@/components/Sections/Contact';
import { getMergedPortfolio } from '@/lib/portfolio-content';
import { getCareersContent } from '@/lib/careers';
import { SITE_URL, SUPPORTED_LANGS } from '@/lib/ai-knowledge';

const siteUrl = SITE_URL;
export const revalidate = 3600;

export async function generateStaticParams() {
  return [{ lang: 'en' }, { lang: 'ar' }];
}

export async function generateMetadata({ params }) {
  const { lang } = await params;
  const isAr = lang === 'ar';

  const ogImages = [
    {
      url: `${siteUrl}/assets/images/AtlaHub_Tech_Logo.png`,
      width: 1200,
      height: 630,
      alt: 'Atla Hub Tech Logo',
    },
  ];

  if (isAr) {
    return {
      title: 'أتلا هاب تك | أمن سيبراني ومكافحة ابتزاز، برمجيات، خدمات طلابية ومنح وفيزا — القدس',
      description:
        'أتلا هاب تك (Atla Hub Tech) بقيادة أحمد زايد: استجابة طارئة 24/7 لمكافحة الابتزاز الإلكتروني وحذف الصور غير الموافق عليها واسترجاع واتساب وفيسبوك، خدمات طلابية ومنح وقبولات جامعية وفيزا وحجز طيران، تطوير برمجيات، ومنصة Omnichannel.',
      alternates: {
        canonical: `${siteUrl}/ar`,
        languages: { en: `${siteUrl}/en`, ar: `${siteUrl}/ar`, 'x-default': `${siteUrl}/en` },
      },
      openGraph: {
        type: 'website',
        siteName: 'Atla Hub Tech',
        locale: 'ar_PS',
        alternateLocale: 'en_US',
        url: `${siteUrl}/ar`,
        title: 'أتلا هاب تك | أمن سيبراني ومكافحة ابتزاز، خدمات طلابية وفيزا، وبرمجيات',
        description:
          'حلول تقنية متكاملة وطوارئ أمن سيبراني 24/7 ومكافحة ابتزاز واسترجاع حسابات، بالإضافة إلى الخدمات الطلابية والمنح والقبولات الجامعية والفيزا وحجز الطيران. بقيادة أحمد زايد.',
        images: ogImages,
      },
    };
  }

  return {
    title: 'Atla Hub Tech | Software, 24/7 Cybersecurity & Anti-Blackmail, Student Admissions & Travel — Jerusalem',
    description:
      'Atla Hub Tech led by Ahmad Zayed: 24/7 cyber blackmail response, non-consensual photo takedowns & hacked WhatsApp/Facebook recovery, international student admissions, scholarships, visa & flight booking, software engineering, and Meta Omnichannel.',
    alternates: {
      canonical: `${siteUrl}/en`,
      languages: { en: `${siteUrl}/en`, ar: `${siteUrl}/ar`, 'x-default': `${siteUrl}/en` },
    },
    openGraph: {
      type: 'website',
      siteName: 'Atla Hub Tech',
      locale: 'en_US',
      alternateLocale: 'ar_PS',
      url: `${siteUrl}/en`,
      title: 'Atla Hub Tech | Software, 24/7 Cybersecurity & Anti-Blackmail, Student & Travel Services',
      description:
        'Elite tech from Jerusalem & Ramallah: 24/7 anti-blackmail & account recovery, international student admissions, scholarships, visa & flight bookings, software development, and Meta Omnichannel. Led by Ahmad Zayed.',
      images: ogImages,
    },
  };
}

export default async function Home({ params }) {
  const { lang } = await params;
  if (!SUPPORTED_LANGS.has(lang)) {
    notFound();
  }
  const pageContent = content[lang] || content.en;
  const portfolio = await getMergedPortfolio(pageContent.portfolio);
  const careers = getCareersContent(lang);
  const { hasActiveJobs } = careers;

  return (
    <>
      <Navbar
        lang={lang}
        navData={pageContent.nav}
        brandData={pageContent.brand}
        hasActiveCareers={hasActiveJobs}
      />
      <Hero data={pageContent.hero} />
      <section
        aria-label={lang === 'ar' ? 'خط ساخن سري 24/7 لحل مشاكل الابتزاز الإلكتروني للأفراد' : '24/7 Confidential Anti-Blackmail Hotline for Individuals'}
        className="border-y border-rose-500/30 bg-gradient-to-r from-rose-950 via-[#150d1c] to-slate-950 text-white"
      >
        <div className="container mx-auto flex flex-col items-start justify-between gap-4 px-6 py-5 md:flex-row md:items-center">
          <div className="text-start">
            <p className="font-cairo text-sm font-bold text-rose-300 md:text-base">
              {lang === 'ar'
                ? 'خط ساخن سري 24/7 للأفراد — حل مشاكل الابتزاز الإلكتروني (الاستفزاز والتهديد) واسترجاع واتساب وفيسبوك'
                : '24/7 Confidential Hotline for Individuals — Solving Electronic Blackmail, Photo Threats & Hacked WhatsApp/Facebook'}
            </p>
            <p className="mt-1 font-tajawal text-xs text-slate-300 md:text-sm">
              {lang === 'ar'
                ? 'نخدم الأفراد مباشرة بسرية تامة 100% في القدس والداخل (48) ورام الله والضفة وغزة وكل العالم — تقييم أولي مجاني بإشراف الخبير أحمد زايد.'
                : 'Directly serving individuals (not just companies) with 100% privacy across Jerusalem, 1948 territories, Palestine & worldwide — free initial assessment led by Ahmad Zayed.'}
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-3">
            <a
              href={`/${lang}/anti-blackmail`}
              className="rounded-lg bg-rose-600 px-4 py-2.5 font-cairo text-xs font-bold text-white transition hover:bg-rose-500 md:text-sm"
            >
              {lang === 'ar' ? 'تفاصيل الخط الساخن للأفراد' : 'Anti-Blackmail Hotline'}
            </a>
            <a
              href="https://wa.me/972522977790"
              target="_blank"
              rel="noreferrer"
              className="rounded-lg border border-rose-400/40 bg-rose-500/15 px-4 py-2.5 font-mono text-xs font-bold text-rose-100 transition hover:bg-rose-500/25"
              dir="ltr"
            >
              +972 52-297-7790
            </a>
          </div>
        </div>
      </section>
      <CareersAnnouncementBar careersData={careers} lang={lang} />
      <Services data={pageContent.services} lang={lang} />
      <Process data={pageContent.process} />
      <Portfolio data={portfolio} lang={lang} />
      <Founder data={pageContent.founder} />
      <Clients data={pageContent.clients} lang={lang} />
      <Academy data={pageContent.training} />
      <WhyUs data={pageContent.whyUs} />
      <Careers careersData={careers} lang={lang} />
      <Contact data={pageContent.contact} />
      <Footer lang={lang} navData={pageContent.nav} brandData={pageContent.brand} footerData={pageContent.footer} />
    </>
  );
}

