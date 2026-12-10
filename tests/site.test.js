const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const path = require('node:path');
const { chromium } = require('playwright');

const PORT = 8765;
const BASE = `http://localhost:${PORT}/`;
let server, browser;

before(async () => {
  server = spawn('python3', ['-m', 'http.server', String(PORT)], {
    cwd: path.join(__dirname, '..'), stdio: 'ignore',
  });
  for (let i = 0; i < 50; i++) {
    try { await fetch(BASE); break; } catch { await new Promise(r => setTimeout(r, 100)); }
  }
  browser = await chromium.launch();
});

after(async () => {
  await browser?.close();
  server?.kill();
});

async function openPage({ width = 1280, colorScheme = 'light', javaScriptEnabled = true } = {}) {
  const context = await browser.newContext({ viewport: { width, height: 800 }, colorScheme, javaScriptEnabled });
  const page = await context.newPage();
  page.errors = [];
  page.on('console', m => { if (m.type() === 'error') page.errors.push(m.text()); });
  page.on('pageerror', e => page.errors.push(String(e)));
  const res = await page.goto(BASE);
  page.status = res.status();
  return page;
}

const CV = 'assets/CV_ClydeEnriqueTan_DEC_2026.pdf';

test('skeleton: sections in order', async () => {
  const page = await openPage();
  const ids = await page.$$eval('section[id]', s => s.map(e => e.id));
  assert.deepEqual(ids, ['about', 'skills', 'work', 'experience', 'certifications', 'education', 'contact']);
});

test('skeleton: nav links target sections', async () => {
  const page = await openPage();
  const hrefs = await page.$$eval('nav a[href^="#"]', a => a.map(e => e.getAttribute('href')));
  assert.ok(hrefs.length >= 6, `expected nav links, got ${hrefs.length}`);
  for (const h of hrefs) assert.ok(await page.$(h), `missing target ${h}`);
});

test('skeleton: no console errors', async () => {
  const page = await openPage();
  await page.waitForLoadState('load');
  assert.equal(page.status, 200);
  assert.deepEqual(page.errors, []);
});

test('cv: link resolves', async () => {
  const page = await openPage();
  assert.ok(await page.$(`a[href="${CV}"]`), 'CV link missing');
  const res = await fetch(BASE + CV);
  assert.equal(res.status, 200);
  assert.match(res.headers.get('content-type'), /pdf/);
});

const text = (page, sel) => page.$eval(sel, e => e.textContent.replace(/\s+/g, ' ').trim());

test('hero', async () => {
  const page = await openPage();
  assert.equal(await text(page, 'h1'), 'Clyde Enrique Tan');
  assert.match(await text(page, '.hero'), /Salesforce Technical Architect/);
  const stats = await text(page, '.stats');
  for (const n of ['8', '18', '7']) assert.match(stats, new RegExp(`\\b${n}\\b`));
  assert.ok(await page.$(`.hero a[href="${CV}"]`), 'hero CV link');
  assert.ok(await page.$('.hero a[href="#contact"]'), 'hero contact link');
});

test('skills', async () => {
  const page = await openPage();
  const heads = await page.$$eval('#skills h3', h => h.map(e => e.textContent.trim()));
  assert.deepEqual(heads, ['Architecture & design', 'Development', 'Leadership', 'DevOps & AI']);
});

test('work', async () => {
  const page = await openPage();
  const cases = await page.$$eval('#work .case', c => c.map(e => e.textContent));
  assert.equal(cases.length, 4);
  for (const c of cases) for (const l of ['Problem', 'Approach', 'Outcome']) assert.ok(c.includes(l), `case missing ${l}`);
  assert.doesNotMatch(await text(page, 'body'), /Capgemini client|PLDT|Globe/);
});

test('experience', async () => {
  const page = await openPage();
  const jobs = await page.$$eval('#experience .job', j => j.map(e => e.textContent));
  assert.equal(jobs.length, 7);
  assert.match(jobs[0], /Salesforce Technical Architect/);
  assert.match(jobs[0], /VISEO/);
  assert.match(jobs[6], /Accenture/);
});

