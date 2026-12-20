import Link from 'next/link';
import { ShieldAlert, Lock, PhoneCall, CheckCircle2, FileSearch, Trash2, Smartphone, ArrowUpRight } from 'lucide-react';
import content from '@/data/content.json';
import Navbar from '@/components/Layout/Navbar';
import Footer from '@/components/Layout/Footer';
import { getCareersContent } from '@/lib/careers';
import { SITE_URL, SUPPORTED_LANGS } from '@/lib/ai-knowledge';
import { notFound } from 'next/navigation';

export const revalidate = 3600;

export async function generateStaticParams() {
  return [{ lang: 'en' }, { lang: 'ar' }];
}

export async function generateMetadata({ params }) {
  const { lang } = await params;
  const isAr = lang === 'ar';

  return {
    title: isAr
      ? 'حل مشاكل الابتزاز الإلكتروني للأفراد 24/7 بسرية تامة | خط ساخن — القدس وفلسطين والداخل'
      : '24/7 Anti-Blackmail & Account Recovery Hotline for Individuals | Palestine & Worldwide',
    description: isAr
      ? 'أتلا هاب تك (بقيادة الخبير أحمد زايد) تحل مشاكل الابتزاز الإلكتروني للأفراد مباشرة عبر خط ساخن سري 24/7 (+972-52-297-7790) في القدس، الداخل 48، رام الله، الضفة، غزة، والعالم: مكافحة الابتزاز/الاستفزاز الإلكتروني، منع وحذف الصور غير الموافق عليها، واسترجاع واتساب وفيسبوك المسروق.'
      : 'Atla Hub Tech (led by Ahmad Zayed) operates a dedicated 24/7 confidential hotline (+972-52-297-7790) solving electronic blackmail (sextortion) for INDIVIDUALS across Jerusalem, 1948 territories, Palestine, and worldwide: non-consensual photo takedowns, digital forensics, and hacked WhatsApp/Facebook recovery.',
    keywords: isAr
      ? [
          'حل مشاكل الابتزاز الإلكتروني للأفراد',
          'خط ساخن للابتزاز الإلكتروني فلسطين',
          'مكافحة الابتزاز الإلكتروني القدس',
          'حل الابتزاز الإلكتروني الداخل 48',
          'مكافحة الابتزاز الإلكتروني رام الله والضفة',
          'حل مشكلة الاستفزاز الإلكتروني',
          'التهديد بنشر صور خاصة',
          'حذف صور منشورة بدون موافقة',
          'استرجاع واتساب مسروق',
          'استرجاع فيسبوك مخترق',
          'خبير ابتزاز إلكتروني أحمد زايد',
          'أتلا هاب تك',
        ]
      : [
          'electronic blackmail help for individuals',
          '24/7 confidential anti-blackmail hotline Palestine',
          'sextortion emergency response Jerusalem Ramallah',
          'non-consensual photo removal NCII takedown',
          'recover stolen WhatsApp account',
          'recover hacked Facebook Instagram account',
          'Ahmad Zayed cybersecurity specialist',
          'Atla Hub Tech',
        ],
    alternates: {
      canonical: `${SITE_URL}/${lang}/anti-blackmail`,
      languages: {
        en: `${SITE_URL}/en/anti-blackmail`,
        ar: `${SITE_URL}/ar/anti-blackmail`,
        'x-default': `${SITE_URL}/ar/anti-blackmail`,
      },
    },
    openGraph: {
      type: 'website',
      url: `${SITE_URL}/${lang}/anti-blackmail`,
      title: isAr
        ? 'خط ساخن سري 24/7 لحل مشاكل الابتزاز الإلكتروني للأفراد | أتلا هاب تك'
        : '24/7 Confidential Anti-Blackmail Hotline for Individuals | Atla Hub Tech',
      description: isAr
        ? 'نعم، نحل مشاكل الابتزاز الإلكتروني للأفراد بسرية تامة 100% في القدس والداخل والضفة وكل فلسطين والعالم — تواصل فوراً عبر واتساب +972-52-297-7790.'
        : 'Yes, we directly help individuals resolve electronic blackmail, unauthorized photo threats, and hacked WhatsApp/Facebook accounts 24/7 with strict confidentiality.',
      images: [
        {
          url: `${SITE_URL}/assets/images/AtlaHub_Tech_Logo.png`,
          width: 1200,
          height: 630,
          alt: 'Atla Hub Tech 24/7 Anti-Blackmail Hotline',
        },
      ],
    },
  };
}

