'use client';
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { intent, track } from '@/lib/acquisition.mjs';

export default function AnalyticsTracker() {
  const pathname = usePathname();
  const [qa,setQA] = useState('');
  useEffect(() => {
    const confirm = event => setQA(event.detail);
    window.addEventListener('atla_qa_event',confirm);
    return () => window.removeEventListener('atla_qa_event',confirm);
  }, []);
  useEffect(() => {
    const view = () => track('page_view');
    function click(event) {
      const a = event.target.closest?.('a[href]');
      if (!a) return;
      const action = intent(a.href);
      if (action) track(action,a.dataset.service || a.pathname?.split('/services/')[1]);
    }
    view();
    document.addEventListener('click',click,true);
    window.addEventListener('atla_consent_accepted',view);
    return () => {
      document.removeEventListener('click',click,true);
      window.removeEventListener('atla_consent_accepted',view);
    };
  }, [pathname]);
  return qa ? <output className="pointer-events-none fixed start-2 bottom-1 z-40 bg-slate-950 p-1 text-xs text-white">QA · event saved · {qa}</output> : null;
}
