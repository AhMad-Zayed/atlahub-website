import { NextResponse } from 'next/server';
import { saveContactMessage } from '@/lib/messages-store';
import { contactInput } from '@/lib/contact-input.mjs';

export async function POST(request) {
  if (request.headers.get('sec-fetch-site') === 'cross-site' ||
      !request.headers.get('content-type')?.includes('application/json') ||
      Number(request.headers.get('content-length')) > 32768) {
    return NextResponse.json({message:'Invalid request'}, {status:400});
  }
  const data = await request.json().catch(()=>null);
  const input = contactInput(data, request.cookies.get('atla_consent')?.value === 'accepted');
  if (!input) return NextResponse.json({message:'Check your contact details.'}, {status:400});
  try {
    const {id,savedToDb,emailed,attribution} = await saveContactMessage(input);
    return NextResponse.json({id,savedToDb,emailed,attributed:!!attribution}, {status:201});
  } catch (error) {
    console.error('Failed to accept inquiry', error?.code);
    return NextResponse.json({message:'Please try WhatsApp or email.'},{status:503});
  }
}
