'use client';

import { useState } from 'react';
import { Check, Share2 } from 'lucide-react';
import { toast } from 'sonner';

export default function ShareRoleButton({ label, copiedLabel, variant = 'light' }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      const url = typeof window !== 'undefined' ? window.location.href : '';
      if (!url) return;
      await navigator.clipboard.writeText(url);
      setCopied(true);
      toast.success(copiedLabel);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      toast.error(copiedLabel);
    }
  };

  const styles =
    variant === 'dark'
      ? 'border-white/20 bg-white/[0.06] text-white hover:bg-white/[0.12]'
      : 'border-slate-300 bg-white text-slate-700 hover:border-brand-blue hover:text-brand-blue';

  return (
    <button
      type="button"
      onClick={handleCopy}
      className={`inline-flex items-center justify-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-semibold transition-colors duration-200 ${styles}`}
    >
      {copied ? <Check className="h-4 w-4 text-emerald-500" /> : <Share2 className="h-4 w-4" />}
      <span>{label}</span>
    </button>
  );
}
