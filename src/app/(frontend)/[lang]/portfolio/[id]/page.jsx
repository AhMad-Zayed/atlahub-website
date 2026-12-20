import { notFound } from 'next/navigation';
import content from '@/data/content.json';
import PortfolioDetailClient from '@/components/Portfolio/PortfolioDetailClient';
import { getMergedPortfolio } from '@/lib/portfolio-content';
import { SITE_URL, SUPPORTED_LANGS } from '@/lib/ai-knowledge';

export const dynamicParams = false;

export function generateStaticParams() {
  return Object.entries(content).flatMap(([lang, pageContent]) =>
    (pageContent?.portfolio?.list || []).map((entry) => ({
      lang,
      id: entry.id,
    })),
  );
}

export async function generateMetadata({ params }) {
  const { lang, id } = await params;
  const locale = SUPPORTED_LANGS.has(lang) ? lang : 'en';
  const pageContent = content[locale] || content.en;
  const portfolio = await getMergedPortfolio(pageContent.portfolio);
  const item = portfolio?.list?.find((entry) => entry.id === id);
  const detail = portfolio?.details?.[id];

  if (!item || !detail) {
    return { title: locale === 'ar' ? 'القسم غير موجود' : 'Portfolio Category Not Found' };
  }

  const url = `${SITE_URL}/${locale}/portfolio/${id}`;
  const title = locale === 'ar' ? `أعمال ${item.title}` : `${item.title} Portfolio`;
  const description = detail.subtitle || item.summary || pageContent.portfolio.subheadline;

  return {
    title,
    description,
    alternates: {
      canonical: url,
      languages: {
        en: `${SITE_URL}/en/portfolio/${id}`,
        ar: `${SITE_URL}/ar/portfolio/${id}`,
        'x-default': `${SITE_URL}/en/portfolio/${id}`,
      },
    },
    openGraph: {
      type: 'website',
      url,
      siteName: 'AtlaHub Tech',
      title: `${title} | AtlaHub Tech`,
      description,
      images: [
        {
          url: `${SITE_URL}/assets/images/AtlaHub_Tech_Logo.png`,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },
  };
}

export default async function PortfolioDetailPage({ params }) {
  const { lang, id } = await params;
  const pageContent = content[lang] || content.en;
  const portfolio = await getMergedPortfolio(pageContent.portfolio);
  const item = portfolio?.list?.find((entry) => entry.id === id);
  const detail = portfolio?.details?.[id];

  if (!item || !detail) {
    notFound();
  }

  const labels = {
    backToPortfolio: lang === 'ar' ? 'العودة إلى الأعمال' : 'Back to Portfolio',
    portfolioLabel: portfolio.headline,
    projectsLabel: portfolio.projectsLabel,
    caseStudyLabel: lang === 'ar' ? 'دراسة حالة' : 'Case Study',
    sectorLabel: lang === 'ar' ? 'القطاع' : 'Sector',
    role: lang === 'ar' ? 'الدور' : 'Role',
    action: lang === 'ar' ? 'التنفيذ' : 'Action',
    result: lang === 'ar' ? 'النتيجة' : 'Result',
    references: lang === 'ar' ? 'المراجع' : 'References',
    playVideo: lang === 'ar' ? 'تشغيل' : 'Play',
    screenings: lang === 'ar' ? 'الإطارات المرئية' : 'Studio Frames',
    visualStack: lang === 'ar' ? 'التسلسل البصري' : 'Visual Stack',
    visualReview: lang === 'ar' ? 'استعراض كامل بدون قص' : 'Full image review with zero crop',
    imageFrames: lang === 'ar' ? 'إطارات' : 'Frames',
    videoLabel: portfolio.videoLabel,
    openMedia: lang === 'ar' ? 'فتح الوسيط' : 'Open media',
    closeGallery: lang === 'ar' ? 'إغلاق المعرض' : 'Close gallery',
    nextMedia: lang === 'ar' ? 'التالي' : 'Next',
    previousMedia: lang === 'ar' ? 'السابق' : 'Previous',
  };

  return <PortfolioDetailClient lang={lang} item={item} detail={detail} labels={labels} />;
}
