import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildContactMailto,
  extractYearDigits,
  formatLocalClock,
  formatProgressCounter,
  validateContactStep,
  type ContactFormData,
} from './portfolioLogic';
import {
  getRecordedAnalyticsEvents,
  resetAnalyticsStateForTests,
  trackEvent,
  trackPageView,
} from './analytics';

const BASE_CONTACT: ContactFormData = {
  need: 'Website or web app',
  name: 'Elena Lindqvist',
  company: 'Studio Nord',
  email: 'elena@studionord.se',
  timeline: '1 – 3 months',
  details: 'We need a fast editorial web platform for our autumn exhibition.',
  honeypot: '',
};

test('formatLocalClock produces 24-hour, 12-hour, and date labels', () => {
  const sample = new Date('2026-11-22T14:05:09Z');
  const snapshot = formatLocalClock(sample, 'en-US');
  assert.match(snapshot.time, /^\d{2}:\d{2}:\d{2}$/);
  assert.match(snapshot.time12h, /^\d{1,2}:\d{2}(am|pm)$/);
  assert.match(snapshot.longDate, /^\d{1,2} [A-Za-z]+, \d{4}$/);
  assert.ok(snapshot.date.length >= 6);
  assert.ok(snapshot.timeZone.length >= 2);
  assert.match(snapshot.dhakaTime12h, /^\d{1,2}:\d{2}(am|pm)$/);
  assert.equal(typeof snapshot.isAvailableDhaka, 'boolean');
});

test('extractYearDigits returns four discrete digits for slot machine display', () => {
  assert.deepEqual(extractYearDigits('2024 – Present'), ['2', '0', '2', '4']);
  assert.deepEqual(extractYearDigits('2018'), ['2', '0', '1', '8']);
  assert.deepEqual(extractYearDigits('no-year'), ['2', '0', '2', '6']);
});

test('formatProgressCounter clamps bounds and formats 01 / 05 cleanly', () => {
  assert.equal(formatProgressCounter(0, 5), '01 / 05');
  assert.equal(formatProgressCounter(2, 5), '03 / 05');
  assert.equal(formatProgressCounter(99, 5), '05 / 05');
  assert.equal(formatProgressCounter(-2, 5), '01 / 05');
});

test('validateContactStep enforces required fields across steps 1-4', () => {
  assert.equal(validateContactStep(1, { ...BASE_CONTACT, need: '' }).valid, false);
  assert.equal(validateContactStep(1, BASE_CONTACT).valid, true);

  assert.equal(validateContactStep(2, { ...BASE_CONTACT, name: 'A' }).valid, false);
  assert.equal(validateContactStep(2, BASE_CONTACT).valid, true);

  assert.equal(validateContactStep(3, { ...BASE_CONTACT, email: 'invalid-email' }).valid, false);
  assert.equal(validateContactStep(3, BASE_CONTACT).valid, true);

  assert.equal(validateContactStep(4, { ...BASE_CONTACT, details: 'Too short' }).valid, false);
  assert.equal(validateContactStep(4, BASE_CONTACT).valid, true);
});

test('buildContactMailto encodes subject/body and respects hidden honeypot', () => {
  const validResult = buildContactMailto('tafhimul6789@gmail.com', BASE_CONTACT);
  assert.equal(validResult.blockedByHoneypot, false);
  assert.ok(validResult.url.startsWith('mailto:tafhimul6789%40gmail.com?subject='));
  assert.ok(validResult.subject.includes('Website or web app'));
  assert.ok(validResult.body.includes('Hi Tafhimul,'));
  assert.ok(validResult.body.includes('Elena Lindqvist'));
  assert.ok(validResult.body.includes('elena@studionord.se'));

  const botResult = buildContactMailto('tafhimul6789@gmail.com', {
    ...BASE_CONTACT,
    honeypot: 'http://spam-bot.example',
  });
  assert.equal(botResult.blockedByHoneypot, true);
});

test('analytics records page views and custom events safely', () => {
  resetAnalyticsStateForTests();
  const pv = trackPageView('/graphic-designer', 'Graphic Designer — Tafhimul Islam Tahabi');
  assert.equal(pv.name, 'page_view');
  assert.equal(pv.params.page_path, '/graphic-designer');

  const ev = trackEvent('door_opened', { skill: 'graphic-designer' });
  assert.equal(ev.name, 'door_opened');
  assert.equal(ev.params.skill, 'graphic-designer');
  assert.equal(getRecordedAnalyticsEvents().length, 2);
});
