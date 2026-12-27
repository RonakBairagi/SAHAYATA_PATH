import assert from 'node:assert/strict';
import test from 'node:test';
import { CURATED_SCHEMES } from '../src/data/schemes.js';
import { evaluateSchemeFit } from '../src/utils/eligibilityEngine.js';

const lakshmir = CURATED_SCHEMES.find((s) => s.id === 'lakshmir-bhandar')!;
const swasthya = CURATED_SCHEMES.find((s) => s.id === 'swasthya-sathi')!;

const ALLOWED_LABELS = new Set([
  'MAY_FIT',
  'CHECK_ONE_MORE_CONDITION',
  'NOT_ENOUGH_INFORMATION',
]);

test('returns NOT_ENOUGH_INFORMATION when required answers are empty', () => {
  const res = evaluateSchemeFit(lakshmir, {});
  assert.equal(res.label, 'NOT_ENOUGH_INFORMATION');
  assert.ok(ALLOWED_LABELS.has(res.label));
  assert.ok(res.unansweredRequired.length > 0);
});

test('returns MAY_FIT only when all required answers match official conditions', () => {
  const res = evaluateSchemeFit(lakshmir, {
    lb_resident: 'yes',
    lb_woman_age: 'yes',
    lb_swasthya: 'yes',
    lb_govt_job: 'no',
    lb_single_bank: 'yes',
    lb_caste_cert: 'not_applicable',
  });
  assert.equal(res.label, 'MAY_FIT');
  assert.equal(res.uncertainConditions.length, 0);
  assert.equal(res.mismatchConditions.length, 0);
  assert.ok(!/approved|guaranteed eligible|confirmed beneficiary/i.test(res.summary.en.replace('not approval or guaranteed eligibility', '')));
});

test('returns CHECK_ONE_MORE_CONDITION for "I don\'t know" / bank seeding unsure', () => {
  const res = evaluateSchemeFit(lakshmir, {
    lb_resident: 'yes',
    lb_woman_age: 'yes',
    lb_swasthya: 'yes',
    lb_govt_job: 'no',
    lb_single_bank: 'unsure',
  });
  assert.equal(res.label, 'CHECK_ONE_MORE_CONDITION');
  assert.equal(res.uncertainConditions.length, 1);
  assert.equal(res.uncertainConditions[0].questionId, 'lb_single_bank');
});

test('returns CHECK_ONE_MORE_CONDITION when an answer differs from official rule (60+)', () => {
  const res = evaluateSchemeFit(lakshmir, {
    lb_resident: 'yes',
    lb_woman_age: 'over_60',
    lb_swasthya: 'yes',
    lb_govt_job: 'no',
    lb_single_bank: 'yes',
  });
  assert.equal(res.label, 'CHECK_ONE_MORE_CONDITION');
  assert.equal(res.mismatchConditions.length, 1);
  assert.equal(res.mismatchConditions[0].questionId, 'lb_woman_age');
});

test('handles "Prefer not to answer" gracefully as uncertainty', () => {
  const res = evaluateSchemeFit(lakshmir, {
    lb_resident: 'yes',
    lb_woman_age: 'prefer_not',
    lb_swasthya: 'yes',
    lb_govt_job: 'no',
    lb_single_bank: 'yes',
  });
  assert.equal(res.label, 'CHECK_ONE_MORE_CONDITION');
  assert.equal(res.uncertainConditions.length, 1);
});

test('never emits prohibited approval labels across sample schemes', () => {
  const res = evaluateSchemeFit(swasthya, {
    ss_resident: 'yes',
    ss_other_cover: 'no',
    ss_ration: 'yes',
  });
  assert.ok(ALLOWED_LABELS.has(res.label));
  assert.equal(res.label, 'MAY_FIT');
});
