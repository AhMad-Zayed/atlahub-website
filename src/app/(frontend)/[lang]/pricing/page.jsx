import { chatLink } from '@/lib/offers.mjs';
import Link from 'next/link';
import { ArrowUpRight, CheckCircle2, ShieldAlert } from 'lucide-react';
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
    title: isAr ? 'الأسعار والباقات' : 'Pricing & Starting Packages',
    description: isAr
      ? 'الأسعار الاسترشادية وباقات خدمات أتلا هاب تك: تقييم أولي مجاني لطوارئ الأمن السيبراني والابتزاز، باقات الخدمات الطلابية والمنح والفيزا، منصة Omnichannel، تطوير البرمجيات، والتسويق الرقمي.'
      : 'Transparent starting prices and packages for Atla Hub Tech services: free confidential cyber emergency triage, student admissions & visa packages, AtlaHub Omnichannel, software engineering, and digital marketing.',
    alternates: {
      canonical: `${SITE_URL}/${lang}/pricing`,
      languages: {
        en: `${SITE_URL}/en/pricing`,
        ar: `${SITE_URL}/ar/pricing`,
        'x-default': `${SITE_URL}/en/pricing`,
      },
    },
    openGraph: {
      type: 'website',
      url: `${SITE_URL}/${lang}/pricing`,
      title: isAr ? 'الأسعار والباقات | أتلا هاب تك' : 'Pricing & Packages | Atla Hub Tech',
      description: isAr
        ? 'باقات واضحة وتقييم أولي مجاني لكافة خدمات أتلا هاب تك.'
        : 'Transparent starting packages and free initial consultation across all Atla Hub Tech divisions.',
      images: [
        {
          url: `${SITE_URL}/assets/images/AtlaHub_Tech_Logo.png`,
          width: 1200,
          height: 630,
          alt: 'Atla Hub Tech Pricing',
        },
      ],
    },
  };
}

