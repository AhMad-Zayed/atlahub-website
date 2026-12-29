import { notifyRecruitment } from './recruitment-alert.mjs';
import { promises as fs } from 'fs';
import path from 'path';
import nodemailer from 'nodemailer';
import prisma from '@/lib/prisma';

const APPLICATIONS_FILE_PATH = path.join(process.cwd(), 'src/data/career-applications.json');
const CV_UPLOADS_DIR = path.join(process.cwd(), 'src/data/private-careers');
const LEGACY_CV_DIR = path.join(process.cwd(), 'public/uploads/careers');

function sanitizeFileName(name = 'resume.pdf') {
  return String(name)
    .replace(/[^a-zA-Z0-9._-]/g, '_')
    .replace(/_+/g, '_')
    .slice(0, 120);
}

async function ensureApplicationsTable() {
  await prisma.$executeRawUnsafe(`
    CREATE TABLE IF NOT EXISTS career_applications (
      id VARCHAR(64) PRIMARY KEY,
      reference_id VARCHAR(32) UNIQUE NOT NULL,
      job_slug VARCHAR(128) NOT NULL,
      job_title VARCHAR(255) NOT NULL,
      lang VARCHAR(8) NOT NULL DEFAULT 'en',
      full_name VARCHAR(255) NOT NULL,
      email VARCHAR(255) NOT NULL,
      phone VARCHAR(64) NOT NULL,
      academic_qualification TEXT,
      years_of_experience VARCHAR(32),
      portfolio_url TEXT,
      ai_video_links TEXT,
      paid_ads_experience TEXT,
      campaign_results TEXT,
      ai_tools_used TEXT,
      expected_salary VARCHAR(128),
      earliest_start_date VARCHAR(32),
      linkedin_url TEXT,
      cover_note TEXT,
      cv_file_name VARCHAR(255) NOT NULL,
      cv_mime_type VARCHAR(128),
      cv_size INTEGER NOT NULL,
      cv_data BYTEA NOT NULL,
      submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);

  const alterStatements = [
    `ALTER TABLE career_applications ADD COLUMN IF NOT EXISTS academic_qualification TEXT`,
    `ALTER TABLE career_applications ADD COLUMN IF NOT EXISTS years_of_experience VARCHAR(32)`,
    `ALTER TABLE career_applications ADD COLUMN IF NOT EXISTS ai_video_links TEXT`,
    `ALTER TABLE career_applications ADD COLUMN IF NOT EXISTS paid_ads_experience TEXT`,
    `ALTER TABLE career_applications ADD COLUMN IF NOT EXISTS campaign_results TEXT`,
    `ALTER TABLE career_applications ADD COLUMN IF NOT EXISTS ai_tools_used TEXT`,
    `ALTER TABLE career_applications ADD COLUMN IF NOT EXISTS expected_salary VARCHAR(128)`,
    `ALTER TABLE career_applications ADD COLUMN IF NOT EXISTS earliest_start_date VARCHAR(32)`,
    `ALTER TABLE career_applications ADD COLUMN IF NOT EXISTS linkedin_url TEXT`,
  ];

  for (const statement of alterStatements) {
    await prisma.$executeRawUnsafe(statement);
  }
}

async function persistToPostgres(record, cvBuffer) {
  if (!process.env.DATABASE_URL) {
    return false;
  }

  await ensureApplicationsTable();

  const cvBase64 = cvBuffer.toString('base64');

  await prisma.$executeRawUnsafe(
    `
      INSERT INTO career_applications (
        id,
        reference_id,
        job_slug,
        job_title,
        lang,
        full_name,
        email,
        phone,
        academic_qualification,
        years_of_experience,
        portfolio_url,
        ai_video_links,
        paid_ads_experience,
        campaign_results,
        ai_tools_used,
        expected_salary,
        earliest_start_date,
        linkedin_url,
        cover_note,
        cv_file_name,
        cv_mime_type,
        cv_size,
        cv_data
      )
      VALUES (
        $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12,
        $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, decode($23, 'base64')
      )
    `,
    record.id,
    record.referenceId,
    record.jobSlug,
    record.jobTitle,
    record.lang,
    record.fullName,
    record.email,
    record.phone,
    record.academicQualification,
    record.yearsOfExperience,
    record.portfolioUrl,
    record.aiVideoLinks,
    record.paidAdsExperience,
    record.campaignResults,
    record.aiToolsUsed,
    record.expectedSalary,
    record.earliestStartDate,
    record.linkedinUrl || null,
    record.coverNote || null,
    record.cv.originalName,
    record.cv.mimeType,
    record.cv.size,
    cvBase64
  );

  return true;
}

async function ensureApplicationsFile() {
  try {
    await fs.access(APPLICATIONS_FILE_PATH);
  } catch {
    await fs.writeFile(APPLICATIONS_FILE_PATH, '[]\n', 'utf8');
  }
}

async function persistToDisk(record, cvBuffer) {
  await fs.mkdir(CV_UPLOADS_DIR, { recursive: true });
  const fullPath = path.join(CV_UPLOADS_DIR, record.cv.storedFileName);
  await fs.writeFile(fullPath, cvBuffer);

  await ensureApplicationsFile();
  const raw = await fs.readFile(APPLICATIONS_FILE_PATH, 'utf8');
  const parsed = JSON.parse(raw);
  const existing = Array.isArray(parsed) ? parsed : [];
  existing.push(record);
  await fs.writeFile(APPLICATIONS_FILE_PATH, `${JSON.stringify(existing, null, 2)}\n`, 'utf8');
  return true;
}

function buildApplicationEmailText(record) {
  return [
    `طلب توظيف جديد | New Job Application`,
    `الشاغر / Vacancy: ${record.jobTitle}`,
    `الرقم المرجعي / Reference: ${record.referenceId}`,
    `تاريخ التقديم / Submitted: ${record.submittedAt}`,
    '----------------------------------------',
    `الاسم الكامل / Full Name: ${record.fullName}`,
    `البريد الإلكتروني / Email: ${record.email}`,
    `رقم الهاتف / Phone: ${record.phone}`,
    record.linkedinUrl ? `LinkedIn: ${record.linkedinUrl}` : null,
    '',
    `المؤهل العلمي والتخصص / Academic Qualification: ${record.academicQualification}`,
    `سنوات الخبرة / Years of Experience: ${record.yearsOfExperience}`,
    `الراتب الشهري المتوقع / Expected Monthly Salary: ${record.expectedSalary}`,
    `أقرب تاريخ للمباشرة / Earliest Start Date: ${record.earliestStartDate}`,
    '',
    `روابط ملف الأعمال / Portfolio Links:\n${record.portfolioUrl}`,
    '',
    `روابط فيديوهات الذكاء الاصطناعي / AI Video Links:\n${record.aiVideoLinks}`,
    '',
    `أدوات ومنصات الذكاء الاصطناعي / AI Tools Used:\n${record.aiToolsUsed}`,
    '',
    `خبرة الإعلانات الممولة / Paid Ads Experience:\n${record.paidAdsExperience}`,
    '',
    `الحملات السابقة والنتائج / Campaign Results:\n${record.campaignResults}`,
    '',
    `لوحة الإدارة / Admin Portal: https://www.atlahub.tech/ar/admin/dashboard/careers`,
  ]
    .filter((line) => line !== null)
    .join('\n');
}

