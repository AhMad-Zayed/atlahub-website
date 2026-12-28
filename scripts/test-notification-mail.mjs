import assert from 'node:assert/strict';
import {test} from 'node:test';
import {contactSmtp} from '../src/lib/notification-mail.mjs';

const host = {SMTP_HOST:'smtp.example.org', SMTP_PORT:'465'};
const hiring = {...host, SMTP_USER:'career@atlahub.tech', SMTP_PASS:'test-recruitment'};

test('recruitment credentials cannot enable inquiry emails', () => {
  assert.equal(contactSmtp(hiring), null);
  assert.equal(contactSmtp({...hiring, CONTACT_SMTP_USER:'info@atlahub.tech'}), null);
  assert.equal(contactSmtp({...hiring, SMTP_USER:'hr@example.org', CAREERS_NOTIFY_EMAIL:'HR@example.org'}), null);
});

test('inquiries use only the business mailbox and its own credential', () => {
  for (const env of [host, hiring]) {
    const cfg = contactSmtp({...env,CONTACT_SMTP_PASS:'test-contact'});
    assert.deepEqual(cfg.auth, {user:'info@atlahub.tech',pass:'test-contact'});
    assert.equal(cfg.secure,true);
    assert.equal(cfg.port,465);
  }
});

test('standalone installations retain non-recruitment sender settings', () => {
  assert.equal(contactSmtp(host), null);
  const cfg = contactSmtp({...host, SMTP_USER:'web@example.org', SMTP_PASS:'dummy',SMTP_PORT:'587'});
  assert.equal(cfg.auth.user,'web@example.org');
  assert.equal(cfg.secure,false);
});
