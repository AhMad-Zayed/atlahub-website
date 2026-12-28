import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight, Code, TrendingUp, MessageSquare } from 'lucide-react';

const paths = [
  ['software-development', Code, 'موقع أو متجر', 'Website or store', 'اعرض خدماتك واستقبل الطلبات', 'Show your work and take orders'],
  ['digital-marketing-creative', TrendingUp, 'تسويق رقمي', 'Digital marketing', 'حوّل اهتمام الجمهور إلى استفسارات', 'Turn interest into inquiries'],
  ['omnichannel', MessageSquare, 'إدارة رسائل العملاء', 'Customer inbox', 'اجمع محادثات فريقك في مكان واحد', 'Keep team conversations together'],
];

export default function HomeHero({data,lang}) {
  const ar = lang === 'ar';
  return (
    <section className="relative isolate overflow-hidden bg-slate-950 text-white" id="hero">
      <Image src={data.slides[0].image} alt="" fill priority sizes="100vw" className="object-cover opacity-30" />
      <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/50 to-slate-950/60" />
      <div className="container relative mx-auto max-w-6xl px-5 pb-12 pt-32 md:pb-16 md:pt-44">
        <p className="mb-5 flex items-center gap-3 text-sm font-bold text-cyan-200">
          <span className="h-px w-10 bg-cyan-300" />{ar ? 'أتلا هاب تك  ·  رام الله والقدس' : 'AtlaHub Tech  ·  Ramallah & Jerusalem'}
        </p>
        <h1 className="max-w-4xl font-cairo text-4xl font-extrabold leading-[1.35] tracking-tight md:text-6xl md:leading-[1.25]">{data.slides[0].title}</h1>
        <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-200 md:text-xl">{data.slides[0].description}</p>
        <div className="mt-7 flex flex-wrap gap-3 font-bold">
          <Link href="#contact" className="rounded-full bg-cyan-300 px-6 py-3 text-slate-950 hover:bg-cyan-200">{data.ctaPrimary}</Link>
          <Link href="#portfolio" className="rounded-full border border-white/40 px-6 py-3 hover:bg-white/10">{data.ctaSecondary}</Link>
        </div>
        <nav aria-label={ar ? 'حلول الشركات' : 'Business services'} className="mt-10 grid gap-3 md:grid-cols-3">
          {paths.map(([id,Icon,titleAr,title,lineAr,line]) => (
            <Link key={id} href={`/${lang}/services/${id}`} className="flex items-center gap-3 rounded-2xl border border-white/20 bg-slate-900/90 p-4 hover:border-cyan-300">
              <Icon className="h-6 w-6 shrink-0 text-cyan-300" />
              <span className="flex-1"><strong className="text-lg">{ar ? titleAr : title}</strong>
                <span className="block text-sm text-slate-300">{ar ? lineAr : line}</span>
              </span>
              <ArrowUpRight className="h-5 w-5 text-cyan-200 rtl:-scale-x-100" />
            </Link>
          ))}
        </nav>
        <div className="mt-6 flex flex-wrap gap-x-6 gap-y-3 text-sm font-bold text-slate-200">
          <Link href={`/${lang}/services/student-services-travel`}>{ar ? 'الدراسة والسفر' : 'Study and travel'}</Link>
          <Link href={`/${lang}/pricing`}>{ar ? 'الأسعار والباقات' : 'Pricing'}</Link>
          <Link className="text-rose-200" href={`/${lang}/anti-blackmail`}>{ar ? 'طوارئ الحسابات والابتزاز' : 'Urgent account support'}</Link>
          <Link href={`/${lang}/services`}>{ar ? 'كل الخدمات' : 'All services'}</Link>
        </div>
      </div>
    </section>
  );
}