async function sendViaSmtp(record, cvBuffer) {
  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  if (!host || !user || !pass) return false;

  const port = Number(process.env.SMTP_PORT || 465);
  const secure = process.env.SMTP_SECURE ? process.env.SMTP_SECURE === 'true' : port === 465;
  const toEmail = process.env.CAREERS_NOTIFY_EMAIL || 'career@atlahub.tech';
  const fromEmail = process.env.CAREERS_FROM_EMAIL || `Atla Hub Tech Recruitment <${user}>`;

  const transporter = nodemailer.createTransport({
    connectionTimeout: 6000, greetingTimeout: 6000, socketTimeout: 15000,
    host,
    port,
    secure,
    auth: { user, pass },
  });

  await transporter.sendMail({
    from: fromEmail,
    to: toEmail,
    replyTo: record.email,
    subject: `[${record.referenceId}] طلب توظيف: ${record.fullName} — ${record.jobTitle}`,
    text: buildApplicationEmailText(record),
    attachments: [
      {
        filename: record.cv.originalName,
        content: cvBuffer,
        contentType: record.cv.mimeType,
      },
    ],
  });

  return true;
}

async function sendViaResend(record, cvBuffer) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return false;

  const toEmail = process.env.CAREERS_NOTIFY_EMAIL || 'career@atlahub.tech';
  const fromEmail = process.env.CAREERS_FROM_EMAIL || 'Atla Hub Tech Recruitment <onboarding@resend.dev>';

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: fromEmail,
      to: [toEmail],
      reply_to: record.email,
      subject: `[${record.referenceId}] طلب توظيف: ${record.fullName} — ${record.jobTitle}`,
      text: buildApplicationEmailText(record),
      attachments: [
        {
          filename: record.cv.originalName,
          content: cvBuffer.toString('base64'),
        },
      ],
    }),
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => '');
    throw new Error(`Resend API ${response.status}: ${errText}`);
  }

  return true;
}

