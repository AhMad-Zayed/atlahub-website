'use client';

import { useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, FileText, Lock, Shield, Upload, X } from 'lucide-react';
import { toast } from 'sonner';

const MAX_CV_BYTES = 5 * 1024 * 1024;
const ALLOWED_EXTENSIONS = ['.pdf', '.doc', '.docx'];
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function isValidCvFile(file) {
  if (!file) return false;
  const lower = file.name.toLowerCase();
  return ALLOWED_EXTENSIONS.some((ext) => lower.endsWith(ext));
}

function isValidHttpUrl(value) {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function containsValidUrl(text = '') {
  const tokens = String(text)
    .split(/[\s,;\n]+/)
    .map((item) => item.trim())
    .filter(Boolean);
  return tokens.some((token) => isValidHttpUrl(token));
}

function FieldError({ id, message }) {
  if (!message) return null;
  return (
    <p id={id} role="alert" className="mt-1.5 flex items-center gap-1.5 font-tajawal text-xs font-semibold text-red-600">
      <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{message}</span>
    </p>
  );
}

export default function CareerApplicationForm({ job, lang = 'en', formCopy, labels }) {
  const fileInputRef = useRef(null);
  const formTopRef = useRef(null);
  const isAr = lang === 'ar';

  const [values, setValues] = useState({
    fullName: '',
    email: '',
    phone: '',
    linkedinUrl: '',
    academicQualification: '',
    yearsOfExperience: '',
    portfolioUrl: '',
    aiVideoLinks: '',
    aiToolsUsed: '',
    paidAdsExperience: '',
    campaignResults: '',
    expectedSalary: '',
    earliestStartDate: '',
  });
  const [cvFile, setCvFile] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [status, setStatus] = useState('idle');
  const [referenceId, setReferenceId] = useState('');

  if (!job.isActive) {
    return (
      <section
        id="apply"
        className="scroll-mt-28 rounded-xl border border-slate-200 bg-white p-8 text-start"
      >
        <div className="flex items-start gap-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
            <Lock className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="font-cairo text-xl font-bold text-slate-900">
              {labels.closedNoticeTitle}
            </h2>
            <p className="mt-2 font-tajawal text-sm leading-7 text-slate-600">
              {labels.closedNoticeBody}
            </p>
          </div>
        </div>
      </section>
    );
  }

  const updateField = (name, value) => {
    setValues((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  };

  const handleFileSelection = (file) => {
    setFieldErrors((prev) => {
      const next = { ...prev };
      delete next.cv;
      return next;
    });
    if (!file) return;

    if (!isValidCvFile(file)) {
      setFieldErrors((prev) => ({ ...prev, cv: formCopy.errorFileType }));
      return;
    }

    if (file.size > MAX_CV_BYTES) {
      setFieldErrors((prev) => ({ ...prev, cv: formCopy.errorFileSize }));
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

  const validateClient = () => {
    const errors = {};
    const required = formCopy.errorRequired;

    if (!values.fullName.trim()) errors.fullName = required;
    if (!values.email.trim()) {
      errors.email = required;
    } else if (!EMAIL_REGEX.test(values.email.trim())) {
      errors.email = formCopy.errorEmail;
    }
    if (!values.phone.trim()) errors.phone = required;
    if (!values.academicQualification.trim()) errors.academicQualification = required;

    const yearsNum = Number(values.yearsOfExperience);
    if (!values.yearsOfExperience.trim()) {
      errors.yearsOfExperience = required;
    } else if (Number.isNaN(yearsNum) || yearsNum < 0 || yearsNum > 50) {
      errors.yearsOfExperience = formCopy.errorNumber;
    }

    if (!cvFile) {
      errors.cv = formCopy.errorFileMissing;
    } else if (!isValidCvFile(cvFile)) {
      errors.cv = formCopy.errorFileType;
    } else if (cvFile.size > MAX_CV_BYTES) {
      errors.cv = formCopy.errorFileSize;
    }

    if (!values.portfolioUrl.trim()) {
      errors.portfolioUrl = required;
    } else if (!containsValidUrl(values.portfolioUrl)) {
      errors.portfolioUrl = formCopy.errorUrl;
    }

    if (!values.aiVideoLinks.trim()) {
      errors.aiVideoLinks = required;
    } else if (!containsValidUrl(values.aiVideoLinks)) {
      errors.aiVideoLinks = formCopy.errorUrl;
    }

    if (!values.aiToolsUsed.trim()) errors.aiToolsUsed = required;
    if (!values.paidAdsExperience.trim()) errors.paidAdsExperience = required;
    if (!values.campaignResults.trim()) errors.campaignResults = required;
    if (!values.expectedSalary.trim()) errors.expectedSalary = required;
    if (!values.earliestStartDate.trim()) errors.earliestStartDate = required;

    if (values.linkedinUrl.trim() && !isValidHttpUrl(values.linkedinUrl.trim())) {
      errors.linkedinUrl = formCopy.errorOptionalUrl;
    }

    return errors;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError('');

    const clientErrors = validateClient();
    if (Object.keys(clientErrors).length > 0) {
      setFieldErrors(clientErrors);
      setFormError(formCopy.errorGeneric);
      formTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }

    setFieldErrors({});
    setStatus('submitting');

    try {
      const payload = new FormData();
      payload.append('jobSlug', job.slug);
      payload.append('lang', lang);
      Object.entries(values).forEach(([key, val]) => {
        payload.append(key, val.trim());
      });
      payload.append('cv', cvFile);

      const response = await fetch('/api/careers/apply', {
        method: 'POST',
        body: payload,
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        if (data.fieldErrors && typeof data.fieldErrors === 'object') {
          setFieldErrors(data.fieldErrors);
        }
        const msg = data.message || formCopy.errorGeneric;
        setFormError(msg);
        setStatus('idle');
        toast.error(msg);
        formTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }

      setReferenceId(data.referenceId || '');
      setStatus('success');
      toast.success(formCopy.successTitle);
      formTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } catch {
      setFormError(formCopy.errorGeneric);
      setStatus('idle');
      toast.error(formCopy.errorGeneric);
    }
  };

  const inputClass = (fieldName) =>
    `w-full rounded-lg border bg-white px-3.5 py-2.5 text-start font-tajawal text-sm text-slate-900 placeholder-slate-400 outline-none transition focus:ring-2 ${
      fieldErrors[fieldName]
        ? 'border-red-400 focus:border-red-500 focus:ring-red-100'
        : 'border-slate-300 focus:border-brand-blue focus:ring-brand-blue/15'
    }`;

  if (status === 'success') {
    return (
      <section
        id="apply"
        ref={formTopRef}
        className="scroll-mt-28 rounded-xl border border-emerald-200 bg-emerald-50/70 p-8 text-start md:p-10"
      >
        <div className="flex items-start gap-4">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-emerald-600 text-white">
            <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
          </div>
          <div className="space-y-3">
            <h2 className="font-cairo text-2xl font-bold text-slate-900">
              {formCopy.successTitle}
            </h2>
            <p className="font-tajawal text-sm leading-7 text-slate-700 md:text-base">
              {formCopy.successBody}
            </p>
            {referenceId ? (
              <div className="inline-flex items-center gap-2.5 rounded-lg border border-emerald-200 bg-white px-4 py-2 text-sm">
                <span className="font-tajawal font-semibold text-slate-600">
                  {formCopy.referenceLabel}:
                </span>
                <span dir="ltr" className="font-mono font-bold text-slate-900">
                  {referenceId}
                </span>
              </div>
            ) : null}
          </div>
        </div>
      </section>
    );
  }

  const emailSubject = encodeURIComponent(
    isAr
      ? `طلب توظيف — ${job.title} (${job.referenceCode})`
      : `Job Application — ${job.title} (${job.referenceCode})`
  );

  return (
    <section
      id="apply"
      ref={formTopRef}
      className="scroll-mt-28 rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 md:p-10"
    >
      <div className="border-b border-slate-200 pb-6 text-start">
        <p className="font-tajawal text-xs font-bold tracking-wider text-brand-blue">
          {formCopy.eyebrow}
        </p>
        <h2 className="mt-1.5 font-cairo text-2xl font-bold text-slate-900">
          {formCopy.headline}
        </h2>
        <p className="mt-2 font-tajawal text-sm leading-7 text-slate-600">
          {formCopy.subheadline}
        </p>
      </div>

      {formError ? (
        <div
          role="alert"
          className="mt-6 flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-start font-tajawal text-sm text-red-700"
        >
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          <div>
            <p className="font-semibold">{formError}</p>
          </div>
        </div>
      ) : null}

      <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-10 text-start">
        {/* Group 1: Applicant Information */}
        <fieldset className="space-y-5">
          <legend className="w-full border-b border-slate-100 pb-2.5 font-cairo text-base font-bold text-slate-900">
            {formCopy.sections.personal}
          </legend>

          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <label htmlFor="career-fullName" className="mb-1.5 block font-cairo text-sm font-semibold text-slate-800">
                {formCopy.fullName} <span className="text-red-600">*</span>
              </label>
              <input
                id="career-fullName"
                name="fullName"
                type="text"
                required
                autoComplete="name"
                value={values.fullName}
                onChange={(e) => updateField('fullName', e.target.value)}
                placeholder={formCopy.fullNamePlaceholder}
                aria-invalid={Boolean(fieldErrors.fullName)}
                aria-describedby={fieldErrors.fullName ? 'err-fullName' : undefined}
                className={inputClass('fullName')}
              />
              <FieldError id="err-fullName" message={fieldErrors.fullName} />
            </div>

            <div>
              <label htmlFor="career-email" className="mb-1.5 block font-cairo text-sm font-semibold text-slate-800">
                {formCopy.email} <span className="text-red-600">*</span>
              </label>
              <input
                id="career-email"
                name="email"
                type="email"
                dir="ltr"
                required
                autoComplete="email"
                value={values.email}
                onChange={(e) => updateField('email', e.target.value)}
                placeholder={formCopy.emailPlaceholder}
                aria-invalid={Boolean(fieldErrors.email)}
                aria-describedby={fieldErrors.email ? 'err-email' : undefined}
                className={inputClass('email')}
              />
              <FieldError id="err-email" message={fieldErrors.email} />
            </div>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <label htmlFor="career-phone" className="mb-1.5 block font-cairo text-sm font-semibold text-slate-800">
                {formCopy.phone} <span className="text-red-600">*</span>
              </label>
              <input
                id="career-phone"
                name="phone"
                type="tel"
                dir="ltr"
                required
                autoComplete="tel"
                value={values.phone}
                onChange={(e) => updateField('phone', e.target.value)}
                placeholder={formCopy.phonePlaceholder}
                aria-invalid={Boolean(fieldErrors.phone)}
                aria-describedby={fieldErrors.phone ? 'err-phone' : undefined}
                className={inputClass('phone')}
              />
              <FieldError id="err-phone" message={fieldErrors.phone} />
            </div>

            <div>
              <label htmlFor="career-linkedinUrl" className="mb-1.5 block font-cairo text-sm font-semibold text-slate-800">
                {formCopy.linkedinUrl}
              </label>
              <input
                id="career-linkedinUrl"
                name="linkedinUrl"
                type="url"
                dir="ltr"
                value={values.linkedinUrl}
                onChange={(e) => updateField('linkedinUrl', e.target.value)}
                placeholder={formCopy.linkedinPlaceholder}
                aria-invalid={Boolean(fieldErrors.linkedinUrl)}
                aria-describedby={fieldErrors.linkedinUrl ? 'err-linkedinUrl' : undefined}
                className={inputClass('linkedinUrl')}
              />
              <FieldError id="err-linkedinUrl" message={fieldErrors.linkedinUrl} />
            </div>
          </div>
        </fieldset>

        {/* Group 2: Academic Background & Experience */}
        <fieldset className="space-y-5">
          <legend className="w-full border-b border-slate-100 pb-2.5 font-cairo text-base font-bold text-slate-900">
            {formCopy.sections.experience}
          </legend>

          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <label htmlFor="career-academicQualification" className="mb-1.5 block font-cairo text-sm font-semibold text-slate-800">
                {formCopy.academicQualification} <span className="text-red-600">*</span>
              </label>
              <input
                id="career-academicQualification"
                name="academicQualification"
                type="text"
                required
                value={values.academicQualification}
                onChange={(e) => updateField('academicQualification', e.target.value)}
                placeholder={formCopy.academicQualificationPlaceholder}
                aria-invalid={Boolean(fieldErrors.academicQualification)}
                aria-describedby={fieldErrors.academicQualification ? 'err-academicQualification' : undefined}
                className={inputClass('academicQualification')}
              />
              <FieldError id="err-academicQualification" message={fieldErrors.academicQualification} />
            </div>

            <div>
              <label htmlFor="career-yearsOfExperience" className="mb-1.5 block font-cairo text-sm font-semibold text-slate-800">
                {formCopy.yearsOfExperience} <span className="text-red-600">*</span>
              </label>
              <input
                id="career-yearsOfExperience"
                name="yearsOfExperience"
                type="number"
                dir="ltr"
                inputMode="decimal"
                step="0.5"
                min="0"
                max="50"
                required
                value={values.yearsOfExperience}
                onChange={(e) => updateField('yearsOfExperience', e.target.value)}
                placeholder={formCopy.yearsOfExperiencePlaceholder}
                aria-invalid={Boolean(fieldErrors.yearsOfExperience)}
                aria-describedby={fieldErrors.yearsOfExperience ? 'err-yearsOfExperience' : 'hint-yearsOfExperience'}
                className={inputClass('yearsOfExperience')}
              />
              <p id="hint-yearsOfExperience" className="mt-1 font-tajawal text-xs text-slate-500">
                {formCopy.yearsOfExperienceHint}
              </p>
              <FieldError id="err-yearsOfExperience" message={fieldErrors.yearsOfExperience} />
            </div>
          </div>

          {/* CV Upload */}
          <div>
            <label htmlFor="career-cv" className="mb-1.5 block font-cairo text-sm font-semibold text-slate-800">
              {formCopy.cvLabel} <span className="text-red-600">*</span>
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
              aria-describedby={fieldErrors.cv ? 'err-cv' : undefined}
              className={`cursor-pointer rounded-lg border-2 border-dashed p-5 transition ${
                fieldErrors.cv
                  ? 'border-red-300 bg-red-50/40'
                  : isDragging
                    ? 'border-brand-blue bg-brand-blue/5'
                    : cvFile
                      ? 'border-emerald-300 bg-emerald-50/40'
                      : 'border-slate-300 bg-slate-50/60 hover:border-brand-blue/60 hover:bg-slate-50'
              }`}
            >
              <input
                ref={fileInputRef}
                id="career-cv"
                name="cv"
                type="file"
                accept=".pdf,.doc,.docx"
                onChange={(e) => handleFileSelection(e.target.files?.[0])}
                className="sr-only"
              />

              {cvFile ? (
                <div className="flex items-center justify-between gap-4">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700">
                      <FileText className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-tajawal text-xs font-semibold text-emerald-700">
                        {formCopy.cvSelected}
                      </p>
                      <p dir="ltr" className="truncate font-tajawal text-sm font-semibold text-slate-900">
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
                    aria-label={isAr ? 'إزالة الملف' : 'Remove file'}
                    className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-200 hover:text-slate-900"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-2 text-center">
                  <Upload className="h-5 w-5 text-brand-blue" aria-hidden="true" />
                  <p className="mt-2 font-tajawal text-sm font-semibold text-slate-800">
                    {formCopy.cvDropHint}
                  </p>
                  <p dir="ltr" className="mt-0.5 font-tajawal text-xs text-slate-500">
                    PDF, DOC, DOCX · Max 5MB
                  </p>
                </div>
              )}
            </div>
            <FieldError id="err-cv" message={fieldErrors.cv} />
          </div>
        </fieldset>

        {/* Group 3: Work Samples, AI Videos & Paid Advertising */}
        <fieldset className="space-y-5">
          <legend className="w-full border-b border-slate-100 pb-2.5 font-cairo text-base font-bold text-slate-900">
            {formCopy.sections.portfolio}
          </legend>

          <div>
            <label htmlFor="career-portfolioUrl" className="mb-1.5 block font-cairo text-sm font-semibold text-slate-800">
              {formCopy.portfolioUrl} <span className="text-red-600">*</span>
            </label>
            <textarea
              id="career-portfolioUrl"
              name="portfolioUrl"
              rows={2}
              dir="ltr"
              required
              value={values.portfolioUrl}
              onChange={(e) => updateField('portfolioUrl', e.target.value)}
              placeholder={formCopy.portfolioPlaceholder}
              aria-invalid={Boolean(fieldErrors.portfolioUrl)}
              aria-describedby={fieldErrors.portfolioUrl ? 'err-portfolioUrl' : undefined}
              className={inputClass('portfolioUrl')}
            />
            <FieldError id="err-portfolioUrl" message={fieldErrors.portfolioUrl} />
          </div>

          <div>
            <label htmlFor="career-aiVideoLinks" className="mb-1.5 block font-cairo text-sm font-semibold text-slate-800">
              {formCopy.aiVideoLinks} <span className="text-red-600">*</span>
            </label>
            <textarea
              id="career-aiVideoLinks"
              name="aiVideoLinks"
              rows={2}
              dir="ltr"
              required
              value={values.aiVideoLinks}
              onChange={(e) => updateField('aiVideoLinks', e.target.value)}
              placeholder={formCopy.aiVideoLinksPlaceholder}
              aria-invalid={Boolean(fieldErrors.aiVideoLinks)}
              aria-describedby={fieldErrors.aiVideoLinks ? 'err-aiVideoLinks' : undefined}
              className={inputClass('aiVideoLinks')}
            />
            <FieldError id="err-aiVideoLinks" message={fieldErrors.aiVideoLinks} />
          </div>

          <div>
            <label htmlFor="career-aiToolsUsed" className="mb-1.5 block font-cairo text-sm font-semibold text-slate-800">
              {formCopy.aiToolsUsed} <span className="text-red-600">*</span>
            </label>
            <input
              id="career-aiToolsUsed"
              name="aiToolsUsed"
              type="text"
              required
              value={values.aiToolsUsed}
              onChange={(e) => updateField('aiToolsUsed', e.target.value)}
              placeholder={formCopy.aiToolsUsedPlaceholder}
              aria-invalid={Boolean(fieldErrors.aiToolsUsed)}
              aria-describedby={fieldErrors.aiToolsUsed ? 'err-aiToolsUsed' : undefined}
              className={inputClass('aiToolsUsed')}
            />
            <FieldError id="err-aiToolsUsed" message={fieldErrors.aiToolsUsed} />
          </div>

          <div>
            <label htmlFor="career-paidAdsExperience" className="mb-1.5 block font-cairo text-sm font-semibold text-slate-800">
              {formCopy.paidAdsExperience} <span className="text-red-600">*</span>
            </label>
            <textarea
              id="career-paidAdsExperience"
              name="paidAdsExperience"
              rows={3}
              required
              value={values.paidAdsExperience}
              onChange={(e) => updateField('paidAdsExperience', e.target.value)}
              placeholder={formCopy.paidAdsExperiencePlaceholder}
              aria-invalid={Boolean(fieldErrors.paidAdsExperience)}
              aria-describedby={fieldErrors.paidAdsExperience ? 'err-paidAdsExperience' : undefined}
              className={inputClass('paidAdsExperience')}
            />
            <FieldError id="err-paidAdsExperience" message={fieldErrors.paidAdsExperience} />
          </div>

          <div>
            <label htmlFor="career-campaignResults" className="mb-1.5 block font-cairo text-sm font-semibold text-slate-800">
              {formCopy.campaignResults} <span className="text-red-600">*</span>
            </label>
            <textarea
              id="career-campaignResults"
              name="campaignResults"
              rows={4}
              required
              value={values.campaignResults}
              onChange={(e) => updateField('campaignResults', e.target.value)}
              placeholder={formCopy.campaignResultsPlaceholder}
              aria-invalid={Boolean(fieldErrors.campaignResults)}
              aria-describedby={fieldErrors.campaignResults ? 'err-campaignResults' : 'hint-campaignResults'}
              className={inputClass('campaignResults')}
            />
            <p id="hint-campaignResults" className="mt-1 font-tajawal text-xs text-slate-500">
              {formCopy.campaignConfidentialityHint}
            </p>
            <FieldError id="err-campaignResults" message={fieldErrors.campaignResults} />
          </div>
        </fieldset>

        {/* Group 4: Compensation & Availability */}
        <fieldset className="space-y-5">
          <legend className="w-full border-b border-slate-100 pb-2.5 font-cairo text-base font-bold text-slate-900">
            {formCopy.sections.terms}
          </legend>

          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <label htmlFor="career-expectedSalary" className="mb-1.5 block font-cairo text-sm font-semibold text-slate-800">
                {formCopy.expectedSalary} <span className="text-red-600">*</span>
              </label>
              <input
                id="career-expectedSalary"
                name="expectedSalary"
                type="text"
                required
                value={values.expectedSalary}
                onChange={(e) => updateField('expectedSalary', e.target.value)}
                placeholder={formCopy.expectedSalaryPlaceholder}
                aria-invalid={Boolean(fieldErrors.expectedSalary)}
                aria-describedby={fieldErrors.expectedSalary ? 'err-expectedSalary' : undefined}
                className={inputClass('expectedSalary')}
              />
              <FieldError id="err-expectedSalary" message={fieldErrors.expectedSalary} />
            </div>

            <div>
              <label htmlFor="career-earliestStartDate" className="mb-1.5 block font-cairo text-sm font-semibold text-slate-800">
                {formCopy.earliestStartDate} <span className="text-red-600">*</span>
              </label>
              <input
                id="career-earliestStartDate"
                name="earliestStartDate"
                type="date"
                dir="ltr"
                required
                value={values.earliestStartDate}
                onChange={(e) => updateField('earliestStartDate', e.target.value)}
                aria-invalid={Boolean(fieldErrors.earliestStartDate)}
                aria-describedby={fieldErrors.earliestStartDate ? 'err-earliestStartDate' : undefined}
                className={inputClass('earliestStartDate')}
              />
              <FieldError id="err-earliestStartDate" message={fieldErrors.earliestStartDate} />
            </div>
          </div>
        </fieldset>

        {/* Privacy Notice */}
        <div className="flex items-start gap-3 rounded-lg border border-slate-200 bg-slate-50 p-4 text-start">
          <Shield className="mt-0.5 h-4 w-4 shrink-0 text-slate-600" aria-hidden="true" />
          <p className="font-tajawal text-xs leading-6 text-slate-600">
            {formCopy.privacyNotice}
          </p>
        </div>

        {/* Submit & Direct Email Fallback */}
        <div className="flex flex-col items-start justify-between gap-4 border-t border-slate-200 pt-6 sm:flex-row sm:items-center">
          <p className="font-tajawal text-xs leading-6 text-slate-600">
            {isAr ? 'أو يمكنك التقديم عبر البريد الإلكتروني: ' : 'Or submit via email: '}
            <a
              href={`mailto:${job.applyEmail}?subject=${emailSubject}`}
              dir="ltr"
              className="inline-block font-semibold text-brand-blue hover:underline"
            >
              {job.applyEmail}
            </a>
          </p>

          <button
            type="submit"
            disabled={status === 'submitting'}
            className="inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-lg bg-brand-blue px-7 py-3 font-cairo text-sm font-bold text-white shadow-sm transition hover:bg-brand-blue-light disabled:cursor-not-allowed disabled:opacity-65 sm:w-auto"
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
