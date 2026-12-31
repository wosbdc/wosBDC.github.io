// tools/test_v350_lifetime_attendance_headless.cjs
// Verifies wosBDC v3.5.0 Option A Lifetime Attendance (Done/Total + % + Alliance Members % pill)

const http = require('http');
const fs = require('fs');
const path = require('path');
const assert = require('assert');

const PORT = 8139;
const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');

let puppeteer = null;
for (const p of [
  'puppeteer-core',
  'puppeteer',
  path.resolve(__dirname, '../../../pup/node_modules/puppeteer-core'),
  'C:\\Users\\Brian\\Documents\\antigravity\\pup\\node_modules\\puppeteer-core',
]) {
  try { puppeteer = require(p); if (puppeteer) break; } catch (_) {}
}

const chromePath = [
  process.env.CHROME_BIN,
  process.env.PUPPETEER_EXECUTABLE_PATH,
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
].filter(Boolean).find(p => fs.existsSync(p));

function startStaticServer() {
  const mime = {
    '.html': 'text/html; charset=utf-8',
    '.js': 'application/javascript; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.svg': 'image/svg+xml',
    '.png': 'image/png',
    '.ico': 'image/x-icon',
    '.webp': 'image/webp',
    '.woff2': 'font/woff2',
  };
  return new Promise((resolve, reject) => {
    const srv = http.createServer((req, res) => {
      let cleanUrl = (req.url || '/').split('?')[0];
      if (cleanUrl === '/') cleanUrl = '/index.html';
      const fp = path.join(DIST_DIR, cleanUrl);
      if (fs.existsSync(fp) && fs.statSync(fp).isFile()) {
        res.writeHead(200, { 'Content-Type': mime[path.extname(fp).toLowerCase()] || 'application/octet-stream' });
        fs.createReadStream(fp).pipe(res);
      } else {
        res.writeHead(404);
        res.end('Not found');
      }
    });
    srv.on('error', reject);
    srv.listen(PORT, '127.0.0.1', () => resolve(srv));
  });
}

