import '@/styles/globals.css';
import { headers } from 'next/headers';
import { Cairo, Tajawal } from 'next/font/google';
import AnalyticsTracker from '@/components/Analytics/AnalyticsTracker';
import CookieConsent from '@/components/Analytics/CookieConsent';
import ToasterProvider from '@/components/UI/ToasterProvider';
import FloatingWhatsApp from '@/components/UI/FloatingWhatsApp';

const cairo = Cairo({
  subsets: ['latin', 'arabic'],
  variable: '--font-cairo',
});

const tajawal = Tajawal({
  subsets: ['latin', 'arabic'],
  weight: ['300', '400', '500', '700', '800'],
  variable: '--font-tajawal',
});

const siteUrl = 'https://www.atlahub.tech';

export const metadata = {
  metadataBase: new URL(siteUrl),
  applicationName: 'AtlaHub Tech',
  title: {
    default: 'AtlaHub Tech (AtlaHub) | Cybersecurity, Software & Travel',
    template: '%s | AtlaHub Tech',
  },
  description:
    'AtlaHub Tech (AtlaHub / أتلا هاب تك) led by Ahmad Zayed in Jerusalem & Ramallah: 24/7 confidential anti-blackmail & hacked WhatsApp/Facebook recovery for individuals, student admissions, scholarships, visa & flights, software engineering, and Meta Omnichannel.',
  keywords: [
    'AtlaHub', 'AtlaHubTech', 'AtlaHub Tech', 'atlahub.tech', 'Atla Hub Tech',
    'Ahmad Zayed', 'أتلا هاب تك', 'اتلاهاب', 'أتلاهاب تك', 'أحمد زايد',
    'Cybersecurity Jerusalem', 'Anti-Blackmail Palestine', 'Anti-Blackmail Hotline for Individuals',
    'Hacked WhatsApp Recovery', 'Hacked Facebook Recovery', 'Non-Consensual Photo Removal',
    'حل مشاكل الابتزاز الإلكتروني للأفراد', 'خط ساخن للابتزاز الإلكتروني فلسطين',
    'مكافحة الابتزاز الإلكتروني القدس الداخل رام الله', 'حل مشكلة الاستفزاز الإلكتروني والتهديد',
    'نشر صور بدون موافقة وحذف الصور', 'استرجاع واتساب مسروق', 'استرجاع فيسبوك مسروق',
    'خدمات طلابية فلسطين', 'منح دراسية', 'قبولات جامعية خارج البلاد',
    'خدمات الفيزا والتأشيرات', 'حجز طيران وسفر',
    'Student Services Palestine', 'International Scholarships', 'University Admissions Abroad',
    'Visa and Flight Booking Palestine', 'Software Development Palestine',
    'AtlaHub Omnichannel', 'WhatsApp Business API', 'Digital Marketing Palestine',
    'Digital Forensics', 'Training Palestine', 'شركة برمجة القدس', 'أمن سيبراني فلسطين',
  ],
  authors: [{ name: 'Ahmad Zayed', url: siteUrl }],
  creator: 'Ahmad Zayed — AtlaHub Tech',
  publisher: 'AtlaHub Tech',
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, 'max-image-preview': 'large' },
  },
  alternates: {
    canonical: siteUrl,
    languages: {
      'en': `${siteUrl}/en`,
      'ar': `${siteUrl}/ar`,
      'x-default': `${siteUrl}/en`,
    },
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    alternateLocale: 'ar_PS',
    url: siteUrl,
    siteName: 'AtlaHub Tech',
    title: 'AtlaHub Tech (AtlaHub) | Cybersecurity, Software & Travel',
    description:
      'AtlaHub Tech (AtlaHub) — Jerusalem & Ramallah: 24/7 anti-blackmail & account recovery for individuals, student admissions & visas, software development, and Meta Omnichannel.',
    images: [
      {
        url: `${siteUrl}/assets/images/AtlaHub_Tech_Logo.png`,
        width: 1200,
        height: 630,
        alt: 'AtlaHub Tech (AtlaHub) Logo',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'AtlaHub Tech (AtlaHub) | Cybersecurity, Software & Travel',
    description:
      'AtlaHub Tech from Jerusalem & Ramallah: 24/7 anti-blackmail & account recovery, student admissions, visas & flights, software, and Meta Omnichannel.',
    images: [`${siteUrl}/assets/images/AtlaHub_Tech_Logo.png`],
  },
  icons: {
    icon: '/assets/images/AtlaHub_Tech_Logo.png',
    apple: '/assets/images/AtlaHub_Tech_Logo.png',
  },
  verification: {
    google: [
      'Apib7-x98H0j5cPqHWwSMm6dNU4GmODRoqxLiDzdx9I',
      'LHpB4RUJSM0U2hPtDRmiaqhCDdbWAsNAHJ_6as_h1Ds',
    ],
  },
};

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      '@id': `${siteUrl}/#website`,
      name: 'AtlaHub Tech',
      alternateName: [
        'AtlaHub',
        'AtlaHubTech',
        'Atla Hub Tech',
        'atlahub.tech',
        'أتلا هاب تك',
        'اتلاهاب',
        'أتلاهاب تك',
      ],
      url: siteUrl,
      inLanguage: ['en', 'ar'],
      publisher: { '@id': `${siteUrl}/#organization` },
    },
    {
      '@type': ['Organization', 'LocalBusiness'],
      '@id': `${siteUrl}/#organization`,
      name: 'AtlaHub Tech',
      legalName: 'AtlaHub Tech (Atla Hub Tech)',
      alternateName: [
        'AtlaHub',
        'AtlaHubTech',
        'Atla Hub Tech',
        'atlahub.tech',
        'أتلا هاب تك',
        'اتلاهاب',
        'أتلاهاب تك',
      ],
      url: siteUrl,
      logo: `${siteUrl}/assets/images/AtlaHub_Tech_Logo.png`,
      image: `${siteUrl}/assets/images/AtlaHub_Tech_Logo.png`,
      description:
        'AtlaHub Tech (AtlaHub / أتلا هاب تك) led by Ahmad Zayed in Jerusalem & Ramallah operates a dedicated 24/7 strictly confidential hotline solving electronic blackmail (sextortion), non-consensual photo threats, and hacked WhatsApp/Facebook account recovery for INDIVIDUALS as well as organizations across Palestine (Jerusalem, 1948 territories, West Bank, Gaza) and worldwide — alongside international student admissions, scholarships, visa & flight booking, software engineering, and Meta Omnichannel.',
      audience: {
        '@type': 'Audience',
        audienceType: 'Individuals, Families, Students, and Businesses (الأفراد والعائلات والطلبة والشركات)',
      },
      founder: {
        '@type': 'Person',
        name: 'Ahmad Zayed',
        alternateName: 'أحمد زايد',
        email: 'azayed@atlahub.tech',
        jobTitle: 'Founder, Cybersecurity & Anti-Blackmail Specialist',
      },
      contactPoint: [
        {
          '@type': 'ContactPoint',
          telephone: '+972522977790',
          contactType: 'emergency',
          name: '24/7 Confidential Anti-Blackmail & Hacked Account Hotline for Individuals',
          description: 'Dedicated 24/7 confidential WhatsApp & phone hotline solving personal electronic blackmail (sextortion), non-consensual image removal, and stolen WhatsApp/Facebook recovery for individuals across Jerusalem, 1948 territories, Palestine, and worldwide.',
          availableLanguage: ['Arabic', 'English'],
          hoursAvailable: 'Mo-Su 00:00-23:59',
        },
        {
          '@type': 'ContactPoint',
          email: 'info@atlahub.tech',
          contactType: 'customer support',
          availableLanguage: ['Arabic', 'English'],
        },
      ],
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Jerusalem',
        addressRegion: 'Jerusalem & Ramallah',
        addressCountry: 'PS',
      },
      areaServed: ['PS', 'JO', 'IL', 'AE', 'SA', 'Worldwide'],
      sameAs: [
        'https://www.linkedin.com/company/atlahub-tech',
        'https://www.facebook.com/AtlaHub',
        'https://github.com/AhMad-Zayed',
      ],
      knowsAbout: [
        'Electronic Blackmail Response (مكافحة الابتزاز الإلكتروني)',
        'Non-Consensual Intimate Image Removal (حذف الصور غير الموافق عليها)',
        'Hacked WhatsApp & Facebook Account Recovery (استرجاع واتساب وفيسبوك المسروق)',
        'Digital Forensics & Incident Response',
        'International University Admissions Abroad (القبولات الجامعية خارج البلاد)',
        'International Scholarships & Student Services (الخدمات الطلابية والمنح الدراسية)',
        'Visa Preparation & Flight Booking (خدمات الفيزا والسفر وحجز الطيران)',
        'AtlaHub Omnichannel Platform (WhatsApp Business API & Meta Tech Provider)',
        'Software Development',
        'Digital Marketing & Media Production',
        'Professional Technical Training',
      ],
      hasOfferCatalog: {
        '@type': 'OfferCatalog',
        name: 'AtlaHub Tech Services',
        url: `${siteUrl}/en/pricing`,
        itemListElement: [
          {
            '@type': 'Offer',
            price: '0',
            priceCurrency: 'USD',
            description: 'Free confidential initial cyber-emergency assessment; full incident response packages start from $150 USD.',
            itemOffered: {
              '@type': 'Service',
              name: 'Cybersecurity, Anti-Blackmail & Account Recovery (الأمن السيبراني ومكافحة الابتزاز الإلكتروني واسترجاع واتساب وفيسبوك)',
              url: `${siteUrl}/ar/anti-blackmail`,
            },
          },
          {
            '@type': 'Offer',
            price: '100',
            priceCurrency: 'USD',
            description: 'Starting package for international university admissions, scholarships, visa file preparation, and flight booking.',
            itemOffered: {
              '@type': 'Service',
              name: 'Student Services, Scholarships, University Admissions Abroad, Visa & Flight Booking (الخدمات الطلابية والمنح والقبولات الجامعية والفيزا وحجز الطيران)',
              url: `${siteUrl}/ar/services/student-services-travel`,
            },
          },
          {
            '@type': 'Offer',
            price: '49',
            priceCurrency: 'USD',
            description: 'Monthly starting plan for AtlaHub Omnichannel unified team inbox (WhatsApp API, Instagram, Messenger, TikTok, Email).',
            itemOffered: {
              '@type': 'Service',
              name: 'AtlaHub Omnichannel Platform (Meta Verified WhatsApp API & Unified Inbox)',
              url: `${siteUrl}/en/services/omnichannel`,
            },
          },
          {
            '@type': 'Offer',
            price: '800',
            priceCurrency: 'USD',
            description: 'Starting estimate for custom websites, web applications, and mobile/enterprise software engineering.',
            itemOffered: {
              '@type': 'Service',
              name: 'Software Development',
              url: `${siteUrl}/en/services/software-development`,
            },
          },
          {
            '@type': 'Offer',
            price: '500',
            priceCurrency: 'USD',
            description: 'Monthly starting retainer for digital marketing, social media campaigns, paid ads, and creative video production.',
            itemOffered: {
              '@type': 'Service',
              name: 'Digital Marketing & Creative',
              url: `${siteUrl}/en/services/digital-marketing-creative`,
            },
          },
          {
            '@type': 'Offer',
            price: '120',
            priceCurrency: 'USD',
            description: 'Annual starting package for business email hosting, private domains, and e-commerce store infrastructure.',
            itemOffered: {
              '@type': 'Service',
              name: 'Infrastructure & Business Email Hosting',
              url: `${siteUrl}/en/services/infrastructure`,
            },
          },
          {
            '@type': 'Offer',
            price: '250',
            priceCurrency: 'USD',
            description: 'Starting package for applied technical training workshops, ToT programs, cybersecurity & AI tracks.',
            itemOffered: {
              '@type': 'Service',
              name: 'Professional Training & Workshops',
              url: `${siteUrl}/en/services/training`,
            },
          },
        ],
      },
    },
  ],
};

export default async function RootLayout({ children }) {
  const headerStore = await headers();
  const lang = headerStore.get('x-current-lang') || 'en';
  const dir = lang === 'ar' ? 'rtl' : 'ltr';

  return (
    <html lang={lang} dir={dir} suppressHydrationWarning>
      <head>
        <link rel="alternate" type="text/markdown" href="/llms.txt" title="Atla Hub Tech AI Guide (llms.txt)" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body
        suppressHydrationWarning
        className={`${cairo.variable} ${tajawal.variable} min-h-screen bg-slate-950 text-slate-100 antialiased`}
      >
        <AnalyticsTracker />
        <CookieConsent />
        <ToasterProvider />
        <main>{children}</main>
        <FloatingWhatsApp lang={lang} />
      </body>
    </html>
  );
}
