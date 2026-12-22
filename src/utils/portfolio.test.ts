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
  filterWorks,
  getCategoryCounts,
  formatEditorialIndex,
  getNextLightboxIndex,
  getDirectionForLang,
  computeSwipeDelta,
  formatCounterValue,
} from './portfolio';

test('dataset integrity: 26 works, 28 client logos, 8 services, 4 proof stats, 5 timeline items & Eventocity attribution', () => {
  assert.equal(PORTFOLIO_WORKS.length, 26);
  assert.equal(CLIENT_LOGOS.length, 28);
  assert.equal(SERVICES.length, 8);
  assert.equal(PROOF_STATS.length, 4);
  assert.equal(TIMELINE_ITEMS.length, 5);

  // Ensure every work uses a compressed WebP asset and has both Arabic and English metrics
  for (const work of PORTFOLIO_WORKS) {
    assert.ok(work.image.startsWith('/assets/webp/') && work.image.endsWith('.webp'), `Expected webp for ${work.id}`);
    assert.ok(work.metric.ar.length > 5 && work.metric.en.length > 5, `Expected bilingual metric for ${work.id}`);
  }

  // Ensure all 28 brand logos point to compressed WebP assets and declare valid contrast surface
  for (const logo of CLIENT_LOGOS) {
    assert.ok(logo.image.startsWith('/assets/webp/logos/brand-') && logo.image.endsWith('.webp'), `Expected logo webp for ${logo.id}`);
    assert.ok(logo.surface === 'dark' || logo.surface === 'light', `Expected valid surface for ${logo.id}`);
  }

  // Ensure Eventocity attribution is correctly reflected in Events copy and list
  assert.ok(UI_COPY.events.subtitle.ar.includes('Eventocity'));
  assert.ok(UI_COPY.events.subtitle.en.includes('Eventocity'));
  assert.ok(EVENTS_LIST[0].partner.ar.includes('Eventocity'));
  assert.ok(EVENTS_LIST[1].partner.ar.includes('SPREX اليابانية'));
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
