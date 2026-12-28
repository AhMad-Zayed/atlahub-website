'use client';
import { useState } from 'react';
import { services, tag } from '@/lib/acquisition.mjs';

export default function CampaignTools() {
  const [service,setService] = useState('software-development');
  const [lang,setLang] = useState('ar');
  const [source,setSource] = useState('instagram');
  const [medium,setMedium] = useState('social');
  const [name,setName] = useState('ramallah-web');
  const [copied,setCopied] = useState('');
  const params = new URLSearchParams({utm_source:source,utm_medium:medium,utm_campaign:tag(name)});
  const link = 'https://www.atlahub.tech/' + lang + '/services/' + service + '?' + params;
  const controls = [
    ['Language',lang,setLang,['ar','en']],
    ['Service',service,setService,services.slice(1)],
    ['Source',source,setSource,['instagram','facebook','google','whatsapp','linkedin','tiktok','newsletter']],
    ['Medium',medium,setMedium,['social','paid-social','cpc','messaging','email','qr']],
  ];
  return <details className="rounded-2xl border border-white/10 bg-slate-900 p-5 text-white" dir="ltr">
    <summary className="cursor-pointer font-bold">Create a campaign link</summary>
    <p className="my-3 text-sm text-slate-300">Use one link per placement. Keep names short and omit personal information.</p>
    <div className="grid gap-3 sm:grid-cols-2" onChange={() => setCopied('')}>
      {controls.map(([label,value,set,options]) => <label key={label} className="text-sm">{label}
        <select className="mt-1 block w-full rounded-lg bg-slate-800 p-2" value={value} onChange={e=>set(e.target.value)}>
          {options.map(v=><option key={v}>{v}</option>)}
        </select></label>)}
      <label className="text-sm">Campaign
        <input maxLength={64} className="mt-1 block w-full rounded-lg bg-slate-800 p-2" value={name} onChange={e=>setName(e.target.value)} />
      </label>
    </div>
    {tag(name) ? <>
      <code className="my-4 block break-all text-sm text-cyan-200">{link}</code>
      <button type="button" className="rounded-full bg-cyan-300 px-4 py-2 font-bold text-slate-950"
        onClick={async()=>{try {await navigator.clipboard.writeText(link);setCopied('Copied');} catch {setCopied('Select the URL above to copy it');}}}>
        {copied || 'Copy link'}
      </button>
    </> : <p>Use letters, short numbers and hyphens.</p>}
  </details>;
}
