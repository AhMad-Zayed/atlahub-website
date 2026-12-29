// Scope the website mailbox to inquiries. Never pair a sales credential
// with the recruiting login configured in the shared hosting settings.
export function contactSmtp(env) {
  const host = env.SMTP_HOST;
  if (!host) return null;
  const dedicated = Boolean(env.CONTACT_SMTP_USER || env.CONTACT_SMTP_PASS);
  const user = (dedicated ? env.CONTACT_SMTP_USER || 'info@atlahub.tech' : env.SMTP_USER)?.trim();
  const pass = dedicated ? env.CONTACT_SMTP_PASS : env.SMTP_PASS;
  const recruitment = (env.CAREERS_NOTIFY_EMAIL || 'career@atlahub.tech')
    .split(',').map(address => address.trim().toLowerCase());
  if (!user || !pass || user.toLowerCase() === 'career@atlahub.tech' ||
      recruitment.includes(user.toLowerCase())) return null;

  const port = Number(env.SMTP_PORT || 465);
  const secure = env.SMTP_SECURE ? env.SMTP_SECURE === 'true' : port === 465;
  return {host, port, secure, auth: {user, pass}};
}
