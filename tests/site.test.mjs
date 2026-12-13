import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, existsSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { LANGS } from '../js/i18n/index.js';

test('build writes pages with search and share tags', () => {
  const out = mkdtempSync(join(tmpdir(), 'mfc-'));
  const site = 'https://example.org/car/';
  execFileSync(process.execPath, [fileURLToPath(new URL('../scripts/build-site.mjs', import.meta.url))], { env: { ...process.env, OUT_DIR: out, SITE_URL: site } });
  for (const [dir, lang] of Object.keys(LANGS).map((c) => [c === 'en' ? '' : `${c}/`, c])) {
    const html = readFileSync(join(out, dir, 'index.html'), 'utf8');
    assert.ok(!html.includes('{{'));
    assert.ok(html.includes(`<link rel="canonical" href="${site}${dir}">`));
    assert.ok(html.includes(`<meta property="og:image" content="${site}og-${lang}.jpg">`));
    assert.ok(html.includes('hreflang="x-default"'));
    assert.ok(existsSync(join(out, `og-${lang}.jpg`)));
    JSON.parse(html.match(/ld\+json">(.*?)<\/script>/s)[1]);
  }
  assert.ok(readFileSync(join(out, 'sitemap.xml'), 'utf8').includes(`<loc>${site}fa/</loc>`));
  rmSync(out, { recursive: true, force: true });
});