const PACKAGES = [
  {
    id: 'cybersecurity-forensics',
    price: 0,
    currency: 'USD',
    startingPrice: 150,
    billingEn: 'Free Initial Triage · Intervention from $150',
    billingAr: 'تقييم أولي مجاني · التدخل التقني يبدأ من $150',
    nameEn: '24/7 Cybersecurity, Anti-Blackmail & Account Recovery',
    nameAr: 'طوارئ الأمن السيبراني ومكافحة الابتزاز واسترجاع الحسابات 24/7',
    descEn: 'Strictly confidential emergency assessment is free. Full incident containment, hacked WhatsApp/Facebook recovery, NCII takedowns, and digital forensics depend on case complexity.',
    descAr: 'التقييم الأولي السري لحالات الابتزاز الإلكتروني وسرقة واتساب وفيسبوك مجاني. تكلفة التدخل التقني الكامل وإزالة الصور وتأمين الحسابات تحدد بشفافية حسب طبيعة الحالة.',
    featuresEn: [
      'Free immediate confidential risk assessment via WhatsApp',
      'Hacked WhatsApp, Facebook, Instagram & email recovery support',
      'Non-consensual photo takedown & digital evidence preservation',
      'Device & account hardening after containment',
    ],
    featuresAr: [
      'تقييم أولي فوري وسري مجاناً عبر واتساب 24/7',
      'استرجاع حسابات واتساب وفيسبوك وإنستغرام المسروقة',
      'إزالة الصور غير الموافق عليها وتوثيق الأدلة الرقمية',
      'تأمين الأجهزة والحسابات لمنع تكرار الاختراق',
    ],
    highlighted: true,
  },
  {
    id: 'student-services-travel',
    price: 100,
    currency: 'USD',
    startingPrice: 100,
    billingEn: 'Starting from $100 / application package',
    billingAr: 'تبدأ من $100 لملف التقديم / الباقة',
    nameEn: 'Student Services, Scholarships, Admissions, Visa & Flights',
    nameAr: 'الخدمات الطلابية، المنح، القبولات الجامعية، الفيزا وحجز الطيران',
    descEn: 'Clear per-file pricing for university admission applications abroad, international scholarship files, and visa preparation; flight & hotel bookings priced at live carrier rates.',
    descAr: 'تسعير واضح لكل ملف قبول جامعي أو منحة دراسية أو تجهيز ملف فيزا، مع حجز تذاكر الطيران والفنادق بأفضل الأسعار المتاحة.',
    featuresEn: [
      'University & scholarship eligibility review',
      'Complete admission & scholarship file preparation',
      'Student & tourist visa file review and appointment booking',
      'Flight ticket & hotel reservation support',
    ],
    featuresAr: [
      'تقييم الشهادات وتحديد الجامعات والمنح المناسبة',
      'تجهيز ملف القبول الجامعي أو المنحة الدراسية بالكامل',
      'تجهيز ملفات فيزا الدراسة والسياحة وحجز المواعيد',
      'حجز تذاكر الطيران والفنادق والتأمين الصحي للسفر',
    ],
  },
  {
    id: 'omnichannel',
    price: 49,
    currency: 'USD',
    startingPrice: 49,
    billingEn: 'Starting from $49 / month',
    billingAr: 'تبدأ من $49 شهرياً',
    nameEn: 'AtlaHub Omnichannel Platform (Meta Verified)',
    nameAr: 'منصة أتلاهاب الشاملة (Omnichannel)',
    descEn: 'Unified team inbox for WhatsApp Business API, Instagram, Facebook Messenger, TikTok, Email, and Live Web Chat with automation rules and AI copilots.',
    descAr: 'صندوق وارد موحد لواتساب API وإنستغرام وماسنجر وتيك توك والبريد الإلكتروني مع قواعد أتمتة وذكاء اصطناعي.',
    featuresEn: [
      'Official Verified Meta Tech Provider onboarding',
      'Multi-agent shared inbox & collision detection',
      'Smart macros, automation rules & CRM attributes',
      'Multilingual knowledge base & SLA tracking',
    ],
    featuresAr: [
      'ربط رسمي عبر مزود تقنيات معتمد من ميتا',
      'صندوق وارد تعاوني متعدد الموظفين',
      'ردود سريعة وقواعد أتمتة وإدارة بيانات العملاء',
      'قاعدة معرفة متعددة اللغات وتقارير أداء',
    ],
  },
  {
    id: 'software-development',
    price: 800,
    currency: 'USD',
    startingPrice: 800,
    billingEn: 'Starting from $800 / project',
    billingAr: 'تبدأ من $800 للمشروع',
    nameEn: 'Websites, Mobile Apps & Custom Software',
    nameAr: 'تطوير المواقع وتطبيقات الموبايل والأنظمة المخصصة',
    descEn: 'Production-grade Next.js websites, mobile applications, APIs, and enterprise internal platforms scoped and priced transparently per milestone.',
    descAr: 'مواقع احترافية، تطبيقات موبايل، وأنظمة مؤسسية بتسعير واضح مرتبط بمراحل التسليم.',
    featuresEn: [
      'SEO & AI-ready responsive websites',
      'Cross-platform mobile apps & backend APIs',
      'Database architecture & cloud deployment',
      'Post-launch documentation & technical support',
    ],
    featuresAr: [
      'مواقع سريعة ومتوافقة مع SEO والذكاء الاصطناعي',
      'تطبيقات موبايل وربط واجهات برمجية API',
      'تصميم قواعد البيانات والاستضافة السحابية',
      'توثيق تقني ودعم فني بعد الإطلاق',
    ],
  },
  {
    id: 'digital-marketing-creative',
    price: 500,
    currency: 'USD',
    startingPrice: 500,
    billingEn: 'Starting from $500 / month',
    billingAr: 'تبدأ من $500 شهرياً',
    nameEn: 'Digital Marketing, Paid Ads & Video Production',
    nameAr: 'التسويق الرقمي، الإعلانات الممولة، والإنتاج البصري',
    descEn: 'Monthly brand growth retainers covering content strategy, graphic design, paid media management, and promotional video production.',
    descAr: 'باقات شهرية متكاملة لإدارة المحتوى والتصميم والحملات الإعلانية الممولة وإنتاج الفيديو.',
    featuresEn: [
      'Monthly content calendar & brand visuals',
      'Meta, Google & TikTok paid campaign management',
      'Field & studio video production',
      'Monthly ROI & performance reporting',
    ],
    featuresAr: [
      'خطة محتوى شهرية وهوية بصرية متكاملة',
      'إدارة الحملات الإعلانية على ميتا وجوجل وتيك توك',
      'إنتاج ومونتاج الفيديو الإعلاني والميداني',
      'تقارير أداء شهرية واضحة',
    ],
  },
  {
    id: 'infrastructure',
    price: 120,
    currency: 'USD',
    startingPrice: 120,
    billingEn: 'Starting from $120 / year',
    billingAr: 'تبدأ من $120 سنوياً',
    nameEn: 'Business Email Hosting, Domains & Training',
    nameAr: 'البنية التحتية واستضافة البريد + برامج التدريب',
    descEn: 'Private domain & business email hosting from $120/year; applied workshops & corporate training tracks (Cybersecurity, AI, Flutter, ToT) starting from $250/track.',
    descAr: 'استضافة البريد المؤسسي والنطاقات الخاصة تبدأ من $120 سنوياً، وورش وبرامج التدريب المهني (الأمن السيبراني، الذكاء الاصطناعي، تدريب المدربين) تبدأ من $250.',
    featuresEn: [
      'Private domain & unlimited business email setups',
      'E-commerce store operations & maintenance',
      'Hands-on cybersecurity, AI & Flutter training ($250+)',
      'Training of Trainers (ToT) for schools & institutions',
    ],
    featuresAr: [
      'نطاقات خاصة وبريد إلكتروني احترافي للأعمال',
      'إدارة وتشغيل المتاجر الإلكترونية',
      'ورش تدريبية عملية في الأمن السيبراني والذكاء الاصطناعي ($250+)',
      'برامج تدريب مدربين (ToT) للمؤسسات والمدارس',
    ],
  },
];

