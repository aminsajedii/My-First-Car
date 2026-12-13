// Filtering and scoring. Pure functions; no text, only reason keys the UI translates.
export const COUNTRIES = [
  { id: 'us', market: 'us', currency: 'USD' },
  { id: 'de', market: 'eu', currency: 'EUR' },
  { id: 'fr', market: 'eu', currency: 'EUR' },
  { id: 'it', market: 'eu', currency: 'EUR' },
  { id: 'es', market: 'eu', currency: 'EUR' },
  { id: 'nl', market: 'eu', currency: 'EUR' },
  { id: 'fi', market: 'eu', currency: 'EUR' },
  { id: 'other', market: 'eu', currency: 'EUR' },
];

// Italy, novice drivers (first 3 years): max 75 kW per tonne and max 105 kW.
export const ITALY = { kwPerTonne: 75, kw: 105, years: 3 };
export const legalInItaly = (car) => car.kw <= ITALY.kw && car.kw / (car.kg / 1000) <= ITALY.kwPerTonne;

// Share of the budget kept back for insurance, registration and first repairs (our rule of thumb).
export const RESERVE = 0.15;

const SIZE_FIT = {
  city: { small: 10, compact: 7, mid: 2, suv: 3 },
  mixed: { small: 7, compact: 10, mid: 7, suv: 7 },
  highway: { small: 3, compact: 8, mid: 10, suv: 9 },
};
const SPACE_FIT = {
  few: { small: 10, compact: 9, mid: 7, suv: 7 },
  many: { small: 2, compact: 6, mid: 10, suv: 10 },
};
const EURO_POINTS = { 5: 34, 4: 24 };

function safety(car) {
  if (car.market === 'us') {
    const best = car.tier === 'best';
    return { points: best ? 50 : 36, reason: best ? 'safetyBest' : 'safetyGood' };
  }
  // Newer test protocols are stricter, so a recent rating is worth more than an old one.
  const recency = car.ncapYear >= 2020 ? 16 : car.ncapYear >= 2017 ? 11 : 5;
  return { points: EURO_POINTS[car.ncap] + recency, reason: 'safetyNcap' };
}

export function evaluate(car, answers) {
  const country = COUNTRIES.find((c) => c.id === answers.country);
  if (car.market !== country.market) return null;
  if (car.price > answers.budget) return null;
  if (answers.fuel !== 'any' && !car.fuels.includes(answers.fuel)) return null;
  if (country.id === 'it' && !legalInItaly(car)) return null;

  const safe = safety(car);
  const reasons = [safe.reason];
  const use = SIZE_FIT[answers.use][car.size];
  const space = SPACE_FIT[answers.space][car.size];
  if (use >= 9) reasons.push(`use_${answers.use}`);
  if (space >= 9 && answers.space === 'many') reasons.push('spacious');

  // Europe: less power means a calmer car and usually cheaper insurance.
  // US: the IIHS list already leaves out high-power cars, so every entry gets the same.
  let power = 12;
  if (car.market === 'eu') {
    power = car.kw <= 66 ? 15 : car.kw <= 81 ? 12 : car.kw <= 96 ? 8 : 4;
    if (power === 15) reasons.push('modestPower');
  }

  const left = 1 - car.price / answers.budget;
  const money = left >= RESERVE ? 15 : Math.round((left / RESERVE) * 10);
  if (left >= RESERVE) reasons.push('budgetRoom');

  let extra = 0;
  if (car.reliability === 'good') { extra = 5; reasons.push('reliable'); }
  if (car.reliability === 'weak') { extra = -5; reasons.push('weakBattery'); }

  const score = Math.max(0, Math.min(100, Math.round(safe.points * 0.9 + use + space + power + money + extra)));
  return { car, score, reasons, tight: left < RESERVE };
}

export const recommend = (cars, answers) =>
  cars.map((car) => evaluate(car, answers)).filter(Boolean).sort((a, b) => b.score - a.score || a.car.price - b.car.price);

export function byBrand(results) {
  const brands = new Map();
  for (const r of results) brands.set(r.car.brand, [...(brands.get(r.car.brand) ?? []), r]);
  return [...brands].map(([brand, list]) => ({ brand, list })).sort((a, b) => b.list[0].score - a.list[0].score || b.list.length - a.list.length);
}
