import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CLIENT_LOGOS,
  EVENTS_LIST,
  PORTFOLIO_WORKS,
  PROOF_STATS,
  SERVICES,
  TIMELINE_ITEMS,
  UI_COPY,
} from '../data/content';
import {
  BEFORE_AFTER_STUDIES,
  PITCH_FAQ_ITEMS,
  ROI_INDUSTRIES,
} from '../data/interactiveContent';
import {
  filterWorks,
  getCategoryCounts,
  formatEditorialIndex,
  getNextLightboxIndex,
  getDirectionForLang,
  computeSwipeDelta,
  formatCounterValue,
} from './portfolio';
import {
  buildWhatsAppUrl,
  estimateCampaignRoi,
  formatMoneyCompact,
  getAvailabilityText,
  getContextualWhatsAppMessage,
  matchPitchAssistantAnswer,
} from './conversion';

test('dataset integrity: 26 works, 32 client logos (8 GCC + 24 Egypt), 40+ brands copy, 8 services, 4 proof stats, 5 timeline items & Eventocity attribution', () => {
  assert.equal(PORTFOLIO_WORKS.length, 26);
  assert.equal(CLIENT_LOGOS.length, 32);
  assert.equal(SERVICES.length, 8);
  assert.equal(PROOF_STATS.length, 4);
  assert.equal(TIMELINE_ITEMS.length, 5);

  assert.ok(UI_COPY.proof.clientsLead.ar.includes('40+'));
  assert.ok(UI_COPY.proof.clientsLead.en.includes('40+'));

  const expectedGcc = new Set([
    'Help2',
    'AS International',
    'Nile Eagle',
    'Gift & Toys',
    'Crazy Toys',
    '360 Ballons',
    "Party — Let's Party",
    'Labor Union',
  ]);
  const actualGcc = CLIENT_LOGOS.filter((l) => l.region.en === 'GCC').map((l) => l.name);
  assert.equal(actualGcc.length, 8);
  assert.deepEqual(new Set(actualGcc), expectedGcc);

  const actualEgypt = CLIENT_LOGOS.filter((l) => l.region.en === 'Egypt');
  assert.equal(actualEgypt.length, CLIENT_LOGOS.length - 8);
  assert.ok(actualEgypt.some((l) => l.name === 'H2B New Construction'));

  for (const work of PORTFOLIO_WORKS) {
    assert.ok(work.image.startsWith('/assets/webp/') && work.image.endsWith('.webp'), `Expected webp for ${work.id}`);
    assert.ok(work.metric.ar.length > 5 && work.metric.en.length > 5, `Expected bilingual metric for ${work.id}`);
  }

  for (const logo of CLIENT_LOGOS) {
    assert.ok(logo.image.startsWith('/assets/webp/logos/brand-') && logo.image.endsWith('.webp'), `Expected logo webp for ${logo.id}`);
    assert.ok(logo.surface === 'dark' || logo.surface === 'light', `Expected valid surface for ${logo.id}`);
  }

  assert.ok(UI_COPY.events.subtitle.ar.includes('Eventocity'));
  assert.ok(UI_COPY.events.subtitle.en.includes('Eventocity'));
  assert.ok(EVENTS_LIST[0].partner.ar.includes('Eventocity'));
  assert.ok(EVENTS_LIST[1].partner.ar.includes('SPREX اليابانية'));
});

test('interactive conversion datasets: 3 before/after studies, 4 ROI industries, 5 pitch FAQs', () => {
  assert.equal(BEFORE_AFTER_STUDIES.length, 3);
  assert.equal(ROI_INDUSTRIES.length, 4);
  assert.equal(PITCH_FAQ_ITEMS.length, 5);
});

test('category counts add up to 26 and filterWorks matches counts', () => {
  const counts = getCategoryCounts(PORTFOLIO_WORKS);
  assert.equal(counts.all, 26);
  assert.equal(counts.campaigns, 3);
  assert.equal(counts.social, 8);
  assert.equal(counts.photo, 4);
  assert.equal(counts.packaging, 4);
  assert.equal(counts.websites, 3);
  assert.equal(counts.branding, 4);

  const sum =
    counts.campaigns +
    counts.social +
    counts.photo +
    counts.packaging +
    counts.websites +
    counts.branding;
  assert.equal(sum, 26);

  assert.equal(filterWorks(PORTFOLIO_WORKS, 'all').length, 26);
  assert.equal(filterWorks(PORTFOLIO_WORKS, 'campaigns').length, 3);
  assert.equal(filterWorks(PORTFOLIO_WORKS, 'social').length, 8);
});

