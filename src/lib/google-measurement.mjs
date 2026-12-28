import { allowed, currentVisit, publicPath, services, tag } from './acquisition.mjs';

// Verified in Analytics > AtlaHub Tech > www.atlahub.tech, stream 16645192797.
// The public measurement identifier is not an API credential.
export const measurementId = 'G-ZGSXVWM5PL';
const optOut = 'ga-disable-' + measurementId;
let started = false;

export function googleAllowed() {
  return allowed() && document.cookie.split(';').some(s=>s.trim()==='atla_ga=accepted');
}

export function mayMeasure(url) {
  const u = new URL(url);
  if (u.origin !== 'https://www.atlahub.tech' || !publicPath(u.pathname)) return false;
  if (/\/(careers|privacy|terms)(\/|$)/.test(u.pathname)) return false;
  if (u.searchParams.get('service') === services[0]) return false;
  return [...u.searchParams].every(([key,value])=>{
    if (key === 'service') return services.includes(value) && value !== services[0];
    if (/^(gclid|gbraid|wbraid|fbclid)$/.test(key)) return /^[a-zA-Z0-9_-]{1,300}$/.test(value);
    return /^utm_(source|medium|campaign|content|term)$/.test(key) && !!tag(value);
  });
}

export function syncGoogle() {
  try {
    const enabled = googleAllowed() && mayMeasure(location.href) && currentVisit()?.source !== 'atlahub-test';
    window[optOut] = !enabled;
    if (!enabled || started) return;
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + measurementId;
    script.referrerPolicy = 'origin';
    window.dataLayer ||= [];
    window.gtag ||= function(){ window.dataLayer.push(arguments); };
    window.gtag('consent','default',{
      analytics_storage:'granted', ad_storage:'denied', ad_user_data:'denied', ad_personalization:'denied',
    });
    window.gtag('js',new Date());
    window.gtag('config',measurementId,{
      allow_google_signals:false, allow_ad_personalization_signals:false,
      page_referrer:document.referrer ? new URL(document.referrer).origin : '',
      page_location:location.origin + location.pathname + location.search,
    });
    document.head.appendChild(script);
    started = true;
  } catch { /* Tracking must never interfere with customer interactions. */ }
}

export function googleAction(type, service) {
  try {
    if (!started || !googleAllowed() || window[optOut] || !mayMeasure(location.href)) return;
    if (!['generate_lead','phone_click','whatsapp_click','email_click','quote_click'].includes(type)) return;
    if (service === services[0]) return;
    window.gtag('event',type,{send_to:measurementId,
      ...(services.includes(service) ? {service_category:service} : {})});
  } catch { /* Independent of inquiry delivery. */ }
}
