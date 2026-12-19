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

