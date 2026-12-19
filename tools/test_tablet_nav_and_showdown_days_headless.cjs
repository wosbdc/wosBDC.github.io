const http = require('http');
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const puppeteer = require('C:/Users/Brian/Documents/antigravity/pup/node_modules/puppeteer-core');

const DIST_DIR = path.resolve(__dirname, '..', 'dist');
const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon'
};

function startServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const cleanUrl = (req.url || '/').split('?')[0];
      let filePath = path.join(DIST_DIR, cleanUrl === '/' ? 'index.html' : cleanUrl);
      if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
        filePath = path.join(DIST_DIR, 'index.html');
      }
      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
      fs.createReadStream(filePath).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => resolve(server));
  });
}

(async () => {
  const server = await startServer();
  const port = server.address().port;
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const pageErrors = [];
  const badLocalResponses = [];

  try {
    const page = await browser.newPage();
    page.on('pageerror', (err) => pageErrors.push(err.message));
    page.on('response', (res) => {
      if (res.url().startsWith(`http://127.0.0.1:${port}`) && res.status() >= 400) {
        badLocalResponses.push(`${res.status()} ${res.url()}`);
      }
    });

    await page.setViewport({ width: 820, height: 1180 });
    await page.goto(`http://127.0.0.1:${port}/`, { waitUntil: 'domcontentloaded', timeout: 20000 });
    await page.waitForFunction(() => typeof window.computeShowdownMissedDaysMap === 'function', { timeout: 15000 });

    // 1. Tablet viewports (820x1180 and 1024x768) must show #mobileBottomNav and #mobileAppHeaderBrand
    for (const vp of [
      { width: 375, height: 812 },
      { width: 820, height: 1180 },
      { width: 1024, height: 768 }
    ]) {
      await page.setViewport(vp);
      await new Promise(r => setTimeout(r, 80));
      const check = await page.evaluate(() => {
        const mbn = document.getElementById('mobileBottomNav');
        const mah = document.getElementById('mobileAppHeaderBrand');
        return {
          mbnDisplay: mbn ? getComputedStyle(mbn).display : 'missing',
          mahDisplay: mah ? getComputedStyle(mah).display : 'missing',
          scrollW: document.documentElement.scrollWidth,
          clientW: document.documentElement.clientWidth
        };
      });
      assert.strictEqual(check.mbnDisplay, 'grid', `At ${vp.width}px, #mobileBottomNav must be visible (grid), got ${check.mbnDisplay}`);
      assert.notStrictEqual(check.mahDisplay, 'none', `At ${vp.width}px, #mobileAppHeaderBrand must be visible, got ${check.mahDisplay}`);
      assert(check.scrollW <= check.clientW + 1, `Horizontal overflow at ${vp.width}px: ${check.scrollW}/${check.clientW}`);
      console.log(`  ✅ Tablet/Mobile nav OK at ${vp.width}x${vp.height} (bottomNav=${check.mbnDisplay}, header=${check.mahDisplay}, overflow=0)`);
    }

    // 2. Desktop viewport (1280x800) must show unified floating pill #mobileBottomNav & #mobileAppHeaderBrand
    await page.setViewport({ width: 1280, height: 800 });
    await new Promise(r => setTimeout(r, 80));
    const desk = await page.evaluate(() => {
      const mbn = document.getElementById('mobileBottomNav');
      const mah = document.getElementById('mobileAppHeaderBrand');
      const appEl = document.getElementById('app');
      return {
        mbnDisplay: mbn ? getComputedStyle(mbn).display : 'missing',
        mbnWidth: mbn ? Math.round(mbn.getBoundingClientRect().width) : 0,
        mahDisplay: mah ? getComputedStyle(mah).display : 'missing',
        appWidth: appEl ? Math.round(appEl.getBoundingClientRect().width) : 0,
        scrollW: document.documentElement.scrollWidth,
        clientW: document.documentElement.clientWidth
      };
    });
    assert.strictEqual(desk.mbnDisplay, 'grid', `At 1280px, floating #mobileBottomNav must be visible (grid), got ${desk.mbnDisplay}`);
    assert(desk.mbnWidth <= 640, `At 1280px, floating pill dock must be <=640px wide, got ${desk.mbnWidth}px`);
    assert.notStrictEqual(desk.mahDisplay, 'none', `At 1280px, unified #mobileAppHeaderBrand must be visible, got ${desk.mahDisplay}`);
    assert(desk.appWidth <= 962, `At 1280px, #app centered shell must be <=960px, got ${desk.appWidth}px`);
    assert(desk.scrollW <= desk.clientW + 1, `Horizontal overflow at 1280px: ${desk.scrollW}/${desk.clientW}`);
    console.log(`  ✅ Desktop Option A App-Shell OK at 1280x800 (dock=${desk.mbnWidth}px, shell=${desk.appWidth}px, header=${desk.mahDisplay}, overflow=0)`);

    // 3. Verify window.computeShowdownMissedDaysMap exact 0-6 day math + exclusions
    const sdRes = await page.evaluate(() => {
      const pList = [
        { name: 'PerfectChief', d1: 100, d2: 100, d3: 100, d4: 100, d5: 100, d6: 100, total: 600 },
        { name: 'FourDayChief', d1: 100, d2: 0, d3: 100, d4: 0, d5: 100, d6: 100, total: 400 }
      ];
      const roster = {
        '100001': { gameId: '100001', name: 'PerfectChief', membershipStatus: 'active' },
        '100002': { gameId: '100002', name: 'FourDayChief', membershipStatus: 'active' },
        '100003': { gameId: '100003', name: 'NoShowChief', membershipStatus: 'active' },
        '100004': { gameId: '100004', name: 'SleepyChief', membershipStatus: 'sleeping' },
        '100005': { gameId: '100005', name: 'HiddenAlt', membershipStatus: 'active', isAlt: true }
      };
      const altSets = { altGids: new Set(['100005']), altNames: new Set(['hiddenalt']), altShowInEventsMap: {} };
      return window.computeShowdownMissedDaysMap(pList, roster, altSets);
    });
    assert.deepStrictEqual(sdRes.activeDays, [1, 2, 3, 4, 5, 6], 'All 6 days should be active');
    assert.strictEqual(sdRes.byGid['100001']?.missedDays, 0, '6/6 player must have 0 missed days');
    assert.strictEqual(sdRes.byGid['100002']?.missedDays, 2, '4/6 player must have 2 missed days');
    assert.strictEqual(sdRes.byGid['100003']?.missedDays, 6, '0/6 active player must have 6 missed days');
    assert.strictEqual(sdRes.byGid['100004'], undefined, 'Sleeping player must be excluded');
    assert.strictEqual(sdRes.byGid['100005'], undefined, 'Hidden non-opted-in alt must be excluded');
    console.log('  ✅ computeShowdownMissedDaysMap verified (0, 2, 6 missed days + sleeping/alt exclusions)');

    // 4. Verify inactive Showdown returns Waiting for next event even if stale showdownMissedDays exists
    const sdWaitingRes = await page.evaluate(async () => {
      const origLiveMap = window.getLiveEventActivityMap;
      window.getLiveEventActivityMap = async () => ({ showdown: false, championship: false, mercenary: false, polar: true, beartrap: false });
      const snap = await window.fetchAccountAttendanceSnapshot('999999999', 'TestChief');
      window.getLiveEventActivityMap = origLiveMap;
      return snap.checklist.find(i => i.key === 'showdown');
    });
    assert.strictEqual(sdWaitingRes?.state, 'waiting', `Inactive Showdown state must be waiting, got ${sdWaitingRes?.state}`);
    assert.strictEqual(sdWaitingRes?.badge, '⏳ Waiting for next event', `Inactive Showdown badge must be Waiting for next event, got ${sdWaitingRes?.badge}`);
    console.log('  ✅ Inactive Showdown checklist returns Waiting for next event');

    assert.strictEqual(pageErrors.length, 0, `Page errors: ${pageErrors.join(' | ')}`);
    assert.strictEqual(badLocalResponses.length, 0, `Bad local responses: ${badLocalResponses.join(' | ')}`);
    console.log('🎉 ALL TABLET NAV & SHOWDOWN MISSED DAYS HEADLESS TESTS PASSED 100%!');
  } finally {
    await browser.close();
    server.close();
  }
})().catch((err) => {
  console.error('❌ Test failed:', err);
  process.exit(1);
});
