import { NextResponse } from 'next/server';
import { getCareerJobBySlug } from '@/lib/careers';
import { saveCareerApplicationWithCv } from '@/lib/careers-store';
import { saveContactMessage } from '@/lib/messages-store';

const MAX_CV_BYTES = 5 * 1024 * 1024; // 5MB
const ALLOWED_EXTENSIONS = ['.pdf', '.doc', '.docx'];
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

function hasAllowedExtension(fileName = '') {
  const lower = String(fileName).toLowerCase();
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

export async function POST(request) {
  try {
    const formData = await request.formData();

    const jobSlug = String(formData.get('jobSlug') || '').trim();
    const lang = formData.get('lang') === 'ar' ? 'ar' : 'en';
    const isAr = lang === 'ar';

    const fullName = String(formData.get('fullName') || '').trim();
    const email = String(formData.get('email') || '').trim();
    const phone = String(formData.get('phone') || '').trim();
    const academicQualification = String(formData.get('academicQualification') || '').trim();
    const yearsOfExperience = String(formData.get('yearsOfExperience') || '').trim();
    const portfolioUrl = String(formData.get('portfolioUrl') || '').trim();
    const aiVideoLinks = String(formData.get('aiVideoLinks') || '').trim();
    const paidAdsExperience = String(formData.get('paidAdsExperience') || '').trim();
    const campaignResults = String(formData.get('campaignResults') || '').trim();
    const aiToolsUsed = String(formData.get('aiToolsUsed') || '').trim();
    const expectedSalary = String(formData.get('expectedSalary') || '').trim();
    const earliestStartDate = String(formData.get('earliestStartDate') || '').trim();
    const linkedinUrl = String(formData.get('linkedinUrl') || '').trim();
    const cvFile = formData.get('cv');

    const job = getCareerJobBySlug(jobSlug, lang);
    if (!job) {
      return NextResponse.json(
        { message: isAr ? 'الشاغر الوظيفي غير موجود.' : 'Vacancy not found.' },
        { status: 404 }
      );
    }

    if (!job.isActive) {
      return NextResponse.json(
        {
          message: isAr
            ? 'انتهى موعد التقديم لهذا الشاغر.'
            : 'The application deadline for this vacancy has passed.',
        },
        { status: 410 }
      );
    }

    const fieldErrors = {};
    const requiredMsg = isAr ? 'هذا الحقل مطلوب.' : 'This field is required.';

    if (!fullName) fieldErrors.fullName = requiredMsg;
    if (!email) {
      fieldErrors.email = requiredMsg;
    } else if (!EMAIL_REGEX.test(email)) {
      fieldErrors.email = isAr
        ? 'يرجى إدخال بريد إلكتروني صحيح.'
        : 'Please enter a valid email address.';
    }
    if (!phone) fieldErrors.phone = requiredMsg;
    if (!academicQualification) fieldErrors.academicQualification = requiredMsg;

    const yearsNumeric = Number(yearsOfExperience);
    if (!yearsOfExperience) {
      fieldErrors.yearsOfExperience = requiredMsg;
    } else if (Number.isNaN(yearsNumeric) || yearsNumeric < 0 || yearsNumeric > 50) {
      fieldErrors.yearsOfExperience = isAr
        ? 'يرجى إدخال عدد سنوات خبرة صحيح (بين 0 و50).'
        : 'Please enter a valid number of years (between 0 and 50).';
    }

    if (!portfolioUrl) {
      fieldErrors.portfolioUrl = requiredMsg;
    } else if (!containsValidUrl(portfolioUrl)) {
      fieldErrors.portfolioUrl = isAr
        ? 'يرجى إدخال رابط واحد صحيح على الأقل يبدأ بـ https:// أو http://.'
        : 'Please provide at least one valid URL starting with https:// or http://.';
    }

    if (!aiVideoLinks) {
      fieldErrors.aiVideoLinks = requiredMsg;
    } else if (!containsValidUrl(aiVideoLinks)) {
      fieldErrors.aiVideoLinks = isAr
        ? 'يرجى إدخال رابط واحد صحيح على الأقل لفيديو منتَج بالذكاء الاصطناعي.'
        : 'Please provide at least one valid URL to an AI-generated marketing video.';
    }

    if (!paidAdsExperience) fieldErrors.paidAdsExperience = requiredMsg;
    if (!campaignResults) fieldErrors.campaignResults = requiredMsg;
    if (!aiToolsUsed) fieldErrors.aiToolsUsed = requiredMsg;
    if (!expectedSalary) fieldErrors.expectedSalary = requiredMsg;

    if (!earliestStartDate || !DATE_REGEX.test(earliestStartDate)) {
      fieldErrors.earliestStartDate = isAr
        ? 'يرجى تحديد أقرب تاريخ متاح للمباشرة بالعمل.'
        : 'Please select your earliest available starting date.';
    }

    if (linkedinUrl && !isValidHttpUrl(linkedinUrl)) {
      fieldErrors.linkedinUrl = isAr
        ? 'يرجى إدخال رابط LinkedIn صحيح يبدأ بـ https://.'
        : 'Please enter a valid LinkedIn URL starting with https://.';
    }

    if (!cvFile || typeof cvFile === 'string' || cvFile.size === 0) {
      fieldErrors.cv = isAr
        ? 'يرجى إرفاق السيرة الذاتية المحدثة (PDF أو DOC أو DOCX).'
        : 'Please attach your updated CV (PDF, DOC, or DOCX).';
    } else if (!hasAllowedExtension(cvFile.name)) {
      fieldErrors.cv = isAr
        ? 'صيغة الملف غير مدعومة. يرجى رفع PDF أو DOC أو DOCX فقط.'
        : 'Unsupported file format. Please upload PDF, DOC, or DOCX only.';
    } else if (cvFile.size > MAX_CV_BYTES) {
      fieldErrors.cv = isAr
        ? 'حجم السيرة الذاتية يتجاوز الحد المسموح (5 ميجابايت).'
        : 'CV file exceeds the 5MB maximum size limit.';
    }

    if (Object.keys(fieldErrors).length > 0) {
      return NextResponse.json(
        {
          message: isAr
            ? 'يرجى مراجعة وتصحيح الحقول المطلوبة المظللة أدناه.'
            : 'Please review and correct the highlighted required fields.',
          fieldErrors,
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
        academicQualification,
        yearsOfExperience,
        portfolioUrl,
        aiVideoLinks,
        paidAdsExperience,
        campaignResults,
        aiToolsUsed,
        expectedSalary,
        earliestStartDate,
        linkedinUrl,
      },
      cvFile
    );

    if (savedToDisk) {
      try {
        await saveContactMessage({
          name: fullName,
          email,
          phone,
          service: `Careers Application [${job.referenceCode}]: ${job.title} (${application.referenceId})`,
          message: [
            `Vacancy: ${job.title} (${job.referenceCode})`,
            `Academic Qualification: ${academicQualification}`,
            `Years of Experience: ${yearsOfExperience}`,
            `Expected Monthly Salary: ${expectedSalary}`,
            `Earliest Start Date: ${earliestStartDate}`,
            `Portfolio Links: ${portfolioUrl}`,
            `AI Video Links: ${aiVideoLinks}`,
            `AI Tools Used: ${aiToolsUsed}`,
            `Paid Ads Experience: ${paidAdsExperience}`,
            `Campaign Results: ${campaignResults}`,
            linkedinUrl ? `LinkedIn: ${linkedinUrl}` : null,
            `CV: ${application.cv.url}`,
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
