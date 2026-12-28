import test from 'node:test';
import assert from 'node:assert/strict';
import { publicPath, cleanVisit, services, currentVisit, forgetVisit, detect, intent, track } from '../src/lib/acquisition.mjs';
import { contactInput } from '../src/lib/contact-input.mjs';
import { offers, chatLink } from '../src/lib/offers.mjs';
import content from '../src/data/content.json' with { type:'json' };
const root = 'https://www.atlahub.tech/en';
const visit = {id:crypto.randomUUID(), source:'facebook', medium:'social', campaign:'store', landing:'/en'};
const inquiry = {name:'Test', email:'test@example.com', message:'Demo', service:'Website', page_path:'/en/contact', visit};

test('known referrers and campaign priority',()=>{
  for (const [host,source] of [['www.google.ps','google'],['l.instagram.com','instagram'],['m.facebook.com','facebook'],['chatgpt.com','chatgpt'],['example.com','referral'],['atlahub.tech','direct-or-unknown']]) {
    assert.equal(detect(root,'https://'+host).source,source);
  }
  assert.equal(detect(root+'?gclid=sample','').medium,'cpc');
  assert.equal(detect(root+'?utm_source=instagram','https://facebook.com').source,'instagram');
});
test('private pages and unsafe parameters are excluded',()=>{
  for(const p of ['/ar/admin/login','/en/client/orders','/ar/anti-blackmail','/ar/services/cybersecurity-forensics','/ar?name=x']) assert.equal(publicPath(p),'');
  assert.equal(cleanVisit({...visit,campaign:'test@example.com'}).campaign,'');
  assert.equal(cleanVisit({...visit,landing:'/ar/admin'}),null);
});
test('session survives navigation and changes with campaigns',()=>{
  globalThis.document = {cookie:'atla_consent=rejected',referrer:''};
  globalThis.location = new URL(root+'?utm_source=instagram&utm_campaign=store');
  assert.equal(currentVisit(),null);
  document.cookie='atla_consent=accepted';
  const a = currentVisit();
  location = new URL(root+'/contact');
  assert.deepEqual(currentVisit(),a);
  location = new URL(root+'?utm_source=facebook');
  assert.notEqual(currentVisit().id,a.id);
  forgetVisit();
  assert.equal(intent('https://wa.me/123?text=private'),'whatsapp_click');
  assert.equal(intent('tel:+123'),'phone_click');
  assert.equal(intent('mailto:info@example.com'),'email_click');
  assert.equal(intent('/ar/contact?service=training#contact'),'quote_click');
  let sent;
  globalThis.fetch = async (url,options)=>{sent=options.body;};
  track('whatsapp_click','training');
  assert.equal(sent.includes('private'),false);
  document.cookie='atla_consent=rejected';
  sent=null;
  track('page_view');
  assert.equal(sent,null);
});
test('only consented requests carry attribution',()=>{
  assert.equal(contactInput(inquiry,false).attribution,null);
  assert.equal(contactInput(inquiry,true).attribution.source,'facebook');
  assert.equal(contactInput({...inquiry,service:'ابتزاز'},true).attribution,null);
});
test('requires one valid way to reply and a real message',()=>{
  assert.ok(contactInput(inquiry));
  assert.ok(contactInput({...inquiry,email:'',phone:'٠٥٩١٢٣٤٥٦٧'}));
  for (const fields of [{email:''},{name:' '},{email:'bad'},{message:' '},{phone:'abc'},{service:'x\r\nBcc: someone'}]) assert.equal(contactInput({...inquiry,...fields}),null);
});
test('each service has a price, localized topic and a form choice',()=>{
  for(const lang of ['en','ar']) {
    assert.equal(content[lang].services.list.length,services.length);
    for(const {id} of content[lang].services.list) {
      assert.ok(offers[id][lang==='ar'?0:1]);
      assert.ok(services.includes(id));
      assert.ok(content[lang].contact.serviceOptions[services.indexOf(id)]);
      assert.equal(new URL(chatLink(id,lang==='ar')).hostname,'wa.me');
    }
  }
});

test('GA4 requires a separate opt-in, excludes private pages and sends no inquiry details', async()=>{
  const {mayMeasure, syncGoogle, googleAction, measurementId} = await import('../src/lib/google-measurement.mjs');
  for (const url of ['https://preview.example.org/ar',root+'/client',root+'/anti-blackmail',root+'/careers',
    root+'/contact?service=cybersecurity-forensics',root+'?email=joe@example.com',root+'?utm_source=a@b.com']) {
    assert.equal(mayMeasure(url),false);
  }
  assert.equal(mayMeasure(root+'?utm_source=instagram'),true);
  let loaded=0;
  globalThis.location = new URL(root);
  globalThis.window = {};
  globalThis.document = {cookie:'atla_consent=accepted',referrer:'',createElement:()=>({}),head:{appendChild(){loaded++;}}};
  syncGoogle();
  assert.equal(loaded,0);
  document.cookie += '; atla_ga=accepted';
  syncGoogle();
  syncGoogle();
  assert.equal(loaded,1);
  googleAction('generate_lead','training');
  assert.deepEqual(window.dataLayer.at(-1)[2],{send_to:measurementId,service_category:'training'});
  const count=window.dataLayer.length;
  googleAction('whatsapp_click','cybersecurity-forensics');
  document.cookie='atla_consent=rejected';
  syncGoogle();
  googleAction('phone_click');
  assert.equal(window.dataLayer.length,count);
});
