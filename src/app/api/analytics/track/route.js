import { NextResponse } from 'next/server';
import { UAParser } from 'ua-parser-js';
import crypto from 'crypto';
import prisma from '@/lib/prisma';
import { cleanVisit, actions, services, publicPath } from '@/lib/acquisition.mjs';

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
  if (request.cookies.get('atla_consent')?.value !== 'accepted' || request.headers.get('sec-fetch-site') === 'cross-site') {
    return new Response(null, {status:204});
  }
  const body = Number(request.headers.get('content-length')) > 4096 ? null : await request.json().catch(()=>null);
  const visit = cleanVisit(body?.visit);
  const path = publicPath(body?.path);
  if (!path || !visit || !actions.includes(body?.type) || body.service === services[0]) {
    return NextResponse.json({ok:false}, {status:400});
  }
  try {
    const country = request.headers.get('x-vercel-ip-country')?.slice(0,2) || 'unknown';
    const city = request.headers.get('x-vercel-ip-city')?.slice(0,128) || 'unknown';
    const ua = new UAParser(request.headers.get('user-agent') || '').getResult();
    const metadata = JSON.stringify({visit,service:services.includes(body.service) ? body.service : ''});
    await ensureAnalyticsTable();
    await prisma.$executeRaw`
      INSERT INTO site_analytics_events (id, ip_hash, country, city, device, os, browser, event_type, page_path, metadata)
      VALUES (${crypto.randomUUID()}, '', ${country}, ${city}, ${ua.device.type || 'desktop'},
        ${ua.os.name || 'unknown'}, ${ua.browser.name || 'unknown'}, ${body.type}, ${path}, ${metadata}::jsonb)`;
    return NextResponse.json({ok:true}, {status:201});
  } catch (err) {
    console.warn('Traffic storage unavailable',err?.code);
    return NextResponse.json({ok:false},{status:503});
  }
}