async function sendOptionalEmailNotification(record, cvBuffer) {
  if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
    return sendViaSmtp(record, cvBuffer);
  }
  if (process.env.RESEND_API_KEY) {
    return sendViaResend(record, cvBuffer);
  }
  return false;
}

export async function saveCareerApplicationWithCv(payload, cvFile) {
  const originalName = String(cvFile.name || 'resume.pdf');
  const safeName = sanitizeFileName(originalName);
  const timestamp = Date.now();
  const storedFileName = `${timestamp}-${safeName}`;
  const cvBuffer = Buffer.from(await cvFile.arrayBuffer());

  const record = {
    id: `app_${timestamp}`,
    referenceId: `AHT-APP-${String(timestamp).slice(-6)}`,
    jobSlug: String(payload.jobSlug || '').trim(),
    jobTitle: String(payload.jobTitle || '').trim(),
    lang: payload.lang === 'ar' ? 'ar' : 'en',
    fullName: String(payload.fullName || '').trim(),
    email: String(payload.email || '').trim(),
    phone: String(payload.phone || '').trim(),
    academicQualification: String(payload.academicQualification || '').trim(),
    yearsOfExperience: String(payload.yearsOfExperience || '').trim(),
    portfolioUrl: String(payload.portfolioUrl || '').trim(),
    aiVideoLinks: String(payload.aiVideoLinks || '').trim(),
    paidAdsExperience: String(payload.paidAdsExperience || '').trim(),
    campaignResults: String(payload.campaignResults || '').trim(),
    aiToolsUsed: String(payload.aiToolsUsed || '').trim(),
    expectedSalary: String(payload.expectedSalary || '').trim(),
    earliestStartDate: String(payload.earliestStartDate || '').trim(),
    linkedinUrl: String(payload.linkedinUrl || '').trim(),
    coverNote: String(payload.coverNote || '').trim(),
    cv: {
      originalName,
      storedFileName,
      mimeType: String(cvFile.type || 'application/octet-stream'),
      url: `/api/admin/careers/app_${timestamp}/cv`,
      size: cvBuffer.length,
    },
    submittedAt: new Date().toISOString(),
  };

  let savedToDb = false;
  let savedToDisk = false;
  let emailed = false;
  const errors = [];

  try {
    savedToDb = await persistToPostgres(record, cvBuffer);
  } catch (dbError) {
    errors.push(`DB: ${dbError?.message || dbError}`);
    console.error('Career application Postgres persistence failed:', dbError);
  }

  try {
    if (!savedToDb && !process.env.VERCEL) {
      savedToDisk = await persistToDisk(record, cvBuffer);
    }
  } catch (diskError) {
    errors.push(`Disk: ${diskError?.message || diskError}`);
    if (diskError?.code !== 'EROFS' && diskError?.code !== 'EACCES' && diskError?.code !== 'ENOENT') {
      console.error('Career application disk persistence failed:', diskError);
    }
  }

  try {
    emailed = await notifyRecruitment({
      sendPrimary: () => sendOptionalEmailNotification(record, cvBuffer),
      createTransport: options => nodemailer.createTransport(options),
      savedToDb,
      referenceId: record.referenceId,
      env: process.env,
    });
  } catch (mailError) {
    console.error('Recruitment notification failed', mailError?.code, mailError?.responseCode);
  }

  if (!savedToDb && !savedToDisk && !emailed) {
    throw new Error(`Failed to persist career application (${errors.join('; ')})`);
  }

  return {
    record,
    savedToDb,
    savedToDisk,
    emailed,
  };
}