export default async function PricingPage({ params }) {
  const { lang } = await params;
  const locale = lang === 'ar' ? 'ar' : 'en';
  const isAr = locale === 'ar';
  const pageContent = content[locale] || content.en;
  const careers = getCareersContent(locale);

  const pricingSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: isAr ? 'الأسعار والباقات — أتلا هاب تك' : 'Pricing & Packages — Atla Hub Tech',
    url: `${SITE_URL}/${locale}/pricing`,
    mainEntity: {
      '@type': 'OfferCatalog',
      name: isAr ? 'باقات وأسعار أتلا هاب تك' : 'Atla Hub Tech Service Packages & Starting Prices',
      itemListElement: PACKAGES.map((pkg) => ({
        '@type': 'Offer',
        price: String(pkg.price),
        priceCurrency: pkg.currency,
        availability: 'https://schema.org/InStock',
        url: `${SITE_URL}/${locale}/services/${pkg.id}`,
        itemOffered: {
          '@type': 'Service',
          name: isAr ? pkg.nameAr : pkg.nameEn,
          description: isAr ? pkg.descAr : pkg.descEn,
        },
      })),
    },
  };

  return (
    <div className="min-h-screen bg-[#08111d] text-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(pricingSchema) }}
      />
      <Navbar
        lang={locale}
        navData={pageContent.nav}
        brandData={pageContent.brand}
        hasActiveCareers={careers.hasActiveJobs}
      />

      <section className="relative overflow-hidden border-b border-white/10 pb-16 pt-32 md:pt-36">
        <div className="pointer-events-none absolute inset-0 bg-tech-pattern" />
        <div className="container relative z-10 mx-auto px-6 text-start">
          <p className="font-tajawal text-xs font-bold uppercase tracking-[0.3em] text-brand-blue-light">
            {isAr ? 'أسعار شفافة وتقييم أولي مجاني' : 'Transparent Starting Prices'}
          </p>
          <h1 className="mt-4 font-cairo text-4xl font-bold leading-tight md:text-6xl">
            {isAr ? 'الأسعار والباقات الاسترشادية' : 'Pricing & Starting Packages'}
          </h1>
          <p className="mt-5 max-w-3xl font-tajawal text-lg leading-8 text-slate-300">
            {isAr
              ? 'نؤمن بالوضوح والشفافية منذ اللحظة الأولى. جميع الأسعار أدناه استرشادية (بالدولار الأمريكي USD) لتمنحك تصوراً واضحاً، ويتم تأكيد عرض السعر النهائي الدقيق بعد تقييم أولي مجاني لمتطلباتك أو حالتك.'
              : 'We believe in clear, upfront pricing. All figures below are transparent starting rates in USD; exact final quotes are confirmed after a free initial evaluation of your scope or case.'}
          </p>
        </div>
      </section>

      <section className="py-20">
        <div className="container mx-auto px-6">
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3 text-start">
            {PACKAGES.map((pkg) => (
              <article
                key={pkg.id}
                className={`flex flex-col justify-between rounded-2xl border p-8 ${
                  pkg.highlighted
                    ? 'border-rose-500/40 bg-rose-950/20'
                    : 'border-white/10 bg-white/[0.03]'
                }`}
              >
                <div>
                  {pkg.highlighted ? (
                    <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-rose-500/20 px-3 py-1 text-xs font-bold text-rose-300">
                      <ShieldAlert className="h-3.5 w-3.5" />
                      <span>{isAr ? 'طوارئ 24/7 — تقييم أولي مجاني' : '24/7 Priority — Free Triage'}</span>
                    </div>
                  ) : null}
                  <h2 className="font-cairo text-2xl font-bold text-white">
                    {isAr ? pkg.nameAr : pkg.nameEn}
                  </h2>
                  <p className="mt-3 font-mono text-sm font-bold text-brand-blue-light">
                    {isAr ? pkg.billingAr : pkg.billingEn}
                  </p>
                  <p className="mt-4 font-tajawal text-sm leading-7 text-slate-300">
                    {isAr ? pkg.descAr : pkg.descEn}
                  </p>

                  <ul className="mt-6 space-y-3">
                    {(isAr ? pkg.featuresAr : pkg.featuresEn).map((feat) => (
                      <li key={feat} className="flex items-start gap-2.5 text-sm text-slate-200">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-blue-light" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-8 flex flex-wrap gap-3">
                  <a
                    data-service={pkg.id} href={chatLink(pkg.id, isAr)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-brand-blue to-brand-blue-light px-5 py-2.5 font-cairo text-sm font-bold text-white transition hover:opacity-95"
                  >
                    <span>{isAr ? 'اطلب عرض سعر عبر واتساب' : 'Request Quote on WhatsApp'}</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </a>
                  <Link
                    href={`/${locale}/services/${pkg.id}`}
                    className="inline-flex items-center gap-1 rounded-lg border border-white/15 px-4 py-2.5 font-cairo text-xs font-bold text-slate-200 transition hover:bg-white/10"
                  >
                    <span>{isAr ? 'تفاصيل الخدمة' : 'Service Details'}</span>
                  </Link>
                </div>
              </article>
            ))}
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
