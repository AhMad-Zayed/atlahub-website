export const services = ['cybersecurity-forensics','student-services-travel','software-development','omnichannel','digital-marketing-creative','infrastructure','training'];
export const actions = ['page_view','whatsapp_click','phone_click','email_click','quote_click','form_start','form_error','service_click','portfolio_click'];

export function publicPath(path) {
  return typeof path === 'string' && /^\/(ar|en)(\/(contact|services|pricing|portfolio|about|careers|privacy|terms|releases)(\/[a-z0-9-]{1,90})?)?\/?$/.test(path) && !path.includes(services[0]) ? path : '';
}

export function tag(value) {
  if (typeof value !== 'string') return '';
  const v = value.trim().toLowerCase().replace(/\s+/g,'-');
  return /^[a-z0-9_\-\p{Script=Arabic}]{1,64}$/u.test(v) && !/\d{9}/.test(v) ? v : '';
}
const sources = [
  ['instagram','social','instagram.com'],['facebook','social','facebook.com fb.com messenger.com'],
  ['whatsapp','messaging','whatsapp.com wa.me'],['linkedin','social','linkedin.com lnkd.in'],
  ['tiktok','social','tiktok.com'],['x','social','t.co x.com twitter.com'],
  ['chatgpt','ai','chatgpt.com chat.openai.com'],['perplexity','ai','perplexity.ai'],
  ['claude','ai','claude.ai'],['gemini','ai','gemini.google.com'],
  ['google','organic','google.com google.ps google.co.il google.co.uk google.ae google.jo google.com.sa'],
  ['bing','organic','bing.com'],['duckduckgo','organic','duckduckgo.com'],
];
export function detect(url, referrer) {
  const p = new URL(url).searchParams;
  let host = '';
  try { host = new URL(referrer).hostname; } catch {}
  if (/(^|\.)atlahub\.tech$/.test(host)) host = '';
  const match = sources.find(([, , domains]) => domains.split(' ').some(d => host === d || host.endsWith('.' + d)));
  const paid = ['gclid','gbraid','wbraid'].some(k=>p.has(k));
  const source = tag(p.get('utm_source')) || (paid ? 'google' : match?.[0]) ||
    (p.has('fbclid') ? 'meta' : host ? 'referral' : 'direct-or-unknown');
  const medium = tag(p.get('utm_medium')) || (paid ? 'cpc' : sources.find(([s])=>s===source)?.[1] || (source==='referral' ? 'referral' : 'unknown'));
  return {source,medium,campaign:tag(p.get('utm_campaign')),content:tag(p.get('utm_content'))};
}

export function cleanVisit(v) {
  if (!v || typeof v.id !== 'string' || !/^[a-f0-9-]{36}$/.test(v.id) || !publicPath(v.landing)) return null;
  return {id:v.id,source:tag(v.source)||'direct-or-unknown',medium:tag(v.medium)||'unknown',
    campaign:tag(v.campaign),content:tag(v.content),landing:v.landing};
}
const key = 'atla_visit_v1';
let memory;
export function allowed() {
  return document.cookie.split(';').some(s=>s.trim()==='atla_consent=accepted');
}
export function forgetVisit() {
  memory = null;
  try { sessionStorage.removeItem(key); } catch {}
}
export function currentVisit() {
  if (!allowed() || !publicPath(location.pathname)) return null;
  try {
    const now = Date.now();
    let prev = memory;
    try { prev ||= JSON.parse(sessionStorage.getItem(key)); } catch {}
    const entry = detect(location.href,document.referrer);
    const explicit = /[?&](utm_source|utm_medium|utm_campaign|gclid|gbraid|wbraid|fbclid)=/i.test(location.search);
    const changed = explicit && Object.keys(entry).some(k=>entry[k]!==prev?.[k]);
    const visit = !changed && now-prev?.at < 1800000 && cleanVisit(prev)
      ? cleanVisit(prev) : {...entry,id:crypto.randomUUID(),landing:location.pathname};
    memory = {...visit,at:now};
    try { sessionStorage.setItem(key,JSON.stringify(memory)); } catch {}
    return visit;
  } catch { return null; }
}

export function intent(href) {
  try {
    const url = new URL(href,location.href);
    if (url.protocol==='tel:') return 'phone_click';
    if (url.protocol==='mailto:') return 'email_click';
    if (['wa.me','api.whatsapp.com','web.whatsapp.com'].includes(url.hostname)) return 'whatsapp_click';
    if (url.origin!==location.origin) return '';
    if (url.hash==='#contact' || url.pathname.endsWith('/contact')) return 'quote_click';
    if (url.pathname.includes('/services/')) return 'service_click';
    if (url.hash==='#portfolio' || url.pathname.includes('/portfolio')) return 'portfolio_click';
  } catch {}
  return '';
}

export function track(type, service) {
  const visit = currentVisit();
  if (!visit || !actions.includes(type) || service===services[0]) return;
  const path = location.pathname;
  const id = services.includes(service) ? service : path.split('/')[3];
  const body = {type,path,visit,service:services.includes(id) ? id : ''};
  fetch('/api/analytics/track',{method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify(body),keepalive:true}).then(response=>{
      if (visit.source === 'atlahub-test' && response?.status === 201) {
        window.dispatchEvent(new CustomEvent('atla_qa_event',{detail:type}));
      }
    }).catch(()=>{});
}
