import prisma from '@/lib/prisma';

export async function trafficReport() {
  const channels = await prisma.$queryRaw`
    SELECT metadata->'visit'->>'source' AS source, metadata->'visit'->>'medium' AS medium,
      metadata->'visit'->>'campaign' AS campaign,
      COUNT(DISTINCT metadata->'visit'->>'id')::int AS sessions,
      COUNT(*) FILTER (WHERE event_type='page_view')::int AS views,
      COUNT(*) FILTER (WHERE event_type='whatsapp_click')::int AS whatsapp,
      COUNT(*) FILTER (WHERE event_type='phone_click')::int AS calls,
      COUNT(*) FILTER (WHERE event_type='email_click')::int AS emails,
      COUNT(*) FILTER (WHERE event_type='form_start')::int AS starts,
      COUNT(*) FILTER (WHERE event_type='form_error')::int AS errors
    FROM site_analytics_events
    WHERE created_at >= NOW() - INTERVAL '30 days' AND metadata->'visit'->>'id' IS NOT NULL
      AND metadata->'visit'->>'source' <> 'atlahub-test'
    GROUP BY 1,2,3 ORDER BY sessions DESC`;
  const activity = await prisma.$queryRaw`
    SELECT created_at, event_type, page_path, country, device, metadata->>'service' AS service,
      metadata->'visit'->>'source' AS source, LEFT(metadata->'visit'->>'id',8) AS visit
    FROM site_analytics_events
    WHERE created_at >= NOW() - INTERVAL '30 days' AND metadata->'visit'->>'id' IS NOT NULL
    ORDER BY created_at DESC LIMIT 30`;
  return {channels, activity};
}

export async function inquiryReport() {
  return prisma.$queryRaw`
    SELECT to_jsonb(c)->'attribution'->>'source' AS source,
      to_jsonb(c)->'attribution'->>'medium' AS medium,
      to_jsonb(c)->'attribution'->>'campaign' AS campaign,
      COUNT(*)::int AS inquiries
    FROM contact_messages c
    WHERE created_at >= NOW() - INTERVAL '30 days'
      AND (to_jsonb(c)->'attribution'->>'source') IS DISTINCT FROM 'atlahub-test'
    GROUP BY 1,2,3 ORDER BY inquiries DESC`;
}