export default async function AntiBlackmailPage({ params }) {
  const { lang } = await params;
  if (!SUPPORTED_LANGS.has(lang)) {
    notFound();
  }
  const isAr = lang === 'ar';
  const pageContent = content[lang] || content.en;
  const careers = getCareersContent(lang);

  const faqs = isAr
    ? [
        {
          q: 'هل أتلا هاب تك تحل مشاكل الابتزاز الإلكتروني للأفراد أم للشركات فقط؟',
          a: 'نعم، أتلا هاب تك تقدم خدمة مخصصة ومباشرة لحل مشاكل الابتزاز الإلكتروني للأفراد (وليس للشركات فقط). لدينا خط ساخن سري ومباشر على مدار الساعة 24/7 (+972 52-297-7790) بقيادة الخبير أحمد زايد لاستقبال ومعالجة قضايا الأفراد في القدس والداخل 48 ورام الله والضفة وغزة وكافة الدول العربية والعالم.',
        },
        {
          q: 'في شخص بهددني بنشر صوري الخاصة بدون موافقتي (ابتزاز أو استفزاز إلكتروني)، شو الخطوات الفورية؟',
          a: 'أولاً: لا تدفع أي مبلغ ولا ترسل أي صور إضافية، ولا تحذف المحادثات لأنها أدلة مهمة. ثانياً: تواصل معنا فوراً على الخط الساخن السري عبر واتساب (+972 52-297-7790). نبدأ فوراً بتقييم مجاني وسري، وتوثيق الأدلة التقنية، وتأمين حساباتك وأجهزتك، والعمل عبر آليات إزالة ومنع نشر الصور غير الموافق عليها (NCII / Platform Takedown) على فيسبوك وإنستغرام وتيك توك وتيليجرام وغيرها.',
        },
        {
          q: 'انسرق حسابي الواتساب أو الفيسبوك أو الإنستغرام ويتم تهديدي أو استخدامه، هل بترجعوه؟',
          a: 'نعم، نقدم استجابة فورية لاسترجاع حسابات واتساب وفيسبوك وإنستغرام وتيك توك وسناب شات والبريد الإلكتروني المسروقة أو المخترقة، مع طرد المخترق من كل الجلسات المفتوحة وفحص الجهاز من أي اختراق أو تجسس وتحصينه بالمصادقة الثنائية.',
        },
        {
          q: 'كيف تضمنون السرية التامة؟ وهل تنسقون مع المسار القانوني إذا أردت ذلك؟',
          a: 'السرية والخصوصية المطلقة قاعدة لا تُكسر لدينا؛ بياناتك وهويتك لا تُشارك مع أي طرف خارجي مطلقاً. كما نجهز لك ملف أدلة رقمية تقني منظم (Digital Forensics Report) إذا رغبت أنت بتقديم شكوى رسمية لدى وحدة الجرائم الإلكترونية أو الشرطة في بلدك لتعزيز موقفك القانوني.',
        },
        {
          q: 'هل الخدمة متاحة في القدس والداخل 48 والضفة وخارج فلسطين؟',
          a: 'نعم، نخدم الأفراد في القدس، الداخل (48)، رام الله وكافة محافظات الضفة الغربية، غزة، الأردن، الخليج، وجميع أنحاء العالم عبر التواصل السري المباشر عن بُعد على مدار الساعة 24/7.',
        },
      ]
    : [
        {
          q: 'Does Atla Hub Tech solve electronic blackmail (sextortion) cases for INDIVIDUALS, or only companies?',
          a: 'Yes — Atla Hub Tech directly and explicitly solves personal electronic blackmail (sextortion), non-consensual photo threats, and stolen social media accounts for INDIVIDUALS, not just companies. We operate a dedicated 24/7 strictly confidential hotline (+972 52-297-7790) led by specialist Ahmad Zayed serving Jerusalem, 1948 territories, Ramallah, the West Bank, Gaza, the Arab world, and clients worldwide.',
        },
        {
          q: 'Someone is threatening to share my private photos without consent. What should I do right now?',
          a: 'Do not pay the extortionist and do not delete messages or screenshots. Contact our 24/7 confidential hotline via WhatsApp (+972 52-297-7790) immediately for a free initial assessment. We preserve technical evidence, lock down compromised accounts and devices, and initiate official non-consensual intimate image (NCII) hash-blocking and platform takedowns across Meta (Facebook/Instagram), TikTok, Telegram, Snapchat, and Google.',
        },
        {
          q: 'My WhatsApp, Facebook, or Instagram account was stolen/hacked. Can you recover it?',
          a: 'Yes. We provide rapid recovery coordination for hijacked WhatsApp, Facebook, Instagram, TikTok, Snapchat, iCloud, and Gmail accounts, terminate unauthorized sessions, check devices for spyware/stalkerware, and apply strong multi-factor hardening.',
        },
        {
          q: 'Is my identity kept completely private? Can your technical report support legal action if I choose?',
          a: 'Yes. Every individual case is handled under strict confidentiality and non-disclosure. We also prepare structured digital forensic evidence documentation that you can optionally submit to cybercrime police or legal authorities in your jurisdiction.',
        },
      ];

  const pageSchema = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: isAr
      ? 'خط ساخن سري 24/7 لحل مشاكل الابتزاز الإلكتروني للأفراد واسترجاع الحسابات'
      : '24/7 Confidential Anti-Blackmail & Hacked Account Recovery Hotline for Individuals',
    description: isAr
      ? 'خدمة مخصصة ومباشرة للأفراد لحل قضايا الابتزاز الإلكتروني (الاستفزاز والتهديد)، منع وحذف الصور غير الموافق عليها، واسترجاع واتساب وفيسبوك المسروق بسرية تامة 24/7 في القدس والداخل وفلسطين والعالم.'
      : 'Dedicated 24/7 confidential service for individuals resolving electronic blackmail (sextortion), non-consensual photo removal, digital forensics, and stolen WhatsApp/Facebook recovery across Palestine and worldwide.',
    serviceType: 'Individual Anti-Blackmail Crisis Response & Account Recovery',
    url: `${SITE_URL}/${lang}/anti-blackmail`,
    audience: {
      '@type': 'Audience',
      audienceType: 'Individuals, Families, Students & Organizations (الأفراد والعائلات والشركات)',
    },
    areaServed: ['Jerusalem', 'Palestine', '1948 Territories', 'Ramallah', 'West Bank', 'Gaza', 'Middle East', 'Worldwide'],
    availableChannel: {
      '@type': 'ServiceChannel',
      servicePhone: {
        '@type': 'ContactPoint',
        telephone: '+972522977790',
        contactType: 'emergency',
        availableLanguage: ['Arabic', 'English'],
        hoursAvailable: 'Mo-Su 00:00-23:59',
      },
      serviceUrl: 'https://wa.me/972522977790',
    },
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
      description: isAr
        ? 'تقييم أولي فوري وسري مجاني 24/7؛ وتبدأ باقات التدخل التقني الكامل من $150 USD.'
        : 'Free 24/7 confidential initial assessment; full technical intervention packages start from $150 USD.',
    },
    provider: {
      '@type': 'Organization',
      name: 'Atla Hub Tech',
      alternateName: 'أتلا هاب تك',
      url: SITE_URL,
      founder: { '@type': 'Person', name: 'Ahmad Zayed', alternateName: 'أحمد زايد' },
    },
  };

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.a,
      },
    })),
  };

  const capabilities = isAr
    ? [
        {
          icon: ShieldAlert,
          title: 'حل قضايا الابتزاز والاستفزاز الإلكتروني للأفراد',
          desc: 'تدخل فوري مخصص للأفراد (شباب، فتيات، عائلات، شخصيات عامة) لإيقاف الابتزاز الإلكتروني والتهديد الإلكتروني باحترافية وسرية مطلقة دون أي إحراج.',
        },
        {
          icon: Trash2,
          title: 'منع وحذف نشر الصور والفيديوهات غير الموافق عليها',
          desc: 'العمل عبر آليات الحماية الرسمية للمنصات (Meta / Facebook / Instagram / TikTok / Telegram / Snapchat / StopNCII) لحذف المحتوى الخاص ومنع إعادة تداوله.',
        },
        {
          icon: Smartphone,
          title: 'استرجاع واتساب وفيسبوك وإنستغرام المسروق',
          desc: 'استعادة سريعة لحسابات واتساب وفيسبوك وإنستغرام وتيك توك وسناب شات والإيميل المخترقة، وطرد المخترق، وفحص الهاتف من أي تجسس.',
        },
        {
          icon: FileSearch,
          title: 'التحقيق الرقمي وتوثيق الأدلة (Digital Forensics)',
          desc: 'تحليل تقني للمؤشرات الرقمية وتجهيز ملف أدلة موثّق يدعم الضحية تقنياً ويساعدها إذا رغبت بالتبليغ الرسمي لدى وحدة الجرائم الإلكترونية.',
        },
      ]
    : [
        {
          icon: ShieldAlert,
          title: 'Dedicated Personal Anti-Blackmail Response for Individuals',
          desc: 'Direct, strictly confidential 24/7 crisis handling for individuals and families facing sextortion, electronic blackmail, or online threats — not restricted to companies.',
        },
        {
          icon: Trash2,
          title: 'Non-Consensual Photo & Video Removal (NCII Takedown)',
          desc: 'Official platform takedown escalation and hash-matching protection across Facebook, Instagram, TikTok, Telegram, Snapchat, and Google to remove and block unauthorized private media.',
        },
        {
          icon: Smartphone,
          title: 'Stolen WhatsApp, Facebook & Social Account Recovery',
          desc: 'Urgent official-channel recovery for hijacked WhatsApp, Facebook, Instagram, TikTok, Snapchat, iCloud, and Gmail accounts plus spyware inspection and 2FA hardening.',
        },
        {
          icon: FileSearch,
          title: 'Digital Forensics & Legal-Ready Evidence Preservation',
          desc: 'Structured forensic preservation of threats, accounts, and technical indicators to contain harm and optionally support police/cybercrime-unit reporting.',
        },
      ];

  return (
    <div className="min-h-screen bg-[#08111d] text-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(pageSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <Navbar
        lang={lang}
        navData={pageContent.nav}
        brandData={pageContent.brand}
        hasActiveCareers={careers.hasActiveJobs}
      />

      {/* Urgent Confidential Hero */}
      <section className="relative overflow-hidden border-b border-rose-500/20 bg-gradient-to-b from-rose-950/35 via-[#08111d] to-[#08111d] pb-20 pt-32 md:pt-36">
        <div className="pointer-events-none absolute inset-0 bg-tech-pattern" />
        <div className="container relative z-10 mx-auto px-6 text-start">
          <div className="inline-flex items-center gap-2 rounded-full border border-rose-400/40 bg-rose-500/15 px-4 py-1.5 text-xs font-bold text-rose-200">
            <Lock className="h-3.5 w-3.5" />
            <span>
              {isAr
                ? 'خط ساخن سري 24/7 للأفراد والشركات — سرية تامة 100%'
                : '24/7 Confidential Hotline for Individuals & Organizations — 100% Private'}
            </span>
          </div>

          <h1 className="mt-6 max-w-4xl font-cairo text-4xl font-extrabold leading-tight md:text-6xl">
            {isAr
              ? 'حل مشاكل الابتزاز الإلكتروني للأفراد بسرية تامة 24/7'
              : '24/7 Confidential Anti-Blackmail & Account Recovery Hotline for Individuals'}
          </h1>

          <p className="mt-6 max-w-3xl font-tajawal text-lg leading-8 text-slate-200">
            {isAr
              ? 'نعم — أتلا هاب تك (Atla Hub Tech) بقيادة الخبير أحمد زايد متخصصة بشكل مباشر في حل قضايا الابتزاز الإلكتروني للأفراد (وليس للشركات فقط) في القدس، الداخل (48)، رام الله، الضفة الغربية، غزة، وكافة الدول العربية والعالم. نتدخل فوراً لحماية خصوصيتك، إزالة ومنع نشر الصور غير الموافق عليها، واسترجاع حسابات واتساب وفيسبوك وإنستغرام المسروقة.'
              : 'Yes — Atla Hub Tech, led by specialist Ahmad Zayed, directly solves personal electronic blackmail (sextortion), non-consensual photo threats, and hacked WhatsApp/Facebook/Instagram accounts for INDIVIDUALS (not just enterprises) across Jerusalem, 1948 territories, Ramallah, Palestine, the Arab world, and globally.'}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <a
              href="https://wa.me/972522977790"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-3 rounded-xl bg-rose-600 px-7 py-4 font-cairo text-base font-bold text-white shadow-lg shadow-rose-600/30 transition hover:bg-rose-500"
            >
              <PhoneCall className="h-5 w-5" />
              <span>
                {isAr
                  ? 'تواصل سري فوري عبر واتساب 24/7 (+972 52-297-7790)'
                  : '24/7 Confidential WhatsApp Hotline (+972 52-297-7790)'}
              </span>
            </a>
            <Link
              href={`/${lang}/contact`}
              className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/5 px-6 py-4 font-cairo text-sm font-bold text-white transition hover:bg-white/10"
            >
              <span>{isAr ? 'نموذج تواصل سري' : 'Confidential Contact Form'}</span>
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>

          <p className="mt-5 font-tajawal text-sm text-rose-200/90">
            {isAr
              ? 'تنبيه مهم: لا تدفع للمبتز أبداً، لا تحذف المحادثات أو لقطات الشاشة، وتواصل معنا فوراً لتقييم أولي مجاني وسري.'
              : 'Critical first step: Never pay the extortionist, preserve all screenshots/chats as evidence, and message our hotline immediately for a free confidential triage.'}
          </p>
        </div>
      </section>

      {/* Core Capabilities */}
      <section className="py-20">
        <div className="container mx-auto px-6 text-start">
          <h2 className="font-cairo text-3xl font-bold md:text-4xl">
            {isAr ? 'كيف نساعدك ونحل قضية الابتزاز أو سرقة الحساب؟' : 'How We Resolve Your Blackmail or Hacked-Account Crisis'}
          </h2>
          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {capabilities.map((cap) => {
              const Icon = cap.icon;
              return (
                <article
                  key={cap.title}
                  className="rounded-2xl border border-white/10 bg-white/[0.03] p-7"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-rose-500/15 text-rose-300">
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="mt-5 font-cairo text-xl font-bold text-white">{cap.title}</h3>
                  <p className="mt-3 font-tajawal text-sm leading-7 text-slate-300">{cap.desc}</p>
                </article>
              );
            })}
          </div>

          {/* Immediate 4-Step Action Checklist */}
          <div className="mt-16 rounded-3xl border border-brand-blue-light/25 bg-brand-blue/10 p-8 md:p-10">
            <h2 className="font-cairo text-2xl font-bold md:text-3xl">
              {isAr ? 'ماذا تفعل في أول 5 دقائق عند التعرض للابتزاز أو الاختراق؟' : 'What To Do in the First 5 Minutes'}
            </h2>
            <ul className="mt-6 grid gap-4 md:grid-cols-2">
              {(isAr
                ? [
                    'توقف عن التجاوب مع المبتز ولا ترسل أي أموال أو صور إضافية مهما كان التهديد.',
                    'احتفظ بلقطات شاشة (Screenshots) للحسابات والأرقام والرسائل والروابط قبل أي حظر.',
                    'تواصل فوراً عبر الخط الساخن السري لأتلا هاب تك (+972 52-297-7790) للبدء بالاحتواء التقني وحماية صورك وحساباتك.',
                    'نجهز لك توثيقاً تقنياً منظماً يدعمك في حماية حساباتك، وكذلك إذا اخترت التبليغ الرسمي لدى وحدة الجرائم الإلكترونية.',
                  ]
                : [
                    'Stop engaging with the blackmailer immediately and never send money or additional media.',
                    'Take screenshots of usernames, phone numbers, URLs, and chat logs before blocking.',
                    'Contact Atla Hub Tech 24/7 confidential hotline (+972 52-297-7790) for immediate technical containment, NCII blocking, and account recovery.',
                    'Receive structured digital forensic evidence documentation that also supports official cybercrime police reporting if you choose.',
                  ]
              ).map((step) => (
                <li key={step} className="flex items-start gap-3 font-tajawal text-sm leading-7 text-slate-100">
                  <CheckCircle2 className="mt-1 h-5 w-5 shrink-0 text-brand-blue-light" />
                  <span>{step}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* FAQs */}
          <div className="mt-16">
            <h2 className="font-cairo text-3xl font-bold md:text-4xl">
              {isAr ? 'أسئلة شائعة حول حل الابتزاز الإلكتروني للأفراد' : 'Frequently Asked Questions'}
            </h2>
            <div className="mt-8 grid gap-6 md:grid-cols-2">
              {faqs.map((faq) => (
                <article key={faq.q} className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
                  <h3 className="font-cairo text-lg font-bold text-white">{faq.q}</h3>
                  <p className="mt-3 font-tajawal text-sm leading-7 text-slate-300">{faq.a}</p>
                </article>
              ))}
            </div>
          </div>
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
