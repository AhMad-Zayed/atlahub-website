'use client';
import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { intent, track } from '@/lib/acquisition.mjs';

export default function AnalyticsTracker() {
  const pathname = usePathname();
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
  return null;
}
