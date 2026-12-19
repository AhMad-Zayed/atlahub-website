import Link from 'next/link';

export const metadata = {
  title: '404 — Page Not Found | Atla Hub Tech',
  description: 'The requested page could not be found on Atla Hub Tech. Explore our services, llms.txt, or contact our team.',
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <section className="min-h-screen bg-[#08111d] text-white flex items-center justify-center px-6 py-24">
      <div className="max-w-2xl text-center">
        <p className="font-mono text-sm font-bold uppercase tracking-[0.3em] text-brand-blue-light">
          HTTP 404 — Not Found
        </p>
        <h1 className="mt-4 font-cairo text-4xl font-bold md:text-5xl">
          Page Not Found | الصفحة غير موجودة
        </h1>
        <p className="mt-5 font-tajawal text-base leading-8 text-slate-300">
          The page you requested does not exist on Atla Hub Tech. Use the links below to browse our services,
          contact our 24/7 cybersecurity emergency team, or read our AI knowledge guide.
        </p>

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            href="/en"
            className="rounded-lg bg-gradient-to-r from-brand-blue to-brand-blue-light px-6 py-3 font-cairo text-sm font-bold text-white transition hover:opacity-95"
          >
            English Home
          </Link>
          <Link
            href="/ar"
            className="rounded-lg border border-white/20 bg-white/5 px-6 py-3 font-cairo text-sm font-bold text-white transition hover:bg-white/10"
          >
            الصفحة الرئيسية (عربي)
          </Link>
          <Link
            href="/en/services"
            className="rounded-lg border border-white/20 bg-white/5 px-6 py-3 font-cairo text-sm font-bold text-white transition hover:bg-white/10"
          >
            Services Directory
          </Link>
          <Link
            href="/llms.txt"
            className="rounded-lg border border-brand-blue-light/40 bg-brand-blue/10 px-6 py-3 font-mono text-sm font-semibold text-brand-blue-light transition hover:bg-brand-blue/20"
          >
            /llms.txt
          </Link>
        </div>
      </div>
    </section>
  );
}