export async function listCareerApplications() {
  if (process.env.DATABASE_URL) {
    try {
      await ensureApplicationsTable();
      const rows = await prisma.$queryRawUnsafe(`
        SELECT
          id,
          reference_id AS "referenceId",
          job_slug AS "jobSlug",
          job_title AS "jobTitle",
          lang,
          full_name AS "fullName",
          email,
          phone,
          academic_qualification AS "academicQualification",
          years_of_experience AS "yearsOfExperience",
          portfolio_url AS "portfolioUrl",
          ai_video_links AS "aiVideoLinks",
          paid_ads_experience AS "paidAdsExperience",
          campaign_results AS "campaignResults",
          ai_tools_used AS "aiToolsUsed",
          expected_salary AS "expectedSalary",
          earliest_start_date AS "earliestStartDate",
          linkedin_url AS "linkedinUrl",
          cv_file_name AS "cvFileName",
          cv_mime_type AS "cvMimeType",
          cv_size AS "cvSize",
          submitted_at AS "submittedAt"
        FROM career_applications
        ORDER BY submitted_at DESC
        LIMIT 200
      `);
      return rows;
    } catch (dbError) {
      console.error('Failed to read career applications from Postgres:', dbError);
    }
  }

  try {
    const raw = await fs.readFile(APPLICATIONS_FILE_PATH, 'utf8');
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map((item) => ({
        ...item,
        cvFileName: item.cv?.originalName || 'resume.pdf',
        cvMimeType: item.cv?.mimeType || 'application/pdf',
        cvSize: item.cv?.size || 0,
      }))
      .sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt));
  } catch {
    return [];
  }
}

export async function getCareerApplicationCv(id) {
  const safeId = String(id || '').trim();
  if (!safeId) return null;

  if (process.env.DATABASE_URL) {
    try {
      await ensureApplicationsTable();
      const rows = await prisma.$queryRawUnsafe(
        `
          SELECT
            cv_file_name AS "fileName",
            cv_mime_type AS "mimeType",
            encode(cv_data, 'base64') AS "dataBase64"
          FROM career_applications
          WHERE id = $1
          LIMIT 1
        `,
        safeId
      );
      if (rows?.[0]?.dataBase64) {
        return {
          fileName: rows[0].fileName || 'resume.pdf',
          mimeType: rows[0].mimeType || 'application/octet-stream',
          buffer: Buffer.from(rows[0].dataBase64, 'base64'),
        };
      }
    } catch (dbError) {
      console.error('Failed to read CV from Postgres:', dbError);
    }
  }

  try {
    const raw = await fs.readFile(APPLICATIONS_FILE_PATH, 'utf8');
    const parsed = JSON.parse(raw);
    const match = Array.isArray(parsed) ? parsed.find((item) => item.id === safeId) : null;
    if (!match?.cv?.storedFileName) return null;
    const filename = path.basename(match.cv.storedFileName);
    const buffer = await fs.readFile(path.join(CV_UPLOADS_DIR, filename)).catch(error => {
      if (error.code !== 'ENOENT') throw error;
      return fs.readFile(path.join(LEGACY_CV_DIR, filename));
    });
    return {
      fileName: match.cv.originalName || 'resume.pdf',
      mimeType: match.cv.mimeType || 'application/octet-stream',
      buffer,
    };
  } catch {
    return null;
  }
}

export async function deleteCareerApplication(id) {
  const safeId = String(id || '').trim();
  if (!safeId) return false;

  if (process.env.DATABASE_URL) {
    await ensureApplicationsTable();
    await prisma.$executeRawUnsafe(`DELETE FROM career_applications WHERE id = $1`, safeId);
  }

  try {
    const raw = await fs.readFile(APPLICATIONS_FILE_PATH, 'utf8');
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      const next = parsed.filter((item) => item.id !== safeId);
      await fs.writeFile(APPLICATIONS_FILE_PATH, `${JSON.stringify(next, null, 2)}\n`, 'utf8');
    }
  } catch {
    // Ignore read-only/missing disk store
  }

  return true;
}
