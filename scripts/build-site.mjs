// Builds the publishable site into _site/: one ready page per language, sitemap, robots and 404.
// SITE_URL is the final address of the site (GitHub Actions passes it in).
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CARS } from '../js/data/index.js';
import { LANGS, DEFAULT_LANG as DEFAULT } from '../js/i18n/index.js';
const root = fileURLToPath(new URL('..', import.meta.url));
const out = process.env.OUT_DIR || join(root, '_site');
const site = (process.env.SITE_URL || 'https://aminsajedii.github.io/My-First-Car/').replace(/\/*$/, '/');

const escape = (text) => String(text).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const urlFor = (code) => (code === DEFAULT ? site : `${site}${code}/`);
const list = (items) => `<ul>${items.map((x) => `<li>${escape(x)}</li>`).join('')}</ul>`;

// Readable text for search engines and for visitors without JavaScript; the app replaces it.
function content(t) {
  const cars = (market, heading) => `    <h2>${escape(heading)}</h2>
    <ul>${CARS.filter((c) => c.market === market).map((c) =>
    `<li><bdi dir="ltr">${escape(c.model.startsWith(c.brand) ? c.model : `${c.brand} ${c.model}`)} (${escape(c.years.replace('today', t.today).replace('built after', t.builtAfter))})</bdi></li>`).join('')}</ul>`;
  return `    <h1>${escape(t.tagline)}</h1>
    <p>${escape(t.description)}</p>
    <h2>${escape(t.howTitle)}</h2>
    ${list(t.how)}
${cars('us', t.listUs)}
${cars('eu', t.listEu)}
    <h2>${escape(t.checkTitle)}</h2>
    ${list(t.checks)}`;
}

function page(template, code) {
  const { dict: t, locale } = LANGS[code];
  const alternates = [...Object.keys(LANGS).map((c) => [c, urlFor(c)]), ['x-default', urlFor(DEFAULT)]]
    .map(([c, url]) => `  <link rel="alternate" hreflang="${c}" href="${url}">`).join('\n');
  const jsonLd = JSON.stringify({
    '@context': 'https://schema.org', '@type': 'WebApplication',
    name: t.title, url: urlFor(code), description: t.description, inLanguage: code, image: `${site}og-${code}.jpg`,
    applicationCategory: 'UtilitiesApplication', operatingSystem: 'Any', isAccessibleForFree: true,
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR' },
  }).replaceAll('<', '\\u003c');
  const languages = Object.entries(LANGS).map(([c, { name }]) => `<option value="${c}"${c === code ? ' selected' : ''}>${name}</option>`).join('');
  const localeAlternates = Object.entries(LANGS).filter(([c]) => c !== code)
    .map(([, l]) => `  <meta property="og:locale:alternate" content="${l.locale}">`).join('\n');
  const raw = { alternates, jsonLd, languages, localeAlternates, content: content(t) };
  const text = {
    lang: code, dir: t.dir, title: t.pageTitle, shareTitle: t.pageTitle, description: t.description,
    url: urlFor(code), ogImage: `${site}og-${code}.jpg`, ogLocale: locale,
    base: code === DEFAULT ? './' : '../',
  };
  return template.replace(/\{\{(\w+)\}\}/g, (_, key) => {
      if (key in raw) return raw[key];
      if (key in text) return escape(text[key]);
      throw new Error(`unknown placeholder ${key}`);
    });
}

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
for (const dir of ['css', 'js', 'img']) cpSync(join(root, dir), join(out, dir), { recursive: true });
// Everything in public/ goes to the site root (icons, share images, Search Console file).
cpSync(join(root, 'public'), out, { recursive: true });

const template = readFileSync(join(root, 'src/template.html'), 'utf8');
for (const code of Object.keys(LANGS)) {
  const dir = code === DEFAULT ? out : join(out, code);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'index.html'), page(template, code));
}

const links = Object.keys(LANGS).map((c) => `    <xhtml:link rel="alternate" hreflang="${c}" href="${urlFor(c)}"/>`).join('\n');
writeFileSync(join(out, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${Object.keys(LANGS).map((code) => `  <url>\n    <loc>${urlFor(code)}</loc>\n${links}\n  </url>`).join('\n')}
</urlset>
`);
writeFileSync(join(out, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${site}sitemap.xml\n`);
writeFileSync(join(out, '404.html'), `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex"><title>Page not found | My First Car</title></head>
<body style="font-family:system-ui;text-align:center;padding:64px 16px"><h1>Page not found</h1>
<p><a href="${site}">Go to My First Car</a></p></body></html>
`);
console.log(`built ${Object.keys(LANGS).length} pages for ${site} in ${out}`);
