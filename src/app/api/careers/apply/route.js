import { NextResponse } from 'next/server';
import { getCareerJobBySlug } from '@/lib/careers';
import { saveCareerApplicationWithCv } from '@/lib/careers-store';
import { saveContactMessage } from '@/lib/messages-store';

const MAX_CV_BYTES = 5 * 1024 * 1024; // 5MB
const ALLOWED_EXTENSIONS = ['.pdf', '.doc', '.docx'];
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function hasAllowedExtension(fileName = '') {
  const lower = String(fileName).toLowerCase();
  return ALLOWED_EXTENSIONS.some((ext) => lower.endsWith(ext));
}

export async function POST(request) {
  try {
    const formData = await request.formData();

    const jobSlug = String(formData.get('jobSlug') || '').trim();
    const lang = formData.get('lang') === 'ar' ? 'ar' : 'en';
    const fullName = String(formData.get('fullName') || '').trim();
    const email = String(formData.get('email') || '').trim();
    const phone = String(formData.get('phone') || '').trim();
    const portfolioUrl = String(formData.get('portfolioUrl') || '').trim();
    const coverNote = String(formData.get('coverNote') || '').trim();
    const cvFile = formData.get('cv');

    const job = getCareerJobBySlug(jobSlug, lang);
    if (!job) {
      return NextResponse.json(
        { message: lang === 'ar' ? 'الشاغر الوظيفي غير موجود.' : 'Job opening not found.' },
        { status: 404 }
      );
    }

    if (!job.isActive) {
      return NextResponse.json(
        {
          message:
            lang === 'ar'
              ? 'انتهت فترة التقديم لهذا الشاغر.'
              : 'The application window for this role has closed.',
        },
        { status: 410 }
      );
    }

    if (!fullName || !email || !phone) {
      return NextResponse.json(
        {
          message:
            lang === 'ar'
              ? 'يرجى تعبئة الاسم الكامل والبريد الإلكتروني ورقم الهاتف.'
              : 'Please complete your full name, email, and phone number.',
        },
        { status: 400 }
      );
    }

    if (!EMAIL_REGEX.test(email)) {
      return NextResponse.json(
        {
          message:
            lang === 'ar'
              ? 'يرجى إدخال بريد إلكتروني صحيح.'
              : 'Please enter a valid email address.',
        },
        { status: 400 }
      );
    }

    if (!cvFile || typeof cvFile === 'string' || cvFile.size === 0) {
      return NextResponse.json(
        {
          message:
            lang === 'ar'
              ? 'يرجى إرفاق ملف السيرة الذاتية (PDF أو DOC أو DOCX).'
              : 'Please attach your CV (PDF, DOC, or DOCX).',
        },
        { status: 400 }
      );
    }

    if (!hasAllowedExtension(cvFile.name)) {
      return NextResponse.json(
        {
          message:
            lang === 'ar'
              ? 'صيغة الملف غير مدعومة. يرجى رفع PDF أو DOC أو DOCX.'
              : 'Unsupported file format. Please upload PDF, DOC, or DOCX.',
        },
        { status: 400 }
      );
    }

    if (cvFile.size > MAX_CV_BYTES) {
      return NextResponse.json(
        {
          message:
            lang === 'ar'
              ? 'حجم السيرة الذاتية يتجاوز الحد المسموح (5 ميجابايت).'
              : 'CV file exceeds the 5MB maximum size limit.',
        },
        { status: 400 }
      );
    }

    const { record: application, savedToDisk } = await saveCareerApplicationWithCv(
      {
        jobSlug: job.slug,
        jobTitle: job.title,
        lang,
        fullName,
        email,
        phone,
        portfolioUrl,
        coverNote,
      },
      cvFile
    );

    if (savedToDisk) {
      try {
        await saveContactMessage({
          name: fullName,
          email,
          phone,
          service: `Careers Application: ${job.title} (${application.referenceId})`,
          message: [
            `Position: ${job.title} (${job.referenceCode})`,
            `CV: ${application.cv.url}`,
            portfolioUrl ? `Portfolio: ${portfolioUrl}` : null,
            coverNote ? `Note: ${coverNote}` : null,
          ]
            .filter(Boolean)
            .join('\n'),
        });
      } catch (mirrorError) {
        console.error('Non-fatal: failed to mirror career application to messages store:', mirrorError);
      }
    }

    return NextResponse.json(
      {
        message: 'Application submitted successfully',
        referenceId: application.referenceId,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Failed to process career application:', error);
    return NextResponse.json(
      { message: 'Internal Server Error' },
      { status: 500 }
    );
  }
}
