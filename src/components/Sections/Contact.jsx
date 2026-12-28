'use client';
import { googleAction } from '@/lib/google-measurement.mjs';
import { currentVisit, services, track } from '@/lib/acquisition.mjs';
import { contactInput } from '@/lib/contact-input.mjs';
import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { MessageCircle } from 'lucide-react';

export default function Contact({ data }) {
  const [formData, setFormData] = useState({ name: '', email: '', phone: '', service: '', message: '' });
  const [status, setStatus] = useState('idle');
  const [lastSubmitted, setLastSubmitted] = useState(null);

  const isAr = /[\u0600-\u06FF]/.test(data?.headline || '');

  const started = useRef(false);
  const sending = useRef(false);
  const [receipt,setReceipt] = useState('');
  const selectedId = services[data.serviceOptions.indexOf(formData.service)];
  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get('service');
    const option = data.serviceOptions[services.indexOf(id)];
    if (option) setFormData(prev => ({ ...prev, service:option }));
  }, [data.serviceOptions]);

  const buildWhatsAppLink = (payload) => {
    const whatsappNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '972522977790';
    const topic = payload.service === data.serviceOptions[0] ? '' : payload.service;
    const text = isAr ? 'مرحباً أتلا هاب، تواصلت معكم عبر الموقع. ' + topic
      : 'Hello AtlaHub, I came from your website. ' + topic;
    return `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(text)}`;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (sending.current) return;
    const payload = { ...formData, visit:currentVisit(), page_path:window.location.pathname };
    if (!contactInput(payload,false)) return setStatus('invalid');
    sending.current = true;
    setStatus('loading');
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const result = await res.json();
      if (res.status === 201 && result.id) {
        started.current = false;
        const qa = payload.visit?.source === 'atlahub-test';
        setReceipt(qa ? [result.id, result.savedToDb && 'Saved', result.emailed && 'Mail accepted', result.attributed && 'Tagged'].filter(Boolean).join(' · ') : result.id);
        setLastSubmitted({ ...formData });
        setStatus('success');
        if (!qa && formData.service !== data.serviceOptions[0]) googleAction('generate_lead', selectedId);
        setFormData({ name: '', email: '', phone: '', service: '', message: '' });
      } else {
        throw new Error('No receipt');
      }
    } catch {
      setStatus('error');
      track('form_error',selectedId);
    } finally {
      sending.current = false;
    }
  };

  return (
    <section id="contact" data-analytics-section="lead:contact" className="relative py-32 bg-gray-900 text-white font-tajawal overflow-hidden">
      <div className="absolute inset-0 bg-tech-pattern pointer-events-none"></div>
      <div className="absolute top-0 start-0 w-full h-1 bg-gradient-to-r from-brand-blue to-brand-blue-light"></div>
      <div className="absolute -top-40 -end-40 w-96 h-96 bg-brand-blue/20 rounded-full blur-3xl pointer-events-none"></div>

      <div className="container mx-auto px-6 relative z-10 max-w-4xl">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl md:text-5xl font-bold font-cairo text-brand-blue-light mb-4">{data.headline}</h2>
          <p className="text-xl text-gray-400">{data.subheadline}</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="bg-gray-800/50 backdrop-blur-xl p-8 md:p-12 rounded-2xl shadow-2xl border border-gray-700/50 relative"
        >
          {status === 'success' && (
            <div role="status" className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-gray-900/95 rounded-2xl p-6 text-center">
              <div className="w-16 h-16 bg-green-500/20 text-green-400 rounded-full flex items-center justify-center mb-4">
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
              </div>
              <h3 className="text-2xl font-bold font-cairo text-white mb-2">{data.successTitle}</h3>
              <p className="text-gray-300 max-w-md">{data.successMessage}</p>
              <p dir="ltr" className="mt-2 text-xs text-cyan-200">{receipt}</p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                {lastSubmitted ? (
                  <a
                    data-service={services[data.serviceOptions.indexOf(lastSubmitted.service)]} href={buildWhatsAppLink(lastSubmitted)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-5 py-3 font-cairo text-sm font-bold text-white transition hover:bg-emerald-500"
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>{isAr ? 'تابع عبر واتساب' : 'Follow up on WhatsApp'}</span>
                  </a>
                ) : null}
                <button
                  type="button"
                  onClick={() => setStatus('idle')}
                  className="rounded-lg border border-white/20 px-5 py-3 font-cairo text-sm font-bold text-slate-200 transition hover:bg-white/10"
                >
                  {isAr ? 'إرسال طلب آخر' : 'Send Another Message'}
                </button>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} onChange={() => {
            if (!started.current) {
              started.current = true;
              track('form_start',selectedId);
            }
          }} className="space-y-6 relative z-10">
            <p className="text-sm text-slate-200">
              {isAr ? 'يكفي رقم هاتف أو بريد إلكتروني للتواصل. لا ترسل كلمات مرور أو معلومات حساسة.' : 'Enter a phone number or email so we can reply. Please leave out passwords and sensitive details.'}
            </p>
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <label htmlFor="inquiry-name" className="mb-2 block text-start text-sm font-bold uppercase tracking-wide text-gray-300">{data.fields.name}</label>
                <input required maxLength={120} autoComplete="name" type="text" id="inquiry-name" name="name" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} className="w-full rounded-lg border border-gray-700 bg-gray-900/50 px-4 py-3 text-start text-white placeholder-gray-500 outline-none transition-all focus:border-transparent focus:ring-2 focus:ring-brand-blue" placeholder={data.placeholders.name} />
              </div>
              <div>
                <label htmlFor="inquiry-phone" className="mb-2 block text-start text-sm font-bold uppercase tracking-wide text-gray-300">
                  {isAr ? 'رقم الهاتف / واتساب' : 'Phone / WhatsApp Number'}
                </label>
                <input
                  required={!formData.email.trim()}
                  maxLength={32} autoComplete="tel"
                  type="tel"
                  dir="ltr"
                  id="inquiry-phone" name="phone" value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full rounded-lg border border-gray-700 bg-gray-900/50 px-4 py-3 text-start text-white placeholder-gray-500 outline-none transition-all focus:border-transparent focus:ring-2 focus:ring-brand-blue"
                  placeholder="+972 5X XXX XXXX"
                />
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <label htmlFor="inquiry-email" className="mb-2 block text-start text-sm font-bold uppercase tracking-wide text-gray-300">{data.fields.email}</label>
                <input required={!formData.phone.trim()} maxLength={254} autoComplete="email" type="email" id="inquiry-email" name="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} className="w-full rounded-lg border border-gray-700 bg-gray-900/50 px-4 py-3 text-start text-white placeholder-gray-500 outline-none transition-all focus:border-transparent focus:ring-2 focus:ring-brand-blue" placeholder={data.placeholders.email} />
              </div>

              <div>
                <label htmlFor="inquiry-service" className="mb-2 block text-start text-sm font-bold uppercase tracking-wide text-gray-300">{data.fields.service}</label>
                <select required id="inquiry-service" name="service" value={formData.service} onChange={(e) => setFormData({ ...formData, service: e.target.value })} className="w-full appearance-none rounded-lg border border-gray-700 bg-gray-900/50 px-4 py-3 text-start text-white outline-none transition-all focus:border-transparent focus:ring-2 focus:ring-brand-blue">
                  <option value="" disabled>{data.servicePlaceholder}</option>
                  {data.serviceOptions.map((option) => (
                    <option key={option} value={option}>{option}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="inquiry-message" className="mb-2 block text-start text-sm font-bold uppercase tracking-wide text-gray-300">{data.fields.message}</label>
              <textarea required maxLength={4000} id="inquiry-message" name="message" value={formData.message} onChange={(e) => setFormData({ ...formData, message: e.target.value })} rows="4" className="w-full resize-y rounded-lg border border-gray-700 bg-gray-900/50 px-4 py-3 text-start text-white placeholder-gray-500 outline-none transition-all focus:border-transparent focus:ring-2 focus:ring-brand-blue" placeholder={data.placeholders.message}></textarea>
            </div>

            {status === 'invalid' && (
              <p role="alert" className="text-amber-200">{isAr ? 'راجع الاسم والخدمة والرسالة ورقم الهاتف أو البريد الإلكتروني.' : 'Check your name, service, message and phone number or email.'}</p>
            )}
            {status === 'error' && (
              <div className="rounded-lg border border-red-500/40 bg-red-950/40 p-4 text-start text-sm text-red-200">
                <p className="font-bold">{data.errorMessage}</p>
                <a
                  data-service={selectedId} href={buildWhatsAppLink(formData)}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-2 inline-flex items-center gap-2 font-bold text-emerald-300 underline"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>{isAr ? 'أو أرسل رسالتك مباشرة عبر واتساب الآن (+972 52-297-7790)' : 'Or send your message directly via WhatsApp (+972 52-297-7790)'}</span>
                </a>
              </div>
            )}

            <div className="flex flex-col gap-3 sm:flex-row">
              <button disabled={status === 'loading'} type="submit" className="flex-1 py-4 bg-gradient-to-r from-brand-blue to-brand-blue-light text-white font-bold font-cairo text-lg rounded-lg shadow-[0_0_20px_rgba(0,86,179,0.3)] hover:shadow-[0_0_30px_rgba(0,170,255,0.5)] hover:-translate-y-1 transition-all flex justify-center items-center gap-3 disabled:opacity-70 disabled:cursor-not-allowed">
                {status === 'loading' ? (
                  <>
                    <span className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                    <span>{data.submitting}</span>
                  </>
                ) : (
                  <>{data.submit} <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3"></path></svg></>
                )}
              </button>

              <a
                data-service={selectedId} href={buildWhatsAppLink(formData)}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-emerald-500/40 bg-emerald-600/20 px-6 py-4 font-cairo text-base font-bold text-emerald-200 transition hover:bg-emerald-600/35"
              >
                <MessageCircle className="h-5 w-5" />
                <span>{isAr ? 'تواصل فوري واتساب' : 'Direct WhatsApp'}</span>
              </a>
            </div>
          </form>
        </motion.div>
      </div>
    </section>
  );
}
