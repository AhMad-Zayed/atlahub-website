import assert from 'node:assert/strict';
import { test } from 'node:test';
import { notifyRecruitment } from '../src/lib/recruitment-alert.mjs';

const inbox = 'career@atlahub.tech';
const env = {
  VERCEL_ENV:'production', SMTP_HOST:'smtp.example.org', SMTP_USER:inbox,
  SMTP_PASS:'mock-hr', CONTACT_SMTP_PASS:'mock-info', CAREERS_NOTIFY_EMAIL:inbox,
};
const rejection = {code:'EAUTH',responseCode:535};
const base = {
  sendPrimary: async () => { throw rejection; },
  createTransport: () => assert.fail('unexpected use of backup sender'),
  savedToDb:true, referenceId:'AHT-APP-120349', env,
};

test('successful HR notification is never duplicated', async () => {
  assert.equal(await notifyRecruitment({...base,sendPrimary:async()=>true}),true);
});

test('after HR login rejection send exactly one internal notice with no applicant fields', async () => {
  const messages = [];
  const result = await notifyRecruitment({...base,createTransport(opts) {
    assert.deepEqual(opts.auth,{user:'info@atlahub.tech',pass:'mock-info'});
    return {sendMail: async message => { messages.push(message); return {accepted:[inbox]}; }};
  }});
  assert.equal(result,true);
  assert.deepEqual(messages,[{
    from:'Atla Hub Tech <info@atlahub.tech>',to:inbox,
    subject:'طلب توظيف جديد AHT-APP-120349',
    text:'تم حفظ طلب توظيف جديد.\nAHT-APP-120349\nhttps://www.atlahub.tech/ar/admin/dashboard/careers',
  }]);
});

test('do not reroute ambiguous failures, missing data, previews or unexpected recipients', async () => {
  for (const change of [
    {savedToDb:false}, {referenceId:'example@example.org'},
    {env:{...env,VERCEL_ENV:'preview'}}, {env:{...env,CONTACT_SMTP_PASS:''}},
    {env:{...env,CAREERS_NOTIFY_EMAIL:inbox+', other@example.org'}},
    {env:{...env,CONTACT_SMTP_USER:'unrelated@example.org'}},
    {env:{...env,SMTP_SECURE:'false'}},
  ]) await assert.rejects(notifyRecruitment({...base,...change}),err=>err===rejection);
  const timeout = {code:'ETIMEDOUT'};
  await assert.rejects(notifyRecruitment({...base,sendPrimary:async()=>{throw timeout;}}),e=>e===timeout);
});

test('do not claim success if backup delivery is rejected',async()=>{
  await assert.rejects(notifyRecruitment({...base,createTransport:()=>({
    sendMail: async()=>({accepted:[],rejected:[inbox]}),
  })}), /not accepted/);
});
