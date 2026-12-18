'use client';

import { useRef, useState } from 'react';
import { CheckCircle2, FileText, Lock, Upload, X } from 'lucide-react';
import { toast } from 'sonner';

const MAX_CV_BYTES = 5 * 1024 * 1024;
const ALLOWED_EXTENSIONS = ['.pdf', '.doc', '.docx'];

function isValidCvFile(file) {
  if (!file) return false;
  const lower = file.name.toLowerCase();
  return ALLOWED_EXTENSIONS.some((ext) => lower.endsWith(ext));
}

export default function CareerApplicationForm({ job, lang = 'en', formCopy, labels }) {
  const fileInputRef = useRef(null);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [portfolioUrl, setPortfolioUrl] = useState('');
  const [coverNote, setCoverNote] = useState('');
  const [cvFile, setCvFile] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [status, setStatus] = useState('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const [referenceId, setReferenceId] = useState('');

  if (!job.isActive) {
    return (
      <div
        id="apply"
        className="scroll-mt-28 rounded-2xl border border-slate-200 bg-slate-50 p-8 text-start md:p-10"
      >
        <div className="flex items-start gap-4">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-200 text-slate-600">
            <Lock className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-cairo text-xl font-bold text-slate-900">
              {labels.closedNoticeTitle}
            </h3>
            <p className="mt-2 font-tajawal text-sm leading-7 text-slate-600">
              {labels.closedNoticeBody}
            </p>
          </div>
        </div>
      </div>
    );
  }

  const handleFileSelection = (file) => {
    setErrorMessage('');
    if (!file) return;

    if (!isValidCvFile(file)) {
      setErrorMessage(formCopy.errorFileType);
      return;
    }

    if (file.size > MAX_CV_BYTES) {
      setErrorMessage(formCopy.errorFileSize);
      return;
    }

    setCvFile(file);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setIsDragging(false);
    const dropped = event.dataTransfer?.files?.[0];
    if (dropped) handleFileSelection(dropped);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setErrorMessage('');

    if (!cvFile) {
      setErrorMessage(formCopy.errorFileType);
      return;
    }

    setStatus('submitting');

    try {
      const payload = new FormData();
      payload.append('jobSlug', job.slug);
      payload.append('lang', lang);
      payload.append('fullName', fullName.trim());
      payload.append('email', email.trim());
      payload.append('phone', phone.trim());
      payload.append('portfolioUrl', portfolioUrl.trim());
      payload.append('coverNote', coverNote.trim());
      payload.append('cv', cvFile);

      const response = await fetch('/api/careers/apply', {
        method: 'POST',
        body: payload,
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        const msg = data.message || formCopy.errorGeneric;
        setErrorMessage(msg);
        setStatus('idle');
        toast.error(msg);
        return;
      }

      setReferenceId(data.referenceId || '');
      setStatus('success');
      toast.success(formCopy.successTitle);
    } catch {
      setErrorMessage(formCopy.errorGeneric);
      setStatus('idle');
      toast.error(formCopy.errorGeneric);
    }
  };

  if (status === 'success') {
    return (
      <div
        id="apply"
        className="scroll-mt-28 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-8 text-start md:p-10"
      >
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <div className="space-y-2">
            <h3 className="font-cairo text-2xl font-bold text-slate-900">
              {formCopy.successTitle}
            </h3>
            <p className="font-tajawal text-base leading-7 text-slate-700">
              {formCopy.successBody}
            </p>
            {referenceId ? (
              <div className="mt-4 inline-flex items-center gap-2 rounded-lg border border-emerald-200 bg-white px-4 py-2 text-sm">
                <span className="font-semibold text-slate-500">{formCopy.referenceLabel}:</span>
                <span className="font-mono font-bold text-slate-900">{referenceId}</span>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    );
  }

  return (
    <section
      id="apply"
      className="scroll-mt-28 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 md:p-10"
    >
      <div className="border-b border-slate-100 pb-6 text-start">
        <p className="font-tajawal text-xs font-bold uppercase tracking-[0.2em] text-brand-blue">
          {formCopy.eyebrow}
        </p>
        <h2 className="mt-2 font-cairo text-2xl font-bold text-slate-900 md:text-3xl">
          {formCopy.headline}
        </h2>
        <p className="mt-2 font-tajawal text-sm leading-7 text-slate-600 md:text-base">
          {formCopy.subheadline}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mt-8 space-y-6 text-start">
        <div className="grid gap-6 md:grid-cols-2">
          <div>
            <label
              htmlFor="career-full-name"
              className="mb-2 block font-cairo text-sm font-bold text-slate-800"
            >
              {formCopy.fullName} <span className="text-red-500">*</span>
            </label>
            <input
              id="career-full-name"
              type="text"
              required
              autoComplete="name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder={formCopy.fullNamePlaceholder}
              className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-start font-tajawal text-sm text-slate-900 placeholder-slate-400 outline-none transition focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/15"
            />
          </div>

          <div>
            <label
              htmlFor="career-email"
              className="mb-2 block font-cairo text-sm font-bold text-slate-800"
            >
              {formCopy.email} <span className="text-red-500">*</span>
            </label>
            <input
              id="career-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={formCopy.emailPlaceholder}
              className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-start font-tajawal text-sm text-slate-900 placeholder-slate-400 outline-none transition focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/15"
            />
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <div>
            <label
              htmlFor="career-phone"
              className="mb-2 block font-cairo text-sm font-bold text-slate-800"
            >
              {formCopy.phone} <span className="text-red-500">*</span>
            </label>
            <input
              id="career-phone"
              type="tel"
              required
              autoComplete="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder={formCopy.phonePlaceholder}
              className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-start font-tajawal text-sm text-slate-900 placeholder-slate-400 outline-none transition focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/15"
            />
          </div>

          <div>
            <label
              htmlFor="career-portfolio"
              className="mb-2 block font-cairo text-sm font-bold text-slate-800"
            >
              {formCopy.portfolioUrl}
            </label>
            <input
              id="career-portfolio"
              type="url"
              value={portfolioUrl}
              onChange={(e) => setPortfolioUrl(e.target.value)}
              placeholder={formCopy.portfolioPlaceholder}
              className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-start font-tajawal text-sm text-slate-900 placeholder-slate-400 outline-none transition focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/15"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="career-cv"
            className="mb-2 block font-cairo text-sm font-bold text-slate-800"
          >
            {formCopy.cvLabel} <span className="text-red-500">*</span>
          </label>
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                fileInputRef.current?.click();
              }
            }}
            className={`cursor-pointer rounded-xl border-2 border-dashed p-6 transition ${
              isDragging
                ? 'border-brand-blue bg-brand-blue/5'
                : cvFile
                  ? 'border-emerald-300 bg-emerald-50/40'
                  : 'border-slate-300 bg-slate-50/70 hover:border-brand-blue/60 hover:bg-slate-50'
            }`}
          >
            <input
              ref={fileInputRef}
              id="career-cv"
              type="file"
              accept=".pdf,.doc,.docx"
              onChange={(e) => handleFileSelection(e.target.files?.[0])}
              className="sr-only"
            />

            {cvFile ? (
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700">
                    <FileText className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
                      {formCopy.cvSelected}
                    </p>
                    <p className="truncate font-tajawal text-sm font-semibold text-slate-900">
                      {cvFile.name}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setCvFile(null);
                    if (fileInputRef.current) fileInputRef.current.value = '';
                  }}
                  aria-label="Remove file"
                  className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-200 hover:text-slate-900"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-2 text-center">
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-brand-blue/10 text-brand-blue">
                  <Upload className="h-5 w-5" />
                </div>
                <p className="mt-3 font-tajawal text-sm font-semibold text-slate-800">
                  {formCopy.cvDropHint}
                </p>
                <p className="mt-1 font-tajawal text-xs text-slate-500">PDF, DOC, DOCX · ≤ 5MB</p>
              </div>
            )}
          </div>
        </div>

        <div>
          <label
            htmlFor="career-cover-note"
            className="mb-2 block font-cairo text-sm font-bold text-slate-800"
          >
            {formCopy.coverNote}
          </label>
          <textarea
            id="career-cover-note"
            rows={4}
            value={coverNote}
            onChange={(e) => setCoverNote(e.target.value)}
            placeholder={formCopy.coverNotePlaceholder}
            className="w-full resize-y rounded-lg border border-slate-300 bg-white px-4 py-3 text-start font-tajawal text-sm text-slate-900 placeholder-slate-400 outline-none transition focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/15"
          />
        </div>

        {errorMessage ? (
          <div
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 font-tajawal text-sm font-semibold text-red-700"
          >
            {errorMessage}
          </div>
        ) : null}

        <div className="flex flex-col items-start justify-between gap-4 border-t border-slate-100 pt-6 sm:flex-row sm:items-center">
          <div className="space-y-1">
            <p className="font-tajawal text-xs leading-6 text-slate-500">
              {job.applicationNote}
            </p>
            {job.applyEmail ? (
              <p className="font-tajawal text-xs text-slate-500">
                {lang === 'ar' ? 'أو أرسل مباشرة إلى: ' : 'Or email directly: '}
                <a
                  href={`mailto:${job.applyEmail}?subject=${encodeURIComponent(
                    lang === 'ar'
                      ? `طلب توظيف — ${job.title} (${job.referenceCode})`
                      : `Job Application — ${job.title} (${job.referenceCode})`
                  )}`}
                  className="font-semibold text-brand-blue hover:underline"
                >
                  {job.applyEmail}
                </a>
              </p>
            ) : null}
          </div>
          <button
            type="submit"
            disabled={status === 'submitting'}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-brand-blue to-brand-blue-light px-7 py-3.5 font-cairo text-sm font-bold text-white shadow-md shadow-brand-blue/20 transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-65"
          >
            {status === 'submitting' ? (
              <>
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                <span>{formCopy.submitting}</span>
              </>
            ) : (
              <span>{formCopy.submit}</span>
            )}
          </button>
        </div>
      </form>
    </section>
  );
}
