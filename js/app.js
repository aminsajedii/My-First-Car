import { COUNTRIES, recommend, byBrand } from './engine.js';
import { CARS } from './data/index.js';
import { PHOTOS } from './data/photos.js';
import { LANGS } from './i18n/index.js';

const BUDGET = { USD: { min: 4000, max: 25000, step: 500, value: 10000 }, EUR: { min: 4000, max: 25000, step: 500, value: 10000 } };
const app = document.getElementById('app');
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

const store = {
  get: (k, fallback) => { try { return JSON.parse(localStorage.getItem(`mfc:${k}`)) ?? fallback; } catch { return fallback; } },
  set: (k, v) => { try { localStorage.setItem(`mfc:${k}`, JSON.stringify(v)); } catch { /* private mode */ } },
};
// Each language has its own page (/, /fa/), so links shared and indexed keep their language.
const lang = LANGS[document.documentElement.dataset.lang] ? document.documentElement.dataset.lang : 'en';
const ROOT = new URL('../', import.meta.url);
const answers = { country: 'us', budget: 10000, use: 'mixed', space: 'few', fuel: 'any', licence: 'manual', ...store.get('answers', {}) };
const t = LANGS[lang].dict;

const countryOf = () => COUNTRIES.find((c) => c.id === answers.country) ?? COUNTRIES[0];
const money = (n) => new Intl.NumberFormat(lang, { style: 'currency', currency: countryOf().currency, maximumFractionDigits: 0 }).format(n);
const ltr = (s) => `<bdi dir="ltr">${esc(s)}</bdi>`;

function chips(name, options) {
  return `<fieldset><legend>${esc(t[name])}</legend><div class="chips">${Object.entries(options).map(([value, label]) =>
    `<label class="chip"><input type="radio" name="${name}" value="${value}" ${answers[name] === value ? 'checked' : ''}>${esc(label)}</label>`).join('')}</div></fieldset>`;
}

function form() {
  const range = BUDGET[countryOf().currency];
  return `<form id="form" class="card">
    <h2>${esc(t.start)}</h2>
    <label class="field">${esc(t.country)}<select name="country">${COUNTRIES.map((c) =>
      `<option value="${c.id}" ${c.id === answers.country ? 'selected' : ''}>${esc(t.countries[c.id])}</option>`).join('')}</select></label>
    <label class="field">${esc(t.budget)}
      <output id="budgetOut">${money(answers.budget)}</output>
      <input type="range" name="budget" min="${range.min}" max="${range.max}" step="${range.step}" value="${answers.budget}">
      <small>${esc(t.budgetHint)}</small></label>
    ${chips('use', t.uses)}${chips('space', t.spaces)}${chips('fuel', t.fuels)}
    ${countryOf().market === 'eu' ? chips('licence', t.licences) : ''}
    <button class="primary">${esc(t.show)}</button>
  </form>
  <details><summary>${esc(t.howTitle)}</summary><ul>${t.how.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
    <p>${esc(t.sources)}: <a href="https://www.iihs.org/ratings/safe-vehicles-for-teens">IIHS</a> · <a href="https://www.euroncap.com">Euro NCAP</a> · <a href="https://www.adac.de/rund-ums-fahrzeug/unfall/adac-pannenstatistik/">ADAC</a></p></details>`;
}

function card({ car, score, reasons, tight }) {
  const photo = PHOTOS[car.id];
  const name = car.model.startsWith(car.brand) ? car.model : `${car.brand} ${car.model}`;
  const eu = car.market === 'eu';
  const query = encodeURIComponent(`${name} ${car.years.slice(0, 4)} used`);
  return `<article class="car">
    ${photo ? `<figure><img src="${new URL(`img/${car.id}.jpg`, ROOT).pathname}" alt="${esc(name)}" loading="lazy">
      <figcaption dir="ltr">${esc(t.photo)}: <a href="${esc(photo.source)}" target="_blank" rel="noopener">${esc(photo.author)}</a>, ${photo.licenseUrl ? `<a href="${esc(photo.licenseUrl)}" target="_blank" rel="noopener">${esc(photo.license)}</a>` : esc(photo.license)}</figcaption></figure>`
      : `<div class="nophoto">${esc(t.noPhoto)}</div>`}
    <div class="body">
      <div class="head"><h3>${ltr(name)}</h3><span class="score">${score.toLocaleString(lang)}<small>/${(100).toLocaleString(lang)} ${esc(t.match)}</small></span></div>
      <p class="price">${esc(t.from)} <strong>${money(car.price)}</strong></p>
      <p class="specs">${esc(t.years)}: ${ltr(car.years.replace('today', t.today).replace('built after', t.builtAfter))}${eu ? `<br>${esc(t.ncapTest)}: ${ltr(`${'★'.repeat(car.ncap)} (${car.ncapYear})`)}<br>${esc(t.power)}: ${ltr(`${car.kw} kW`)} · ${esc(t.weight)}: ${ltr(`${car.kg} kg`)}` : ''}</p>
      <ul>${reasons.map((r) => `<li class="${r === 'weakBattery' ? 'warn' : ''}">${esc(t.reasons[r])}</li>`).join('')}</ul>
      ${car.avoid ? `<p class="warn">${esc(t.avoid)}: ${ltr(car.avoid)}</p>` : ''}
      ${eu && answers.licence === 'auto' ? `<p class="warn">${esc(t.autoNote)}</p>` : ''}
      ${tight ? `<p class="warn">${esc(t.tight)}</p>` : ''}
      <a href="https://www.google.com/search?tbm=isch&q=${query}" target="_blank" rel="noopener">${esc(t.search)}</a>
    </div></article>`;
}