test('editorial numbering pads cleanly to 01 / 26 format', () => {
  assert.equal(formatEditorialIndex(1, 26), '01 / 26');
  assert.equal(formatEditorialIndex(9, 26), '09 / 26');
  assert.equal(formatEditorialIndex(26, 26), '26 / 26');
  assert.equal(formatEditorialIndex(2, 3), '02 / 03');
});

test('lightbox wraparound navigation works in both directions', () => {
  assert.equal(getNextLightboxIndex(0, -1, 26), 25);
  assert.equal(getNextLightboxIndex(25, 1, 26), 0);
  assert.equal(getNextLightboxIndex(5, 1, 26), 6);
  assert.equal(getNextLightboxIndex(0, 1, 0), 0);
});

test('language direction and RTL/LTR swipe delta behave properly', () => {
  assert.equal(getDirectionForLang('ar'), 'rtl');
  assert.equal(getDirectionForLang('en'), 'ltr');

  assert.equal(computeSwipeDelta(200, 120, 'ltr'), 1);
  assert.equal(computeSwipeDelta(120, 200, 'ltr'), -1);
  assert.equal(computeSwipeDelta(120, 200, 'rtl'), 1);
  assert.equal(computeSwipeDelta(200, 120, 'rtl'), -1);
  assert.equal(computeSwipeDelta(100, 120, 'ltr'), 0);
});

test('counter display formatter rounds and attaches prefix/suffix', () => {
  assert.equal(formatCounterValue(29.7, '', 'x'), '30x');
  assert.equal(formatCounterValue(40, '+', '%'), '+40%');
  assert.equal(formatCounterValue(150, 'EGP ', 'K'), 'EGP 150K');
});

test('dynamic WhatsApp pre-fill encodes contextual Arabic and English messages cleanly', () => {
  const arMsg = getContextualWhatsAppMessage('ar', { source: 'portfolio', label: 'حلواني الشيبى' });
  assert.ok(arMsg.includes('حلواني الشيبى'));
  const url = buildWhatsAppUrl(arMsg);
  assert.ok(url.startsWith('https://wa.me/201021252183?text='));
  assert.equal(decodeURIComponent(url.split('?text=')[1]), arMsg);

  const enServiceMsg = getContextualWhatsAppMessage('en', { source: 'service', label: 'Event Operations' });
  assert.ok(enServiceMsg.includes('Event Operations'));
});

test('ROI estimator returns valid ranges, budget split summing to 100%, and currency formatting', () => {
  const est = estimateCampaignRoi('ecommerce', 100000, 'EGP');
  assert.ok(est.minRoas > 0 && est.maxRoas > est.minRoas);
  assert.ok(est.minRevenue >= 100000 * est.minRoas - 1);
  assert.equal(est.budgetSplit.acquisition + est.budgetSplit.retargeting + est.budgetSplit.testing, 100);
  assert.equal(formatMoneyCompact(50000, 'EGP', 'en'), 'EGP 50,000');
  assert.equal(formatMoneyCompact(2500, 'USD', 'ar'), '$2,500');
});

test('live availability badge resolves current month and pitch assistant matches intents', () => {
  const decDate = new Date(2026, 11, 22);
  assert.equal(getAvailabilityText('ar', decDate), 'متاح حالياً لمشروعين جدد في ديسمبر');
  assert.equal(getAvailabilityText('en', decDate), 'Available for 2 new projects in December');

  const ksaMatch = matchPitchAssistantAnswer('بتشتغل في السعودية والخليج؟', 'ar');
  assert.ok(ksaMatch.answer.includes('السعودية'));

  const eventMatch = matchPitchAssistantAnswer('Do you manage live events?', 'en');
  assert.ok(eventMatch.answer.includes('Eventocity'));
});