test('certifications', async () => {
  const page = await openPage();
  assert.equal((await page.$$('#certifications li')).length, 18);
  const heads = (await page.$$eval('#certifications .cert-group h3', h => h.map(e => e.textContent))).join('|');
  for (const g of ['Architect (7)', 'Developer & Admin (6)', 'Consultant, Specialist & AI (5)']) assert.ok(heads.includes(g), g);
});

test('education', async () => {
  const page = await openPage();
  const t = await text(page, '#education');
  assert.match(t, /BS Computer Science/);
  assert.match(t, /Christ the King College/);
});

test('contact', async () => {
  const page = await openPage();
  for (const h of ['mailto:clydeenriquetan@gmail.com', 'tel:+639569506223',
    'https://www.linkedin.com/in/clydeetan/', 'https://www.salesforce.com/trailblazer/tanclydee']) {
    assert.ok(await page.$(`#contact a[href="${h}"]`), `missing ${h}`);
  }
  const ext = await page.$$eval('a[href^="http"]', a => a.map(e => [e.target, e.rel]));
  assert.ok(ext.length >= 2, 'external links');
  for (const [t, r] of ext) { assert.equal(t, '_blank'); assert.match(r, /noopener/); }
});

test('layout: no horizontal scroll at 375px', async () => {
  const page = await openPage({ width: 375 });
  const w = await page.evaluate(() => document.documentElement.scrollWidth);
  assert.ok(w <= 375, `scrollWidth ${w}`);
});

test('nav: mobile toggle', async () => {
  const page = await openPage({ width: 375 });
  const link = page.locator('nav a[href="#skills"]');
  const toggle = page.locator('.nav-toggle');
  assert.equal(await link.isVisible(), false, 'links hidden initially');
  await toggle.click();
  assert.equal(await link.isVisible(), true, 'links visible after toggle');
  assert.equal(await toggle.getAttribute('aria-expanded'), 'true');
  await link.click();
  assert.equal(await link.isVisible(), false, 'links hidden after choosing');
  assert.equal(await toggle.getAttribute('aria-expanded'), 'false');
});

test('nav: works without JS', async () => {
  const page = await openPage({ width: 375, javaScriptEnabled: false });
  assert.equal(await page.locator('nav a[href="#skills"]').isVisible(), true);
});

const bgLum = page => page.evaluate(() => {
  const [r, g, b] = getComputedStyle(document.body).backgroundColor.match(/\d+/g).map(Number);
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
});

test('theme: dark mode', async () => {
  const light = await bgLum(await openPage({ colorScheme: 'light' }));
  const dark = await bgLum(await openPage({ colorScheme: 'dark' }));
  assert.notEqual(light, dark);
  assert.ok(dark < 0.2, `dark luminance ${dark}`);
});

test('a11y: focus visible', async () => {
  const page = await openPage();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  const style = await page.evaluate(() => getComputedStyle(document.activeElement).outlineStyle);
  assert.notEqual(style, 'none');
});

test('meta', async () => {
  const page = await openPage();
  for (const sel of ['meta[name="description"]', 'meta[property="og:title"]', 'meta[property="og:description"]',
    'meta[property="og:url"][content="https://clydeetan.github.io/"]', 'meta[name="viewport"]',
    'link[rel="icon"][href="favicon.svg"]']) {
    assert.ok(await page.$(sel), `missing ${sel}`);
  }
  assert.equal((await fetch(BASE + 'favicon.svg')).status, 200);
});

test('fix: hero links to LinkedIn and Trailhead', async () => {
  const page = await openPage();
  for (const h of ['https://www.linkedin.com/in/clydeetan/', 'https://www.salesforce.com/trailblazer/tanclydee']) {
    assert.ok(await page.$(`.hero a[href="${h}"]`), `hero missing ${h}`);
  }
});

test('fix: js class set before deferred script (no mobile nav flash)', async () => {
  const context = await browser.newContext({ viewport: { width: 375, height: 800 } });
  const page = await context.newPage();
  await page.route('**/script.js', r => r.abort());
  await page.goto(BASE);
  assert.equal(await page.evaluate(() => document.documentElement.classList.contains('js')), true);
});

test('fix: case studies claim nothing beyond the CV', async () => {
  const page = await openPage();
  assert.doesNotMatch(await text(page, '#work'),
    /shaped the data model|A working commission application|promoted to Technical Lead within 6 months/);
});

module.exports = { openPage };
