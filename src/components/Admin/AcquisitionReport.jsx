import { contactSmtp } from '@/lib/notification-mail.mjs';
import CampaignTools from './CampaignTools';

export default function AcquisitionReport({ traffic, inquiries }) {
  const smtp = Boolean(contactSmtp(process.env));
  const resend = Boolean(process.env.RESEND_API_KEY);
  const bySource = new Map();
  for (const row of [...(traffic?.channels || []), ...(inquiries || [])]) {
    const key = JSON.stringify([row.source,row.medium,row.campaign]);
    bySource.set(key, {...bySource.get(key), ...row});
  }
  return <div id="journey-map" dir="ltr" className="min-w-0 space-y-5 text-left">
    <section className="rounded-3xl border border-white/10 bg-slate-950/80 p-5">
      <h2 className="text-xl font-bold">Acquisition · last 30 days</h2>
      <p className="mt-2 text-sm leading-6 text-slate-300">Visits and clicks require consent. Inquiries count saved forms, including unattributed requests. A WhatsApp or phone click only opens the app. Test campaigns are excluded from totals.</p>
      <p className="mt-3 rounded-xl bg-white/5 p-3 text-sm">
        {smtp || resend ? 'Inquiry email settings present. Check the status beside each saved message. Accepted means the mail service took the message. Inbox delivery is separate.' : 'Inquiry email is off. Configure the contact mailbox or Resend in Vercel. Check the Lead Inbox for saved requests.'}
      </p>
      {!traffic && <p role="alert" className="text-amber-300">Traffic storage unavailable. Check the database connection and permissions.</p>}
      {!inquiries && <p role="alert" className="text-amber-300">Inquiry counts unavailable. Check inbox storage and email.</p>}
      <div className="mt-4 overflow-x-auto">
        <table className="w-full text-sm tabular-nums">
          <thead className="text-cyan-200"><tr>{['Campaign / source','Visits','Views','WhatsApp','Phone','Email','Form starts','Errors','Inquiries'].map(x=><th className="p-2" key={x}>{x}</th>)}</tr></thead>
          <tbody>{Array.from(bySource,([key,row])=><tr key={key} className="border-t border-white/10">
            <td className="max-w-52 break-words p-2"><strong>{row.campaign || '—'}</strong><br/>{row.source || 'Unattributed'} {row.medium}</td>
            {['sessions','views','whatsapp','calls','emails','starts','errors'].map(k=><td className="p-2" key={k}>{traffic ? row[k] ?? 0 : '—'}</td>)}
            <td className="p-2 font-bold text-emerald-200">{inquiries ? row.inquiries ?? 0 : '—'}</td>
          </tr>)}</tbody>
        </table>
      </div>
      {bySource.size === 0 && traffic && inquiries && <p className="py-4">No measured activity in this period.</p>}
    </section>
    <CampaignTools />
    <section className="rounded-3xl border border-white/10 bg-slate-950/80 p-5">
      <h2 className="text-xl font-bold">Recent activity</h2>
      <p className="mb-4 text-sm text-slate-400">Last 30 events. Match the visit code with the inbox to follow a journey.</p>
      {traffic?.activity.map((event,index)=><div className="break-words border-t border-white/10 py-3 text-sm" key={index}>
        <div className="flex flex-wrap justify-between gap-2">
          <span className="font-semibold text-cyan-200">{event.event_type} · {event.service || event.page_path}</span>
          <time className="text-slate-400">{new Date(event.created_at).toUTCString()}</time>
        </div>
        <p className="mt-1 text-slate-300">{event.visit} · {event.source} · {event.country} · {event.device} · {event.page_path}</p>
      </div>)}
    </section>
  </div>;
}
