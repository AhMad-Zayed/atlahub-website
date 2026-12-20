import { promises as fs } from 'fs';
import path from 'path';
import nodemailer from 'nodemailer';
import prisma from '@/lib/prisma';

const MESSAGES_FILE_PATH = path.join(process.cwd(), 'src/data/messages.json');

async function ensureContactTable() {
  await prisma.$executeRawUnsafe(`
    CREATE TABLE IF NOT EXISTS contact_messages (
      id VARCHAR(64) PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      email VARCHAR(255) NOT NULL,
      phone VARCHAR(64),
      service VARCHAR(255) NOT NULL,
      message TEXT NOT NULL,
      page_path VARCHAR(255),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);
}

async function persistMessageToPostgres(record) {
  if (!process.env.DATABASE_URL) {
    return false;
  }

  await ensureContactTable();
  await prisma.$executeRawUnsafe(
    `
      INSERT INTO contact_messages (id, name, email, phone, service, message, page_path, created_at)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8::timestamptz)
    `,
    record.id,
    record.name,
    record.email,
    record.phone || null,
    record.service,
    record.message,
    record.page_path || '/',
    record.created_at
  );
  return true;
}

function buildLeadEmailText(record) {
  const cleanPhone = String(record.phone || '').replace(/[^\d]/g, '');
  const waLink = cleanPhone ? `https://wa.me/${cleanPhone}` : 'N/A';

  return [
    'طلب تواصل جديد من موقع أتلا هاب تك | New Website Lead (Atla Hub Tech)',
    '====================================================================',
    `الخدمة / Service: ${record.service}`,
    `الاسم / Name: ${record.name}`,
    `البريد الإلكتروني / Email: ${record.email}`,
    `الهاتف / واتساب / Phone: ${record.phone || 'Not provided'}`,
    cleanPhone ? `رد فوري عبر واتساب / Direct WhatsApp: ${waLink}` : null,
    `الصفحة / Page: ${record.page_path || '/'}`,
    `الوقت / Time: ${record.created_at}`,
    '--------------------------------------------------------------------',
    'الرسالة / Message:',
    record.message,
    '--------------------------------------------------------------------',
    'لوحة الإدارة / Admin Portal: https://www.atlahub.tech/ar/admin/dashboard',
  ]
    .filter((line) => line !== null)
    .join('\n');
}

async function sendLeadEmail(record) {
  const toEmail = process.env.CONTACT_NOTIFY_EMAIL || 'info@atlahub.tech, azayed@atlahub.tech';
  const subject = `[AtlaHub Lead] ${record.service} — ${record.name}`;
  const text = buildLeadEmailText(record);

  if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
    const port = Number(process.env.SMTP_PORT || 465);
    const secure = process.env.SMTP_SECURE ? process.env.SMTP_SECURE === 'true' : port === 465;
    const fromEmail = process.env.CONTACT_FROM_EMAIL || `Atla Hub Tech Website <${process.env.SMTP_USER}>`;

    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port,
      secure,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    });

    await transporter.sendMail({
      from: fromEmail,
      to: toEmail,
      replyTo: record.email,
      subject,
      text,
    });
    return true;
  }

  if (process.env.RESEND_API_KEY) {
    const fromEmail = process.env.CONTACT_FROM_EMAIL || 'Atla Hub Tech <onboarding@resend.dev>';
    const recipients = toEmail.split(',').map((s) => s.trim()).filter(Boolean);
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromEmail,
        to: recipients,
        reply_to: record.email,
        subject,
        text,
      }),
    });
    if (!response.ok) {
      const errText = await response.text().catch(() => '');
      throw new Error(`Resend API ${response.status}: ${errText}`);
    }
    return true;
  }

  return false;
}

async function ensureMessagesFile() {
  try {
    await fs.access(MESSAGES_FILE_PATH);
  } catch {
    await fs.writeFile(MESSAGES_FILE_PATH, '[]\n', 'utf8');
  }
}

async function readDiskMessages() {
  try {
    await ensureMessagesFile();
    const raw = await fs.readFile(MESSAGES_FILE_PATH, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function writeDiskMessage(nextMessage) {
  const messages = await readDiskMessages();
  messages.push(nextMessage);
  await fs.writeFile(MESSAGES_FILE_PATH, `${JSON.stringify(messages, null, 2)}\n`, 'utf8');
  return true;
}

export async function getContactMessages() {
  if (process.env.DATABASE_URL) {
    try {
      await ensureContactTable();
      const rows = await prisma.$queryRawUnsafe(`
        SELECT id, name, email, phone, service, message, page_path, created_at
        FROM contact_messages
        ORDER BY created_at DESC
        LIMIT 200
      `);
      if (Array.isArray(rows) && rows.length > 0) {
        return rows.map((row) => ({
          ...row,
          phone: row.phone || '',
          created_at: row.created_at instanceof Date ? row.created_at.toISOString() : String(row.created_at),
        }));
      }
    } catch (dbError) {
      console.error('Failed to read contact messages from Postgres:', dbError);
    }
  }

  const messages = await readDiskMessages();
  return messages.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
}

export async function saveContactMessage(payload) {
  const nextMessage = {
    id: `msg_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    name: String(payload.name || '').trim(),
    email: String(payload.email || '').trim(),
    phone: String(payload.phone || '').trim(),
    service: String(payload.service || '').trim(),
    message: String(payload.message || '').trim(),
    page_path: String(payload.page_path || '/').trim(),
    created_at: new Date().toISOString(),
  };

  let savedToDb = false;
  let savedToDisk = false;
  let emailed = false;
  const errors = [];

  try {
    savedToDb = await persistMessageToPostgres(nextMessage);
  } catch (dbError) {
    errors.push(`DB: ${dbError?.message || dbError}`);
    console.error('Contact message Postgres persistence failed:', dbError);
  }

  try {
    emailed = await sendLeadEmail(nextMessage);
  } catch (mailError) {
    errors.push(`Email: ${mailError?.message || mailError}`);
    console.error('Contact message email notification failed:', mailError);
  }

  try {
    savedToDisk = await writeDiskMessage(nextMessage);
  } catch (diskError) {
    // Expected on Vercel read-only filesystem (EROFS)
    if (diskError?.code !== 'EROFS' && diskError?.code !== 'EACCES') {
      errors.push(`Disk: ${diskError?.message || diskError}`);
      console.error('Contact message disk persistence failed:', diskError);
    }
  }

  if (!savedToDb && !emailed && !savedToDisk) {
    throw new Error(`Failed to persist or deliver contact message (${errors.join('; ')})`);
  }

  return {
    ...nextMessage,
    savedToDb,
    emailed,
    savedToDisk,
  };
}
