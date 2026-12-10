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

module.exports = { openPage };
