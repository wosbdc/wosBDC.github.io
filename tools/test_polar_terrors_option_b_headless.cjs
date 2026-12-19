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
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2'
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

  const consoleErrors = [];
  const pageErrors = [];
  const badResponses = [];

  try {
    const page = await browser.newPage();
    page.on('pageerror', (err) => pageErrors.push(err.message));
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        const text = msg.text();
        if (
          !text.includes('firebaseio.com') &&
          !text.includes('googleapis.com') &&
          !text.includes('gstatic.com') &&
          !text.includes('ERR_NAME_NOT_RESOLVED') &&
          !text.includes('Failed to load resource: the server responded with a status of 403')
        ) {
          consoleErrors.push(text);
        }
      }
    });
    page.on('response', (res) => {
      if (res.url().startsWith(`http://127.0.0.1:${port}`) && res.status() >= 400) {
        badResponses.push(`${res.status()} ${res.url()}`);
      }
    });

    await page.setViewport({ width: 375, height: 812 });
    await page.goto(`http://127.0.0.1:${port}/`, { waitUntil: 'domcontentloaded', timeout: 20000 });
    await page.waitForFunction(() => Boolean(window.views && window.views.polarTerrorsAdmin), { timeout: 15000 });

    await page.evaluate(async () => {
      window.currentUser = { uid: 'test-r5', name: 'BrianDCox', gameId: '100001', rank: 'R5', role: 'R5' };
      window.getAdminLevel = () => 'R5';
      window.fetchRoster = async () => ({
        '100001': { gameId: '100001', name: 'BrianDCox', membershipStatus: 'active' },
        '100002': { gameId: '100002', name: 'Miaow Queen', membershipStatus: 'active' },
        '100003': { gameId: '100003', name: 'sigmashu', membershipStatus: 'active' },
        '100004': { gameId: '100004', name: 'Soulcrusher4217', membershipStatus: 'active' }
      });
      window.fetchPolarTerrorsData = async () => ({
        '100001': { gameId: '100001', name: 'BrianDCox', signedUp: true }
      });
      window.fetchPlayerEventStats = async () => ({
        '100002': { gameId: '100002', missedPolarTerrors: 3 },
        '100004': { gameId: '100004', missedPolarTerrors: 1 }
      });
      window.getRegisteredAltSets = async () => ({ altGids: new Set(), altNames: new Set(), altShowInEventsMap: {} });
      window.togglePolarTerrorsStatus = async () => true;
      await window.views.polarTerrorsAdmin();
    });

    await page.waitForSelector('.pt-compact-header', { timeout: 5000 });
    await page.waitForSelector('#ptTableBody .pt-row', { timeout: 5000 });

    // 1. Assert Option B structure & attendance linkage badges
    const state = await page.evaluate(() => {
      const pageEl = document.querySelector('.pt-admin-page');
      const padBottom = pageEl ? parseFloat(getComputedStyle(pageEl).paddingBottom) : 0;
      const header = document.querySelector('.pt-compact-header');
      const pill = document.querySelector('.pt-progress-pill');
      const missTags = Array.from(document.querySelectorAll('.pt-miss-tag')).map(el => el.textContent.trim());
      return {
        hasHeader: Boolean(header),
        headerHeight: header ? header.getBoundingClientRect().height : 999,
        pillText: pill ? pill.textContent.replace(/\s+/g, ' ').trim() : '',
        padBottom,
        missTags,
        yesText: document.getElementById('pt-yes-count')?.textContent,
        totalText: document.getElementById('pt-total-count')?.textContent,
        pctText: document.getElementById('pt-percent')?.textContent,
        rowCount: document.querySelectorAll('#ptTableBody .pt-row').length
      };
    });

    assert.strictEqual(state.hasHeader, true, 'Compact header must exist');
    assert(state.headerHeight <= 68, `Header height should be ultra-slim (<=68px), got ${state.headerHeight}`);
    assert(state.padBottom >= 90, `Bottom padding must clear mobile bottom nav (>=90px), got ${state.padBottom}`);
    assert.strictEqual(state.yesText, '1', 'Done count should start at 1');
    assert.strictEqual(state.totalText, '4', 'Total count should be 4');
    assert.strictEqual(state.pctText, '25%', 'Percent should start at 25%');
    assert(state.missTags.includes('⚠️ 3 missed'), `Expected Miaow Queen miss badge, got ${JSON.stringify(state.missTags)}`);
    assert(state.missTags.includes('⚠️ 1 missed'), `Expected Soulcrusher4217 miss badge, got ${JSON.stringify(state.missTags)}`);

    // 2. Assert Tools menu opens, has Sync Today to Leaderboard, and closes
    await page.click('#ptToolsMenuBtn');
    const menuCheck = await page.evaluate(() => ({
      open: Boolean(document.getElementById('ptToolsMenu')?.classList.contains('open')),
      hasSyncBtn: Boolean(document.getElementById('ptSyncLbBtn')),
      hasRecordFn: typeof window.recordPolarTerrorLeaderboardCompletion === 'function',
      hasUndoFn: typeof window.undoPolarTerrorLeaderboardCompletion === 'function',
      hasSyncFn: typeof window.syncTodayPolarTerrorsToLeaderboard === 'function'
    }));
    assert.strictEqual(menuCheck.open, true, 'Tools menu must open on click');
    assert.strictEqual(menuCheck.hasSyncBtn, true, 'Tools menu must include Sync Today to Leaderboard button');
    assert.strictEqual(menuCheck.hasRecordFn, true, 'recordPolarTerrorLeaderboardCompletion must be exported');
    assert.strictEqual(menuCheck.hasUndoFn, true, 'undoPolarTerrorLeaderboardCompletion must be exported');
    assert.strictEqual(menuCheck.hasSyncFn, true, 'syncTodayPolarTerrorsToLeaderboard must be exported');
    await page.click('.pt-header-title');
    const menuClosed = await page.evaluate(() => !document.getElementById('ptToolsMenu')?.classList.contains('open'));
    assert.strictEqual(menuClosed, true, 'Tools menu must close on outside click');

    // 3. Assert Filter popover opens, filters Missing Only, updates active chips
    await page.click('#ptFilterToggleBtn');
    const popOpen = await page.evaluate(() => document.getElementById('ptFilterPopover')?.classList.contains('open'));
    assert.strictEqual(popOpen, true, 'Filter popover must open on click');
    await page.click('#ptFilterMissing');
    const missingView = await page.evaluate(() => {
      const visible = Array.from(document.querySelectorAll('#ptTableBody .pt-row')).filter(r => r.style.display !== 'none').length;
      const chips = document.getElementById('ptActiveFilterChips')?.textContent || '';
      const filterLabel = document.getElementById('ptFilterToggleBtn')?.textContent || '';
      return { visible, chips, filterLabel };
    });
    assert.strictEqual(missingView.visible, 3, 'Missing filter must show 3 missing rows');
    assert(missingView.chips.includes('Missing Only'), 'Active filter chips must show Missing Only');
    assert(missingView.filterLabel.includes('(1)'), 'Filter button should indicate 1 active filter');

    // Reset filter back to ALL
    await page.click('#ptFilterAll');

    // 4. Toggle Miaow Queen Missing -> Done and verify live header counter update
    await page.evaluate(() => {
      const btn = document.querySelector('tr.pt-row[data-gid="100002"] .pt-status-pill');
      btn && btn.click();
    });
    await page.waitForFunction(() => document.getElementById('pt-yes-count')?.textContent === '2', { timeout: 3000 });
    const afterToggle = await page.evaluate(() => ({
      yes: document.getElementById('pt-yes-count')?.textContent,
      pct: document.getElementById('pt-percent')?.textContent
    }));
    assert.strictEqual(afterToggle.yes, '2', 'Done count must update to 2 after toggle');
    assert.strictEqual(afterToggle.pct, '50%', 'Completion rate must update to 50% after toggle');

    // 5. Overflow checks at 375px / 768px / 1280px
    for (const vp of [
      { width: 375, height: 812 },
      { width: 768, height: 1024 },
      { width: 1280, height: 800 }
    ]) {
      await page.setViewport(vp);
      await new Promise(r => setTimeout(r, 80));
      const overflow = await page.evaluate(() => ({
        scrollW: document.documentElement.scrollWidth,
        clientW: document.documentElement.clientWidth
      }));
      assert(overflow.scrollW <= overflow.clientW + 1, `Horizontal overflow at ${vp.width}px: scrollWidth=${overflow.scrollW} > clientWidth=${overflow.clientW}`);
      console.log(`  ✅ No horizontal overflow at ${vp.width}px (${overflow.scrollW}/${overflow.clientW})`);
    }

    assert.strictEqual(pageErrors.length, 0, `Page errors: ${pageErrors.join(' | ')}`);
    assert.strictEqual(consoleErrors.length, 0, `Console errors: ${consoleErrors.join(' | ')}`);
    assert.strictEqual(badResponses.length, 0, `Bad local responses: ${badResponses.join(' | ')}`);

    console.log('🎉 ALL POLAR TERRORS OPTION B HEADLESS CHROME TESTS PASSED 100%!');
  } finally {
    await browser.close();
    server.close();
  }
})().catch((err) => {
  console.error('❌ Polar Terrors Option B test failed:', err);
  process.exit(1);
});
