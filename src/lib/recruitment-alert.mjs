import { contactSmtp } from './notification-mail.mjs';

const inbox = 'career@atlahub.tech';
const dashboard = 'https://www.atlahub.tech/ar/admin/dashboard/careers';

// Never pass the application, CV or applicant's reply address to the backup sender.
// A notification pointing at the dashboard is useful only after a durable DB write.
export async function notifyRecruitment({ sendPrimary, createTransport, savedToDb, referenceId, env }) {
  try {
    return await sendPrimary();
  } catch (error) {
    // A timeout could follow acceptance. Only fall back on a definitive login rejection.
    if (error?.code !== 'EAUTH' || error?.responseCode !== 535 || !savedToDb ||
        env.VERCEL_ENV !== 'production' || env.SMTP_USER !== inbox ||
        (env.CAREERS_NOTIFY_EMAIL || inbox) !== inbox ||
        !/^AHT-APP-[0-9]{6}$/.test(referenceId)) throw error;

    const smtp = contactSmtp(env);
    if (!smtp?.secure || smtp.auth.user !== 'info@atlahub.tech') throw error;
    const transport = createTransport({
      ...smtp, connectionTimeout: 6000, greetingTimeout: 6000, socketTimeout: 10000,
    });
    const sent = await transport.sendMail({
      from: 'Atla Hub Tech <info@atlahub.tech>',
      to: inbox,
      subject: 'طلب توظيف جديد ' + referenceId,
      text: ['تم حفظ طلب توظيف جديد.', referenceId, dashboard].join('\n'),
    });
    if (!sent?.accepted?.includes(inbox)) throw new Error('Recruitment alert not accepted');
    console.info('Recruitment alert accepted via backup sender');
    return true;
  }
}
