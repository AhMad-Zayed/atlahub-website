import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowUpRight, MessageCircle } from 'lucide-react';
import content from '@/data/content.json';
import Navbar from '@/components/Layout/Navbar';
import Footer from '@/components/Layout/Footer';
import PortfolioCard from '@/components/Portfolio/PortfolioCard';
import { getMergedPortfolio } from '@/lib/portfolio-content';
import { getCareersContent } from '@/lib/careers';
import { SITE_URL, SUPPORTED_LANGS } from '@/lib/ai-knowledge';

export const revalidate = 3600;

export async function generateStaticParams() {
  return [{ lang: 'en' }, { lang: 'ar' }];
}

export async function generateMetadata({ params }) {
  const { lang } = await params;
  const isAr = lang === 'ar';
  const url = `${SITE_URL}/${isAr ? 'ar' : 'en'}/portfolio`;

  return {
    title: isAr ? 'أعمالنا ومشاريعنا' : 'Portfolio & Case Studies',
    description: isAr
      ? 'استعرض مشاريع وأعمال شركة أتلا هاب تك (AtlaHub Tech) في تطوير البرمجيات، الإنتاج الإعلامي، التدريب، التسويق الرقمي، والتصميم.'
      : 'Explore AtlaHub Tech (AtlaHub) delivered projects across software development, media production, technical training, digital marketing, and brand design.',
    alternates: {
      canonical: url,
      languages: {
        en: `${SITE_URL}/en/portfolio`,
        ar: `${SITE_URL}/ar/portfolio`,
        'x-default': `${SITE_URL}/en/portfolio`,
      },
    },
    openGraph: {
      type: 'website',
      url,
      siteName: 'AtlaHub Tech',
      title: isAr ? 'أعمال ومشاريع أتلا هاب تك (AtlaHub Tech)' : 'AtlaHub Tech Portfolio & Case Studies',
      description: isAr
        ? 'نماذج حقيقية من أعمال ومشاريع أتلا هاب تك في فلسطين والعالم.'
        : 'Real case studies delivered by AtlaHub Tech across software, media, training, marketing, and design.',
      images: [
        {
          url: `${SITE_URL}/assets/images/AtlaHub_Tech_Logo.png`,
          width: 1200,
          height: 630,
          alt: 'AtlaHub Tech Portfolio',
        },
      ],
    },
  };
}

function StaticPortfolioCard(props) {
  return <PortfolioCard {...props} mounted={false} />;
}

export default async function PortfolioIndexPage({ params }) {
  const { lang } = await params;
  if (!SUPPORTED_LANGS.has(lang)) {
    notFound();
  }
  const isAr = lang === 'ar';
  const pageContent = content[lang] || content.en;
  const portfolio = await getMergedPortfolio(pageContent.portfolio);
  const careers = getCareersContent(lang);

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: isAr ? 'أعمال ومشاريع أتلا هاب تك' : 'AtlaHub Tech Portfolio',
    url: `${SITE_URL}/${lang}/portfolio`,
    description: portfolio.subheadline,
  };

  return (
    <div className="min-h-screen bg-[#09111e] text-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />
      <Navbar
        lang={lang}
        navData={pageContent.nav}
        brandData={pageContent.brand}
        hasActiveCareers={careers.hasActiveJobs}
      />

      <section className="relative overflow-hidden bg-[#09111e] pb-24 pt-32 md:pb-32 md:pt-36">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_12%_18%,rgba(249,115,22,0.22),transparent_22%),radial-gradient(circle_at_84%_10%,rgba(236,72,153,0.18),transparent_18%),radial-gradient(circle_at_76%_76%,rgba(16,185,129,0.18),transparent_18%),radial-gradient(circle_at_18%_80%,rgba(56,189,248,0.18),transparent_20%),linear-gradient(180deg,#09111e_0%,#10203b_52%,#09111e_100%)]" />

        <div className="container relative z-10 mx-auto px-6">
          <div className="mx-auto mb-14 max-w-3xl text-center">
            <p className="mb-5 font-tajawal text-[0.78rem] uppercase tracking-[0.42em] text-slate-200/75">
              {isAr ? 'معرض أعمال أتلا هاب تك (AtlaHub)' : 'AtlaHub Tech Case Studies'}
            </p>
            <h1 className="font-cairo text-4xl font-semibold tracking-tight text-white md:text-6xl">
              {portfolio.headline}
            </h1>
            <p className="mx-auto mt-5 max-w-2xl font-tajawal text-lg leading-8 text-slate-200 md:text-lg">
              {portfolio.subheadline}
            </p>
          </div>

          <div className="columns-1 gap-6 md:columns-2 xl:columns-3">
            {portfolio.list.map((item, index) => (
              <StaticPortfolioCard
                key={item.id}
                item={item}
                href={`/${lang}/portfolio/${item.id}`}
                projectsLabel={portfolio.projectsLabel}
                viewCategory={portfolio.viewCategory}
                videoLabel={portfolio.videoLabel}
                index={index}
              />
            ))}
          </div>

          {/* Lead Conversion CTA */}
          <div className="mt-16 rounded-3xl border border-brand-blue-light/25 bg-white/[0.04] p-8 text-center md:p-12">
            <h2 className="font-cairo text-2xl font-bold text-white md:text-3xl">
              {isAr ? 'هل لديك مشروع أو حاجة تقنية؟ ابدأ معنا اليوم' : 'Ready to Launch Your Project with AtlaHub Tech?'}
            </h2>
            <p className="mx-auto mt-3 max-w-2xl font-tajawal text-base text-slate-300">
              {isAr
                ? 'تواصل معنا الآن عبر واتساب أو نموذج التواصل للحصول على استشارة وتقييم مجاني لمشروعك.'
                : 'Message us on WhatsApp or via our contact page for a free initial consultation and project quote.'}
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-4">
              <a
                href="https://wa.me/972522977790"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3.5 font-cairo text-sm font-bold text-white transition hover:bg-emerald-500"
              >
                <MessageCircle className="h-4 w-4" />
                <span>{isAr ? 'تواصل عبر واتساب الآن' : 'Chat on WhatsApp Now'}</span>
              </a>
              <Link
                href={`/${lang}/contact`}
                className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/5 px-6 py-3.5 font-cairo text-sm font-bold text-white transition hover:bg-white/10"
              >
                <span>{isAr ? 'اطلب عرض سعر' : 'Request a Quote'}</span>
                <ArrowUpRight className="h-4 w-4" />
              </Link>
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