function results(brand) {
  const all = recommend(CARS, answers);
  const eu = countryOf().market === 'eu';
  const notes = `<p class="note">${esc(eu ? t.priceEu : t.priceUs)}</p>${answers.country === 'it' ? `<p class="note">${esc(t.italy)}</p>` : ''}`;
  const checks = `<section class="card"><h2>${esc(t.checkTitle)}</h2><ul>${t.checks.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></section>`;
  if (!all.length) return `<p class="card">${esc(t.none)}</p>`;
  // A changed answer can leave the open brand empty; then show the overview again.
  const list = all.filter((r) => r.car.brand === brand);
  if (list.length) {
    return `<a class="back" href="#/">${esc(t.allBrands)}</a><h2>${ltr(brand)}</h2>${notes}<div class="cars">${list.map(card).join('')}</div>${checks}`;
  }
  return `<h2>${esc(t.brands)}</h2><p class="lead">${esc(t.brandsHint)}</p>
    <div class="brands">${byBrand(all).map(({ brand: b, list: cars }) =>
      `<a href="#/brand/${encodeURIComponent(b)}"><strong>${ltr(b)}</strong><small>${esc(t.cars(cars.length))}</small></a>`).join('')}</div>
    <h2>${esc(t.top)}</h2>${notes}<div class="cars">${all.slice(0, 6).map(card).join('')}</div>${checks}`;
}

const openBrand = () => {
  const [, page, arg] = location.hash.split('/');
  return page === 'brand' ? decodeURIComponent(arg ?? '') : '';
};
const panel = () => document.getElementById('results');
const narrow = matchMedia('(max-width: 800px)');

// Only the results are redrawn while answering, so the form keeps focus and the slider keeps dragging.
function showResults() { panel().innerHTML = results(openBrand()); }

function render() {
  app.innerHTML = `<h1>${esc(t.tagline)}</h1>
    <div class="layout"><aside>${form()}</aside><section id="results">${results(openBrand())}</section></div>`;
}

app.addEventListener('input', (e) => {
  const { name, value } = e.target;
  if (!name) return;
  answers[name] = name === 'budget' ? Number(value) : value;
  store.set('answers', answers);
  if (name === 'budget') document.getElementById('budgetOut').textContent = money(answers.budget);
  if (name === 'country') { // currency and licence question depend on it
    render();
    app.querySelector('[name="country"]').focus();
  } else showResults();
});
// The button is only visible on narrow screens, where the results sit below the form.
app.addEventListener('submit', (e) => { e.preventDefault(); panel().scrollIntoView({ behavior: 'smooth' }); });

const themeButton = document.getElementById('theme');
function showTheme() {
  const dark = document.documentElement.dataset.theme === 'dark';
  const label = dark ? t.lightMode : t.darkMode;
  themeButton.textContent = dark ? '☀️' : '🌙';
  themeButton.title = label;
  themeButton.setAttribute('aria-label', label);
}
themeButton.addEventListener('click', () => {
  const theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = theme;
  store.set('theme', theme);
  showTheme();
});

const select = document.getElementById('lang');
select.value = lang;
select.addEventListener('change', () => { location.href = new URL(select.value === 'en' ? './' : `${select.value}/`, ROOT).href + location.hash; });
addEventListener('hashchange', () => {
  showResults();
  if (narrow.matches || panel().getBoundingClientRect().top < 0) panel().scrollIntoView();
});
render();
showTheme();
