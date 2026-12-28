import { cleanVisit, publicPath } from './acquisition.mjs';

export function contactInput(data, consent) {
  const field = key => typeof data?.[key] === 'string' ? data[key].trim() : '';
  const name = field('name'), service = field('service'), message = field('message');
  const email = field('email'), phone = field('phone').replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d));
  if (!name || !service || !message || (!email && !phone) ||
    /[\r\n\0]/.test(name+service+email+phone) || message.includes('\0') ||
    name.length > 120 || service.length > 180 || email.length > 254 || message.length > 4000 ||
    (email && !/^[^\s<>@,;]+@[^\s<>@,;]+\.[^\s<>@,;]+$/.test(email)) ||
    (phone && (!/^[+\d ().-]{7,32}$/.test(phone) || !/^\d{7,15}$/.test(phone.replace(/\D/g,''))))) return null;
  const page_path = publicPath(field('page_path')) || '/';
  const sensitive = /cyber|blackmail|ابتزاز|سيبراني/i.test(service);
  return {name,service,message,email,phone,page_path,
    attribution: consent && page_path !== '/' && !sensitive ? cleanVisit(data?.visit) : null};
}
