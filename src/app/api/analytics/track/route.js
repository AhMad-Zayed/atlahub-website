import { NextResponse } from 'next/server';
import { headers } from 'next/headers';
import { UAParser } from 'ua-parser-js';
import crypto from 'crypto';
import prisma from '@/lib/prisma';
import { trackBehaviorEvent } from '@/lib/analytics-store';

function sha256Hex(value) {
  const salt = process.env.JWT_SECRET || 'fallback-salt';
  return crypto.createHash('sha256').update(String(value || '') + salt).digest('hex');
}

let tableEnsured = false;

async function ensureAnalyticsTable() {
  if (tableEnsured) return;
  await prisma.$executeRawUnsafe(`
    CREATE TABLE IF NOT EXISTS site_analytics_events (
      id VARCHAR(64) PRIMARY KEY,
      ip_hash VARCHAR(128) NOT NULL,
      country VARCHAR(64),
      city VARCHAR(128),
      device VARCHAR(64),
      os VARCHAR(64),
      browser VARCHAR(64),
      event_type VARCHAR(64),
      page_path VARCHAR(255),
      metadata JSONB,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);
  tableEnsured = true;
}

export async function POST(request) {
  try {
    const body = await request.json().catch(() => ({}));
    const reqHeaders = await headers();

    const rawUa = reqHeaders.get('user-agent') || '';
    const parser = new UAParser(rawUa);
    const result = parser.getResult();

    const country = reqHeaders.get('x-vercel-ip-country') || body.metadata?.country || 'unknown';
    const city = reqHeaders.get('x-vercel-ip-city') || body.metadata?.city || 'unknown';
    const rawIp = reqHeaders.get('x-forwarded-for') || reqHeaders.get('x-real-ip') || '127.0.0.1';
    const ipHash = sha256Hex(rawIp);
    const eventId = `evt_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`;

    if (process.env.DATABASE_URL) {
      try {
        await ensureAnalyticsTable();
        await prisma.$executeRawUnsafe(
          `
            INSERT INTO site_analytics_events (id, ip_hash, country, city, device, os, browser, event_type, page_path, metadata)
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10::jsonb)
          `,
          eventId,
          ipHash,
          country,
          city,
          result.device.type || 'desktop',
          result.os.name || 'unknown',
          result.browser.name || 'unknown',
          String(body.type || 'page_view').slice(0, 64),
          String(body.path || body.page_path || '/').slice(0, 255),
          JSON.stringify(body || {})
        );
        return NextResponse.json({ ok: true, id: eventId }, { status: 201 });
      } catch (dbErr) {
        // Fallback silently to memory store so visitor browsers never get 500 errors
        console.warn('Analytics DB write fallback:', dbErr?.message || dbErr);
      }
    }

    const fallback = await trackBehaviorEvent(body, reqHeaders);
    return NextResponse.json({ ok: true, id: fallback.event_id || eventId }, { status: 201 });
  } catch (error) {
    console.warn('Analytics tracking skipped:', error?.message || error);
    return NextResponse.json({ ok: false }, { status: 202 });
  }
}
