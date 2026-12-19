import { notFound } from 'next/navigation';
import { SUPPORTED_LANGS } from '@/lib/ai-knowledge';

export default async function LangLayout({ children, params }) {
  const resolvedParams = await params;
  const lang = resolvedParams?.lang;

  if (!SUPPORTED_LANGS.has(lang)) {
    notFound();
  }

  return <div dir={lang === 'ar' ? 'rtl' : 'ltr'}>{children}</div>;
}
