import Link from 'next/link';
import { cookies } from 'next/headers';
import { revalidatePath } from 'next/cache';
import { deleteCareerApplication, listCareerApplications } from '@/lib/careers-store';

export const dynamic = 'force-dynamic';

async function handleDeleteApplication(formData) {
  'use server';
  const cookieStore = await cookies();
  if (cookieStore.get('admin_session')?.value !== 'authenticated') {
    return;
  }
  const id = String(formData.get('id') || '').trim();
  const lang = formData.get('lang') === 'ar' ? 'ar' : 'en';
  if (!id) return;
  await deleteCareerApplication(id);
  revalidatePath(`/${lang}/admin/dashboard/careers`);
}

function extractUrls(text = '') {
  return String(text)
    .split(/[\s,;\n]+/)
    .map((item) => item.trim())
    .filter((item) => /^https?:\/\//i.test(item));
}

export default async function AdminCareersApplicationsPage({ params }) {
  const { lang } = await params;
  const locale = lang === 'ar' ? 'ar' : 'en';
  const isAr = locale === 'ar';
  const applications = await listCareerApplications();

  return (
    <div className="min-h-screen bg-slate-950 px-6 py-10 text-slate-100">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
          <div className="text-start">
            <p className="text-xs font-semibold uppercase tracking-widest text-brand-blue-light">
              {isAr ? 'لوحة الإدارة · التوظيف' : 'Admin Portal · Recruitment'}
            </p>
            <h1 className="mt-1 font-cairo text-3xl font-bold text-white">
              {isAr ? 'طلبات التوظيف الواردة' : 'Career Applications'}
            </h1>
            <p className="mt-1 text-sm text-slate-400">
              {isAr
                ? `إجمالي الطلبات المسجّلة: ${applications.length}`
                : `Total submitted applications: ${applications.length}`}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href={`/${locale}/careers/digital-marketing-account-coordinator`}
              className="rounded-lg border border-white/15 bg-white/5 px-4 py-2 text-sm font-semibold text-slate-200 transition hover:bg-white/10"
            >
              {isAr ? 'معاينة صفحة الشاغر' : 'View Vacancy Page'}
            </Link>
            <Link
              href={`/${locale}/admin/dashboard`}
              className="rounded-lg bg-brand-blue px-4 py-2 text-sm font-bold text-white transition hover:bg-brand-blue-light"
            >
              {isAr ? 'العودة للوحة التحكم' : 'Back to Dashboard'}
            </Link>
          </div>
        </div>

        {applications.length === 0 ? (
          <div className="mt-10 rounded-xl border border-white/10 bg-slate-900/60 p-10 text-center">
            <p className="font-cairo text-lg font-bold text-white">
              {isAr ? 'لا توجد طلبات توظيف بعد' : 'No applications submitted yet'}
            </p>
            <p className="mt-2 text-sm text-slate-400">
              {isAr
                ? 'سيظهر هنا كل طلب يُرسل عبر نموذج الموقع مع جميع حقول الفرز وملف السيرة الذاتية.'
                : 'Every submission from the online application form will appear here with all screening fields and downloadable CV.'}
            </p>
          </div>
        ) : (
          <div className="mt-8 space-y-6">
            {applications.map((app) => {
              const portfolioLinks = extractUrls(app.portfolioUrl);
              const aiVideoLinks = extractUrls(app.aiVideoLinks);
              const submittedLabel = app.submittedAt
                ? new Intl.DateTimeFormat(isAr ? 'ar-PS' : 'en-US', {
                    dateStyle: 'medium',
                    timeStyle: 'short',
                    timeZone: 'Asia/Hebron',
                  }).format(new Date(app.submittedAt))
                : '';

              return (
                <article
                  key={app.id}
                  className="rounded-xl border border-white/10 bg-slate-900/70 p-6 text-start"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2.5 text-xs">
                        <span dir="ltr" className="rounded bg-brand-blue/20 px-2.5 py-0.5 font-mono font-bold text-brand-blue-light">
                          {app.referenceId}
                        </span>
                        <span className="text-slate-400">{submittedLabel}</span>
                      </div>
                      <h2 className="mt-2 font-cairo text-xl font-bold text-white">
                        {app.fullName}
                      </h2>
                      <p className="text-sm text-slate-300">{app.jobTitle}</p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <a
                        href={`/api/admin/careers/${app.id}/cv`}
                        className="inline-flex items-center gap-2 rounded-lg bg-brand-blue px-4 py-2 text-sm font-bold text-white transition hover:bg-brand-blue-light"
                      >
                        <span>{isAr ? 'تحميل السيرة الذاتية' : 'Download CV'}</span>
                        <span dir="ltr" className="text-xs opacity-80">
                          ({app.cvFileName})
                        </span>
                      </a>
                      <form action={handleDeleteApplication}>
                        <input type="hidden" name="id" value={app.id} />
                        <input type="hidden" name="lang" value={locale} />
                        <button
                          type="submit"
                          className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs font-semibold text-red-300 transition hover:bg-red-500/20"
                        >
                          {isAr ? 'حذف' : 'Delete'}
                        </button>
                      </form>
                    </div>
                  </div>

                  <div className="mt-5 grid gap-4 text-sm md:grid-cols-3">
                    <div>
                      <p className="text-xs text-slate-400">{isAr ? 'البريد الإلكتروني' : 'Email'}</p>
                      <a dir="ltr" href={`mailto:${app.email}`} className="font-semibold text-brand-blue-light hover:underline">
                        {app.email}
                      </a>
                    </div>
                    <div>
                      <p className="text-xs text-slate-400">{isAr ? 'الهاتف' : 'Phone'}</p>
                      <p dir="ltr" className="font-semibold text-white">{app.phone}</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-400">{isAr ? 'سنوات الخبرة' : 'Years of Experience'}</p>
                      <p className="font-semibold text-white">{app.yearsOfExperience || '—'}</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-400">{isAr ? 'المؤهل العلمي' : 'Academic Qualification'}</p>
                      <p className="font-semibold text-white">{app.academicQualification || '—'}</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-400">{isAr ? 'الراتب المتوقع' : 'Expected Salary'}</p>
                      <p className="font-semibold text-white">{app.expectedSalary || '—'}</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-400">{isAr ? 'أقرب تاريخ للمباشرة' : 'Earliest Start Date'}</p>
                      <p dir="ltr" className="font-semibold text-white">{app.earliestStartDate || '—'}</p>
                    </div>
                  </div>

                  <div className="mt-5 grid gap-4 border-t border-white/10 pt-5 text-sm md:grid-cols-2">
                    <div>
                      <p className="text-xs font-semibold text-slate-400">{isAr ? 'روابط ملف الأعمال' : 'Portfolio Links'}</p>
                      <div className="mt-1 space-y-1">
                        {portfolioLinks.length ? (
                          portfolioLinks.map((url) => (
                            <a key={url} href={url} target="_blank" rel="noreferrer" dir="ltr" className="block truncate text-brand-blue-light hover:underline">
                              {url}
                            </a>
                          ))
                        ) : (
                          <p className="text-slate-300 whitespace-pre-wrap">{app.portfolioUrl || '—'}</p>
                        )}
                      </div>
                    </div>

                    <div>
                      <p className="text-xs font-semibold text-slate-400">{isAr ? 'روابط فيديوهات الذكاء الاصطناعي' : 'AI Video Links'}</p>
                      <div className="mt-1 space-y-1">
                        {aiVideoLinks.length ? (
                          aiVideoLinks.map((url) => (
                            <a key={url} href={url} target="_blank" rel="noreferrer" dir="ltr" className="block truncate text-brand-blue-light hover:underline">
                              {url}
                            </a>
                          ))
                        ) : (
                          <p className="text-slate-300 whitespace-pre-wrap">{app.aiVideoLinks || '—'}</p>
                        )}
                      </div>
                    </div>

                    <div>
                      <p className="text-xs font-semibold text-slate-400">{isAr ? 'أدوات ومنصات الذكاء الاصطناعي' : 'AI Tools Used'}</p>
                      <p className="mt-1 whitespace-pre-wrap text-slate-200">{app.aiToolsUsed || '—'}</p>
                    </div>

                    <div>
                      <p className="text-xs font-semibold text-slate-400">{isAr ? 'خبرة الإعلانات الممولة' : 'Paid Ads Experience'}</p>
                      <p className="mt-1 whitespace-pre-wrap text-slate-200">{app.paidAdsExperience || '—'}</p>
                    </div>
                  </div>

                  <div className="mt-4 border-t border-white/10 pt-4 text-sm">
                    <p className="text-xs font-semibold text-slate-400">{isAr ? 'الحملات السابقة والنتائج' : 'Campaign Results'}</p>
                    <p className="mt-1 whitespace-pre-wrap leading-7 text-slate-200">
                      {app.campaignResults || '—'}
                    </p>
                  </div>

                  {app.linkedinUrl ? (
                    <div className="mt-3 text-xs">
                      <span className="text-slate-400">LinkedIn: </span>
                      <a href={app.linkedinUrl} target="_blank" rel="noreferrer" dir="ltr" className="text-brand-blue-light hover:underline">
                        {app.linkedinUrl}
                      </a>
                    </div>
                  ) : null}
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
