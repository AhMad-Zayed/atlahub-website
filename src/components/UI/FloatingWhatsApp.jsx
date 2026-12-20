'use client';

import { useState } from 'react';
import { usePathname } from 'next/navigation';
import { MessageCircle, X, ShieldAlert, Plane, Code } from 'lucide-react';

export default function FloatingWhatsApp({ lang = 'en' }) {
  const pathname = usePathname() || '';
  const [open, setOpen] = useState(false);

  // Hide on admin & client portals
  if (pathname.includes('/admin') || pathname.includes('/client/')) {
    return null;
  }

  const isAr = pathname.startsWith('/ar') || lang === 'ar';
  const whatsappNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '972522977790';

  const quickActions = isAr
    ? [
        {
          icon: ShieldAlert,
          accent: 'text-rose-400 bg-rose-500/15',
          title: 'طوارئ ابتزاز إلكتروني / سرقة حساب (سري 24/7)',
          msg: 'مرحباً أتلا هاب تك، لدي حالة طارئة وسرية (ابتزاز إلكتروني أو سرقة واتساب/فيسبوك) وأحتاج مساعدة فورية.',
        },
        {
          icon: Plane,
          accent: 'text-sky-400 bg-sky-500/15',
          title: 'خدمات طلابية، منح، قبولات جامعية، فيزا وحجز طيران',
          msg: 'مرحباً أتلا هاب تك، أريد الاستفسار عن الخدمات الطلابية والمنح والقبولات الجامعية والفيزا وحجز الطيران.',
        },
        {
          icon: Code,
          accent: 'text-emerald-400 bg-emerald-500/15',
          title: 'برمجيات، منصة Omnichannel، تسويق أو تدريب',
          msg: 'مرحباً أتلا هاب تك، أريد الاستفسار عن خدمات البرمجة / منصة التواصل الموحدة / التسويق الرقمي.',
        },
      ]
    : [
        {
          icon: ShieldAlert,
          accent: 'text-rose-400 bg-rose-500/15',
          title: '24/7 Cyber Blackmail / Hacked Account Emergency',
          msg: 'Hello Atla Hub Tech, I have an urgent confidential cybersecurity emergency (blackmail or stolen WhatsApp/Facebook) and need immediate help.',
        },
        {
          icon: Plane,
          accent: 'text-sky-400 bg-sky-500/15',
          title: 'Student Admissions, Scholarships, Visa & Flights',
          msg: 'Hello Atla Hub Tech, I would like to inquire about international university admissions, scholarships, visa services, and flight booking.',
        },
        {
          icon: Code,
          accent: 'text-emerald-400 bg-emerald-500/15',
          title: 'Software, Meta Omnichannel, Marketing or Training',
          msg: 'Hello Atla Hub Tech, I would like to discuss a software, Omnichannel WhatsApp API, digital marketing, or training inquiry.',
        },
      ];

  return (
    <div className="fixed bottom-5 end-5 z-50 flex flex-col items-end gap-3 font-tajawal">
      {open ? (
        <div
          dir={isAr ? 'rtl' : 'ltr'}
          className="w-80 max-w-[calc(100vw-2.5rem)] overflow-hidden rounded-2xl border border-white/15 bg-[#0b1526] text-white shadow-2xl"
        >
          <div className="flex items-center justify-between border-b border-white/10 bg-emerald-600/20 px-4 py-3">
            <div className="text-start">
              <p className="font-cairo text-sm font-bold text-white">
                {isAr ? 'تواصل مباشر 24/7 — أتلا هاب تك' : 'Direct 24/7 Support — Atla Hub Tech'}
              </p>
              <p className="text-xs text-emerald-200">
                {isAr ? 'اختر نوع طلبك لبدء المحادثة فوراً' : 'Choose your need to start chatting instantly'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close WhatsApp menu"
              className="rounded-lg p-1 text-slate-300 hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="space-y-2 p-3">
            {quickActions.map((item) => {
              const Icon = item.icon;
              return (
                <a
                  key={item.title}
                  href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(item.msg)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-3 text-start transition hover:border-emerald-400/40 hover:bg-white/[0.07]"
                >
                  <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${item.accent}`}>
                    <Icon className="h-4 w-4" />
                  </div>
                  <span className="text-xs font-semibold leading-5 text-slate-100">{item.title}</span>
                </a>
              );
            })}
          </div>
        </div>
      ) : null}

      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={isAr ? 'تواصل فوري عبر واتساب 24/7' : '24/7 WhatsApp Support'}
        className="inline-flex items-center gap-2.5 rounded-full bg-emerald-600 px-5 py-3.5 font-cairo text-sm font-bold text-white shadow-xl shadow-emerald-600/30 transition hover:scale-105 hover:bg-emerald-500"
      >
        <MessageCircle className="h-5 w-5" />
        <span>{isAr ? 'واتساب مباشر 24/7' : 'WhatsApp 24/7'}</span>
      </button>
    </div>
  );
}