(async () => {
  assert(puppeteer && chromePath, 'puppeteer-core and chrome.exe are required');
  assert(fs.existsSync(DIST_DIR), 'dist/ missing — run vite build first');

  const srv = await startStaticServer();
  let browser;
  const consoleErrors = [];
  const pageErrors = [];
  const failedRequests = [];

  try {
    browser = await puppeteer.launch({
      executablePath: chromePath,
      headless: 'new',
      args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu', '--disable-dev-shm-usage'],
    });
    const page = await browser.newPage();
    page.on('console', msg => {
      if (msg.type() === 'error') {
        const txt = msg.text();
        if (!/fonts\.googleapis|gstatic|ERR_NAME_NOT_RESOLVED|ERR_BLOCKED_BY_CLIENT|favicon|firebase/i.test(txt)) {
          consoleErrors.push(txt);
        }
      }
    });
    page.on('pageerror', err => pageErrors.push(err.message));
    page.on('response', resp => {
      if (resp.status() >= 400 && resp.url().startsWith(`http://127.0.0.1:${PORT}`)) {
        failedRequests.push(`${resp.status()} ${resp.url()}`);
      }
    });

    await page.setViewport({ width: 1280, height: 900 });
    await page.goto(`http://127.0.0.1:${PORT}/`, { waitUntil: 'domcontentloaded', timeout: 25000 });
    await page.waitForFunction(() =>
      typeof window.computeLifetimeAttendanceSummary === 'function' &&
      typeof window.recomputePlayerEventTotals === 'function' &&
      typeof window.renderAttendanceRatePillHtml === 'function' &&
      typeof window.renderCompactAttendanceAccordionHtml === 'function',
      { timeout: 20000 }
    );

    const res = await page.evaluate(() => {
      // 1. Unit tests
      const u0 = window.computeLifetimeAttendanceSummary({});
      const uLow = window.computeLifetimeAttendanceSummary({ missedPolarTerrors: 12 });
      const uVet = window.computeLifetimeAttendanceSummary({
        doneShowdown: 6, doneChampionship: 3, doneMercenary: 2, donePolarTerrors: 13, doneBearTrap: 4,
        missedShowdown: 0, missedChampionship: 0, missedMercenary: 0, missedPolarTerrors: 0, missedBearTrap: 1,
      });
      const uWarn = window.computeLifetimeAttendanceSummary({ donePolarTerrors: 3, missedPolarTerrors: 2 });
      const rec = window.recomputePlayerEventTotals({ donePolarTerrors: 5, doneBearTrap: 2, missedPolarTerrors: 3 });

      // 2. Render Option A accordions into test container
      const wrap = document.createElement('div');
      wrap.id = 'v350TestWrap';
      wrap.style.cssText = 'padding:16px; max-width:460px; display:flex; flex-direction:column; gap:16px;';
      wrap.innerHTML =
        window.renderCompactAttendanceAccordionHtml({
          gameId: '319728219', chiefName: 'TestLow', checklist: [], doneCount: 0, activeCount: 0, missingCount: 0,
          lifetime: { mPolar: 12, totalMisses: 12, summary: uLow }
        }, 'low', { showResetBtn: true }) +
        window.renderCompactAttendanceAccordionHtml({
          gameId: '318843189', chiefName: 'BrianDCox', checklist: [], doneCount: 0, activeCount: 0, missingCount: 0,
          lifetime: { dShowdown: 6, dChamp: 3, dMerc: 2, dPolar: 13, dBear: 4, mBear: 1, totalDone: 28, totalMisses: 1, totalTracked: 29, overallPct: 97, summary: uVet }
        }, 'vet', { showResetBtn: true });
      document.body.innerHTML = '';
      document.body.appendChild(wrap);
      document.getElementById('low_attendanceDetails').open = true;
      document.getElementById('vet_attendanceDetails').open = true;

      const lowText = document.getElementById('low_attendanceDetails').innerText;
      const vetText = document.getElementById('vet_attendanceDetails').innerText;

      // 3. Test Alliance Members compact % pills
      const pillLow = window.renderAttendanceRatePillHtml({ missedPolarTerrors: 12 }, { gid: '319728219' });
      const pillVet = window.renderAttendanceRatePillHtml({ doneShowdown: 6, doneChampionship: 3, doneMercenary: 2, donePolarTerrors: 13, doneBearTrap: 4, missedBearTrap: 1 }, { gid: '318843189' });
      const pillNew = window.renderAttendanceRatePillHtml({}, { gid: '999999' });

      return { u0, uLow, uVet, uWarn, rec, lowText, vetText, pillLow, pillVet, pillNew };
    });

    assert.strictEqual(res.u0.headerBadgeText, 'New • 0 Tracked');
    assert.strictEqual(res.u0.tier, 'untracked');
    assert.strictEqual(res.uLow.headerBadgeText, '0% • 0/12');
    assert.strictEqual(res.uLow.tier, 'bad');
    assert.strictEqual(res.uVet.headerBadgeText, '97% • 28/29');
    assert.strictEqual(res.uVet.tier, 'good');
    assert.strictEqual(res.uWarn.overallPct, 60);
    assert.strictEqual(res.uWarn.tier, 'warn');
    assert.strictEqual(res.rec.totalDone, 7);
    assert.strictEqual(res.rec.totalMisses, 3);
    assert.strictEqual(res.rec.totalTracked, 10);

    assert(res.lowText.includes('0% • 0/12'), 'Low header must show 0% • 0/12');
    assert(res.lowText.includes('0 / 12 (0%)'), 'Low Polar row must show 0 / 12 (0%)');
    assert(res.lowText.includes('12 missed'), 'Low Polar row must show 12 missed');
    assert(res.lowText.includes('0 / 0 · Not tracked'), 'Untracked rows must show muted 0 / 0 · Not tracked');
    assert(!res.lowText.includes('Perfect'), 'Must never show misleading Perfect badge');

    assert(res.vetText.includes('97% • 28/29'), 'Veteran header must show 97% • 28/29');
    assert(res.vetText.includes('13 / 13 (100%)'), 'Veteran Polar row must show 13 / 13 (100%)');
    assert(res.vetText.includes('4 / 5 (80%)'), 'Veteran Bear Trap row must show 4 / 5 (80%)');
    assert(res.vetText.includes('1 missed'), 'Veteran Bear Trap row must show 1 missed');

    assert(res.pillLow.includes('is-missed') && res.pillLow.includes('0%'), 'Low row pill must be red 0%');
    assert(res.pillVet.includes('is-clean') && res.pillVet.includes('97%'), 'Vet row pill must be emerald 97%');
    assert.strictEqual(res.pillNew, '', 'Untracked 0/0 member must have no clutter pill');

    for (const vp of [{ width: 375, height: 812 }, { width: 768, height: 1024 }, { width: 1280, height: 900 }]) {
      await page.setViewport(vp);
      await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
      const ovf = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      console.log(`   Viewport ${vp.width}px horizontal overflow: ${ovf}px`);
      assert(ovf <= 1, `Horizontal overflow at ${vp.width}px: ${ovf}px`);
    }

    assert.strictEqual(consoleErrors.length, 0, `Console errors: ${consoleErrors.join('; ')}`);
    assert.strictEqual(pageErrors.length, 0, `Page errors: ${pageErrors.join('; ')}`);
    assert.strictEqual(failedRequests.length, 0, `Failed local requests: ${failedRequests.join('; ')}`);

    console.log('PASS: ALL v3.5.0 LIFETIME ATTENDANCE OPTION A HEADLESS CHECKS PASSED!');
  } finally {
    if (browser) await browser.close();
    srv.close();
  }
})().catch(err => {
  console.error('FAIL:', err);
  process.exit(1);
});
