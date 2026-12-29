// Temporary production check for the existing recruitment sender only.
// Do not print SMTP details, server responses or exception messages.
const env = process.env;
const isCheck = env.VERCEL_ENV === 'production' &&
  env.VERCEL_GIT_COMMIT_REF === 'main' &&
  (env.VERCEL_GIT_COMMIT_MESSAGE || '').includes('Check recruitment SMTP once') &&
  (env.VERCEL_PROJECT_NAME === 'atlahub-website-onpn' ||
    ['atlahub.tech','www.atlahub.tech'].includes(env.VERCEL_PROJECT_PRODUCTION_URL));

async function check() {
  if (!isCheck) return;
  const host = env.SMTP_HOST;
  const user = env.SMTP_USER;
  if (host !== 'premium229.web-hosting.com' || user !== 'career@atlahub.tech' ||
      Number(env.SMTP_PORT || 465) !== 465 || !env.SMTP_PASS) {
    console.log('Recruitment check: configuration mismatch');
    return;
  }
  try {
    const {default: nodemailer} = await import('nodemailer');
    const transport = nodemailer.createTransport({
      host, port: 465, secure: true, auth: {user, pass: env.SMTP_PASS},
      connectionTimeout: 6000, greetingTimeout: 6000, socketTimeout: 15000,
      logger: false, debug: false,
    });
    await transport.verify();
    console.log('Recruitment check: authenticated');
  } catch (error) {
    const result = error?.responseCode === 535 ? 'authentication rejected (535)' :
      error?.code === 'EAUTH' ? 'authentication failed' : 'connection unavailable';
    console.log('Recruitment check: ' + result);
  }
}
await check();
