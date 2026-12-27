import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { CURATED_SCHEMES } from '../src/data/schemes.js';
import { OFFICES } from '../src/data/offices.js';
import { containsSensitiveNumber, isSafeHttpUrl } from '../src/utils/formatters.js';

test('all curated schemes have valid HTTPS official source URLs and verification dates', () => {
  assert.ok(CURATED_SCHEMES.length >= 6);
  for (const s of CURATED_SCHEMES) {
    assert.ok(isSafeHttpUrl(s.officialSource.url), `Invalid URL for ${s.id}`);
    assert.match(s.officialSource.lastVerifiedDate, /^\d{4}-\d{2}-\d{2}$/);
    assert.equal(s.officialSource.recordMode, 'demo_curated');
    assert.ok(s.name.en && s.name.bn && s.name.hi, `Missing localized names for ${s.id}`);
    assert.ok(s.documents.length > 0, `Missing documents for ${s.id}`);
    assert.ok(s.fitQuestions.length > 0, `Missing fit questions for ${s.id}`);
  }
});

test('all office contacts have valid URLs and explicit local-confirmation flags when unverified locally', () => {
  for (const o of OFFICES) {
    assert.ok(isSafeHttpUrl(o.officialWebsite), `Invalid website for ${o.id}`);
    assert.ok(isSafeHttpUrl(o.sourceUrl), `Invalid sourceUrl for ${o.id}`);
    if (o.verificationStatus === 'needs_local_confirmation') {
      assert.match(
        o.verificationNote.en,
        /Office details need confirmation from an official source/i
      );
    }
  }
});

test('sensitive number detector flags Aadhaar-like 12-digit patterns', () => {
  assert.equal(containsSensitiveNumber('My number is 1234 5678 9012'), true);
  assert.equal(containsSensitiveNumber('Ask at counter on Tuesday morning'), false);
});

test('.env.example contains no real Gemini or Google Maps API keys', () => {
  const envExample = fs.readFileSync('.env.example', 'utf8');
  assert.equal(/AIzaSy[0-9A-Za-z_-]{20,}/.test(envExample), false);
  assert.equal(/AQ\.[0-9A-Za-z_-]{20,}/.test(envExample), false);
});
