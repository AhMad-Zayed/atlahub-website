import { promises as fs } from 'fs';
import path from 'path';
import prisma from '@/lib/prisma';

const APPLICATIONS_FILE_PATH = path.join(process.cwd(), 'src/data/career-applications.json');
const CV_UPLOADS_DIR = path.join(process.cwd(), 'public/uploads/careers');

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

  // Idempotent migration for tables created prior to screening fields expansion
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
        $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23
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
    cvBuffer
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
      url: `/api/uploads/careers/${storedFileName}`,
      size: cvBuffer.length,
    },
    submittedAt: new Date().toISOString(),
  };

  let savedToDb = false;
  let savedToDisk = false;
  const errors = [];

  try {
    savedToDb = await persistToPostgres(record, cvBuffer);
  } catch (dbError) {
    errors.push(`DB: ${dbError?.message || dbError}`);
    console.error('Career application Postgres persistence failed:', dbError);
  }

  try {
    savedToDisk = await persistToDisk(record, cvBuffer);
  } catch (diskError) {
    errors.push(`Disk: ${diskError?.message || diskError}`);
    if (diskError?.code !== 'EROFS' && diskError?.code !== 'EACCES') {
      console.error('Career application disk persistence failed:', diskError);
    }
  }

  if (!savedToDb && !savedToDisk) {
    throw new Error(`Failed to persist career application (${errors.join('; ')})`);
  }

  return {
    record,
    savedToDb,
    savedToDisk,
  };
}
