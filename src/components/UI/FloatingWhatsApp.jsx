'use client';

import { chatLink } from '@/lib/offers.mjs';
import { useState } from 'react';
import { usePathname } from 'next/navigation';
import { MessageCircle, X, ShieldAlert, Plane, Code, TrendingUp, MessageSquare, GraduationCap, Server } from 'lucide-react';

export default function FloatingWhatsApp({ lang = 'en' }) {
  const pathname = usePathname() || '';
  const [open, setOpen] = useState(false);

  // Hide on admin & client portals
  if (pathname.includes('/admin') || pathname.includes('/client/')) {
    return null;
  }

  const isAr = pathname.startsWith('/ar') || lang === 'ar';
  const quickActions = [
    ['software-development', Code, 'المواقع والمتاجر والتطبيقات', 'Websites, stores and apps'],
    ['digital-marketing-creative', TrendingUp, 'التسويق الرقمي والمحتوى', 'Digital marketing and content'],
    ['student-services-travel', Plane, 'الدراسة والسفر', 'Study and travel'],
    ['omnichannel', MessageSquare, 'منصة المحادثات', 'Team inbox'],
    ['training', GraduationCap, 'التدريب', 'Training'],
    ['infrastructure', Server, 'الاستضافة والبريد', 'Hosting and email'],
    ['cybersecurity-forensics', ShieldAlert, 'طوارئ الحسابات والابتزاز', 'Urgent account support'],
  ].map(([id,icon,ar,en]) => ({ id, icon, title:isAr ? ar : en,
    accent:id === 'cybersecurity-forensics' ? 'bg-rose-400/15 text-rose-300' : 'bg-cyan-400/15 text-cyan-300' }));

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
          <div className="max-h-[55dvh] overflow-y-auto space-y-2 p-3">
            {quickActions.map((item) => {
              const Icon = item.icon;
              return (
                <a
                  key={item.title}
                  data-service={item.id} href={chatLink(item.id, isAr)}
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
