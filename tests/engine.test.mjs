import test from 'node:test';
import assert from 'node:assert/strict';
import { access } from 'node:fs/promises';
import { recommend, legalInItaly, byBrand, COUNTRIES } from '../js/engine.js';
import { CARS } from '../js/data/index.js';
import { PHOTOS } from '../js/data/photos.js';
import { LANGS } from '../js/i18n/index.js';

const base = { country: 'de', budget: 25000, use: 'mixed', space: 'few', fuel: 'any', licence: 'manual' };

test('every car has a unique id, a photo and a photo credit', async () => {
  assert.equal(new Set(CARS.map((c) => c.id)).size, CARS.length);
  for (const car of CARS) {
    assert.ok(PHOTOS[car.id]?.license, `credit ${car.id}`);
    await access(new URL(`../img/${car.id}.jpg`, import.meta.url));
  }
});

test('European cars have at least 4 Euro NCAP stars', () => {
  for (const car of CARS.filter((c) => c.market === 'eu')) assert.ok(car.ncap >= 4, car.id);
});

test('results stay in the market and budget', () => {
  for (const { id, market } of COUNTRIES) {
    const results = recommend(CARS, { ...base, country: id, budget: 10000 });
    assert.ok(results.length > 0, id);
    for (const { car, score } of results) {
      assert.equal(car.market, market);
      assert.ok(car.price <= 10000 && score >= 0 && score <= 100);
    }
  }
});

test('Italy removes cars over the novice power limit', () => {
  const italy = recommend(CARS, { ...base, country: 'it' });
  assert.ok(italy.every((r) => legalInItaly(r.car)));
  assert.ok(italy.length < recommend(CARS, base).length || recommend(CARS, base).every((r) => legalInItaly(r.car)));
  assert.equal(legalInItaly({ kw: 92, kg: 1100 }), false);
});

test('fuel filter and brand grouping', () => {
  const hybrid = recommend(CARS, { ...base, fuel: 'hybrid' });
  assert.ok(hybrid.every((r) => r.car.fuels.includes('hybrid')));
  assert.equal(byBrand(hybrid).reduce((n, b) => n + b.list.length, 0), hybrid.length);
});

test('every language has the same keys and every reason has text', () => {
  const keys = (o) => Object.entries(o).flatMap(([k, v]) => (v && typeof v === 'object' && !Array.isArray(v) ? keys(v).map((x) => `${k}.${x}`) : [k])).sort();
  const en = LANGS.en.dict;
  for (const [code, { dict }] of Object.entries(LANGS)) {
    assert.deepEqual(keys(dict), keys(en), code);
    assert.equal(dict.checks.length, en.checks.length, code);
    assert.equal(dict.how.length, en.how.length, code);
  }
  for (const use of ['city', 'mixed', 'highway']) {
    for (const space of ['few', 'many']) {
      for (const country of ['us', 'de']) {
        for (const { reasons } of recommend(CARS, { ...base, country, use, space })) for (const r of reasons) assert.ok(en.reasons[r], r);
      }
    }
  }
});
