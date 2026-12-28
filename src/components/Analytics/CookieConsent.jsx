'use client';
import { useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { allowed, forgetVisit, publicPath } from '@/lib/acquisition.mjs';
import { googleAllowed } from '@/lib/google-measurement.mjs';
import { motion, AnimatePresence } from 'framer-motion';

export default function CookieConsent() {
  const [show, setShow] = useState(false);
  const [google,setGoogle] = useState(false);
  const path = usePathname();
  const ar = path?.startsWith('/ar');
  useEffect(() => {
    const open = () => { setGoogle(googleAllowed()); setShow(true); };
    window.addEventListener('atla_preferences',open);
    return () => window.removeEventListener('atla_preferences',open);
  }, []);
  useEffect(() => {
    const consent = document.cookie.split('; ').find(row => row.startsWith('atla_consent='));
    if (!consent && publicPath(path)) {
      const timer = setTimeout(() => setShow(true), 1500);
      return () => clearTimeout(timer);
    }
  }, [path]);

  const handleConsent = (verdict) => {
    const previous = allowed();
    if (verdict !== "accepted") forgetVisit();
    document.cookie = `atla_consent=${verdict}; path=/; max-age=${60 * 60 * 24 * 365}; samesite=lax`;
    document.cookie = 'atla_ga=' + (verdict === 'accepted' && google ? 'accepted' : 'rejected') + '; path=/; max-age=31536000; samesite=lax';
    window.dispatchEvent(new Event('atla_google_change'));
    setShow(false);
    
    if (!previous && verdict === 'accepted') {
      window.dispatchEvent(new Event('atla_consent_accepted'));
    }
  };

  return (
    <AnimatePresence>
      {show && (publicPath(path) || path?.endsWith('/anti-blackmail') || path?.endsWith('/services/cybersecurity-forensics')) && (
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          className="fixed bottom-6 left-1/2 z-[100] w-[calc(100%-32px)] max-w-2xl -translate-x-1/2 p-1"
        >
          <div className="relative overflow-hidden rounded-[1.8rem] border border-white/10 bg-slate-950/90 p-6 shadow-[0_20px_80px_rgba(2,6,23,0.8)] backdrop-blur-2xl">
            <div className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-cyan-400/20 blur-3xl" />
            <div className="relative z-10 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div>
                <h3 className="font-cairo text-lg font-bold text-white">{ar ? 'خصوصيتك' : 'Your privacy'}</h3>
                <p className="mt-1 font-tajawal text-sm leading-6 text-slate-300">
                  {ar ? 'هل تسمح بقياس الزيارات ومصدر الحملة ونقرات التواصل وربطها بطلبك؟ يمكنك التواصل حتى لو رفضت.' : 'May we measure visits, campaigns and contact clicks and link them to your inquiry? You can contact us either way.'}
                </p>
                <label className="mt-3 flex cursor-pointer items-start gap-2 text-sm leading-6 text-slate-200">
                  <input type="checkbox" className="mt-1 h-4 w-4 shrink-0 accent-cyan-400" checked={google} onChange={event=>setGoogle(event.target.checked)} />
                  {ar ? 'اختياري، أوافق أيضاً على مشاركة بيانات استخدام الموقع مع Google Analytics لقياس الزيارات والطلبات.' : 'Optional. Also share site usage with Google Analytics to measure traffic and inquiries.'}
                </label>
                <a className="text-xs text-cyan-200 underline" href={ar ? '/ar/privacy#cookies' : '/en/privacy#cookies'}>{ar ? 'الخصوصية' : 'Privacy'}</a>
              </div>
              <div className="flex shrink-0 flex-wrap gap-3 md:flex-col">
                <button
                  onClick={() => handleConsent('rejected')}
                  className="rounded-full border border-white/10 bg-white/[0.04] px-5 py-2.5 font-tajawal text-sm font-semibold text-slate-300 transition hover:bg-white/10 hover:text-white"
                >
                  {ar ? 'أرفض' : 'Decline'}
                </button>
                <button
                  onClick={() => handleConsent('accepted')}
                  className="rounded-full bg-gradient-to-r from-cyan-400 to-sky-500 px-5 py-2.5 font-tajawal text-sm font-semibold text-slate-950 transition hover:brightness-110"
                >
                  {ar ? 'أوافق' : 'Allow analytics'}
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function PrivacyChoices({ar}) {
  return <button type="button" onClick={()=>window.dispatchEvent(new Event('atla_preferences'))}>
    {ar ? 'إعدادات الخصوصية' : 'Privacy settings'}
  </button>;
}
