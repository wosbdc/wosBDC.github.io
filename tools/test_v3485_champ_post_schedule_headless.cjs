// tools/test_v3485_champ_post_schedule_headless.cjs
const http = require('http');
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const { execSync } = require('child_process');

const PORT = 8146;
const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');

let puppeteer = null;
for (const p of [
  'puppeteer-core',
  'puppeteer',
  path.resolve(__dirname, '../../../pup/node_modules/puppeteer-core'),
  'C:\\Users\\Brian\\Documents\\antigravity\\pup\\node_modules\\puppeteer-core'
]) {
  try {
    puppeteer = require(p);
    if (puppeteer) break;
  } catch (_) {}
}

const chromePath = [
  process.env.CHROME_BIN,
  process.env.PUPPETEER_EXECUTABLE_PATH,
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  '/usr/bin/google-chrome',
  '/usr/bin/google-chrome-stable',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
].filter(Boolean).find(p => fs.existsSync(p));

function runStaticVerification() {
  console.log('🧪 Static & Config Verification: v3.4.85 AC Admin Post Schedule Timer...');
  execSync('node --check main.js', { cwd: ROOT_DIR, stdio: 'pipe' });

  const mainJs = fs.readFileSync(path.join(ROOT_DIR, 'main.js'), 'utf8');
  const styleCss = fs.readFileSync(path.join(ROOT_DIR, 'style.css'), 'utf8');
  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'package.json'), 'utf8'));
  const ver = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'version.json'), 'utf8'));
  const pubVer = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'public/version.json'), 'utf8'));
  const swJs = fs.readFileSync(path.join(ROOT_DIR, 'public/sw.js'), 'utf8');
  const indexHtml = fs.readFileSync(path.join(ROOT_DIR, 'index.html'), 'utf8');
  const changelog = fs.readFileSync(path.join(ROOT_DIR, 'CHANGELOG.md'), 'utf8');
  const pubChangelog = fs.readFileSync(path.join(ROOT_DIR, 'public/CHANGELOG.md'), 'utf8');

  const verParts = pkg.version.split('.').map(Number);
  assert(
    verParts[0] > 3 || (verParts[0] === 3 && (verParts[1] > 4 || (verParts[1] === 4 && verParts[2] >= 85))),
    `package.json must be >= 3.4.85, got ${pkg.version}`
  );
  assert.strictEqual(ver.version, pkg.version, 'version.json must match package.json');
  assert.strictEqual(pubVer.version, pkg.version, 'public/version.json must match package.json');
  assert(swJs.includes(`wos-bdc-pwa-v${pkg.version}`), `sw.js CACHE_NAME must match v${pkg.version}`);
  assert(indexHtml.includes(`v${pkg.version}`), `index.html must include v${pkg.version}`);
  assert(changelog.includes('## [3.4.85]'), 'CHANGELOG.md must include 3.4.85');
  assert(pubChangelog.includes('## [3.4.85]'), 'public/CHANGELOG.md must include 3.4.85');

  assert(mainJs.includes('id="champPostScheduleWrap"'), 'main.js must render #champPostScheduleWrap');
  assert(mainJs.includes('id="champPostScheduleBar"'), 'main.js must render #champPostScheduleBar');
  assert(mainJs.includes('window.getChampPostScheduleState ='), 'main.js must define window.getChampPostScheduleState');
  assert(mainJs.includes('window.refreshChampPostScheduleUi ='), 'main.js must define window.refreshChampPostScheduleUi');
  assert(mainJs.includes('window.toggleChampScheduleExpand ='), 'main.js must define window.toggleChampScheduleExpand');
  assert(styleCss.includes('.ac-sched-grid-signups'), 'style.css must define .ac-sched-grid-signups');
  assert(styleCss.includes('.ac-sched-grid-rounds'), 'style.css must define .ac-sched-grid-rounds');
  console.log('  ✅ Static & Version Sync checks passed (v' + pkg.version + ')');
}

async function runHeadlessVerification() {
  if (!puppeteer || !chromePath) {
    console.log('⚠️ Skipping headless browser check in CI (puppeteer/chrome not found).');
    return;
  }

  const server = http.createServer((req, res) => {
    const reqPathRaw = req.url.split('?')[0];
    if (reqPathRaw === '/favicon.ico') {
      res.writeHead(204);
      res.end();
      return;
    }
    const reqPath = (reqPathRaw === '/' || reqPathRaw === '') ? '/index.html' : reqPathRaw;
    const filePath = path.join(DIST_DIR, reqPath);
    if (!fs.existsSync(filePath)) {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end('Not Found');
      return;
    }
    const ext = path.extname(filePath).toLowerCase();
    const mimeTypes = {
      '.html': 'text/html',
      '.js': 'application/javascript',
      '.css': 'text/css',
      '.json': 'application/json',
      '.png': 'image/png',
      '.svg': 'image/svg+xml'
    };
    res.writeHead(200, { 'Content-Type': mimeTypes[ext] || 'application/octet-stream' });
    fs.createReadStream(filePath).pipe(res);
  });

  await new Promise(resolve => server.listen(PORT, resolve));

  const browser = await puppeteer.launch({
    executablePath: chromePath,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage']
  });

  const consoleErrors = [];
  const pageErrors = [];
  const httpErrors = [];

  try {
    const page = await browser.newPage();
    const abortedExternalUrls = new Set();
    page.on('console', msg => {
      if (msg.type() === 'error') {
        const txt = msg.text();
        const locUrl = (msg.location && msg.location().url) || '';
        if (txt === 'Failed to load resource: net::ERR_FAILED' && abortedExternalUrls.has(locUrl)) return;
        if (!txt.includes('fonts.googleapis') && !txt.includes('ui-avatars.com') && !txt.includes('firebaseio.com')) {
          consoleErrors.push(locUrl ? `${txt} (${locUrl})` : txt);
        }
      }
    });
    page.on('pageerror', err => pageErrors.push(err.message));
    page.on('response', res => {
      const url = res.url();
      if (url.startsWith(`http://localhost:${PORT}`) && res.status() >= 400) {
        httpErrors.push(`${res.status()} ${url}`);
      }
    });

    await page.setRequestInterception(true);
    page.on('request', req => {
      const url = req.url();
      if (url.startsWith(`http://localhost:${PORT}`) || url.startsWith('data:') || url.startsWith('blob:')) {
        req.continue();
      } else {
        abortedExternalUrls.add(url);
        req.abort();
      }
    });

    await page.setViewport({ width: 1280, height: 800 });
    await page.goto(`http://localhost:${PORT}/`, { waitUntil: 'domcontentloaded', timeout: 20000 });
    await page.waitForFunction(
      () => Boolean(window.getChampPostScheduleState && window.refreshChampPostScheduleUi && window.toggleChampScheduleExpand && window.views && window.views.championshipAdmin),
      { timeout: 15000 }
    );
    await new Promise(r => setTimeout(r, 800));

    // Test 1: Temporal state logic across all 5 schedule phases
    const stateChecks = await page.evaluate(() => {
      const sampleMatchups = {
        seasonName: 'Dec 21 – Dec 27, 2026',
        statusText: '1 Wins – 1 Loss',
        rounds: {
          r1: { date: 'Wed 12/23 (00:00 UTC)', ourFlags: 3, enemyAlliance: { tag: '[GEM]', name: '[GEM]STONES', flags: 0 } },
          r2: { date: 'Wed 12/23 (12:00 UTC)', ourFlags: 0, enemyAlliance: { tag: '[GOW]', name: '[GOW]GodsOfWar', flags: 3 } },
          r3: { date: 'Thu 12/24 (00:00 UTC)', ourFlags: 0, enemyAlliance: { tag: '[TWN]', name: '[TWN]台灣尚勇', flags: 0 } },
          r4: { date: 'Thu 12/24 (12:00 UTC)', ourFlags: 0, enemyAlliance: { tag: '[PH4]', name: '[PH4]PHXFarms', flags: 0 } },
          r5: { date: 'Fri 12/25 (00:00 UTC)', ourFlags: 0, enemyAlliance: { tag: '[nhz]', name: '[nhz] ヤッチーズ', flags: 0 } }
        }
      };
      const schedMon = { targetStartMs: Date.UTC(2026, 11, 21, 0, 0, 0) };
      const monKickoffDue = window.getChampPostScheduleState(sampleMatchups, schedMon, Date.UTC(2026, 11, 21, 0, 5, 0));
      const tueLastCall = window.getChampPostScheduleState(sampleMatchups, schedMon, Date.UTC(2026, 11, 22, 8, 0, 0));
      const tueRegScanSoon = window.getChampPostScheduleState(sampleMatchups, schedMon, Date.UTC(2026, 11, 22, 23, 55, 0));
      const midWeekR3 = window.getChampPostScheduleState(sampleMatchups, schedMon, Date.UTC(2026, 11, 23, 23, 55, 0));
      const friR5Soon = window.getChampPostScheduleState(sampleMatchups, schedMon, Date.UTC(2026, 11, 25, 11, 10, 0));
      const satRollover = window.getChampPostScheduleState(sampleMatchups, schedMon, Date.UTC(2026, 11, 26, 12, 0, 0));
      return {
        mon: { id: monKickoffDue.nextSlot.id, isDue: monKickoffDue.isDueSoon, cd: monKickoffDue.countdownText },
        tue: { id: tueLastCall.nextSlot.id, isDue: tueLastCall.isDueSoon, cd: tueLastCall.countdownText },
        regScan: { id: tueRegScanSoon.nextSlot.id, isDue: tueRegScanSoon.isDueSoon, cd: tueRegScanSoon.countdownText },
        mid: {
          id: midWeekR3.nextSlot.id,
          opp: midWeekR3.nextSlot.oppLabel,
          cd: midWeekR3.countdownText,
          r1: midWeekR3.roundSlots[0].resultBadge,
          r1Outcome: midWeekR3.roundSlots[0].outcome,
          r2: midWeekR3.roundSlots[1].resultBadge,
          r2Outcome: midWeekR3.roundSlots[1].outcome,
          r5Final: midWeekR3.roundSlots[4].isFinal
        },
        fri: { id: friR5Soon.nextSlot.id, isDue: friR5Soon.isDueSoon, cd: friR5Soon.countdownText, isFinal: friR5Soon.nextSlot.isFinal },
        sat: { id: satRollover.nextSlot.id, rolled: satRollover.rolledToNextWeek, cd: satRollover.countdownText }
      };
    });

    assert.deepStrictEqual(stateChecks.mon, { id: 'ac_kickoff', isDue: true, cd: '🔔 POST NOW' });
    assert.deepStrictEqual(stateChecks.tue, { id: 'ac_lastcall', isDue: false, cd: 'in 4h 0m' });
    assert.deepStrictEqual(stateChecks.regScan, { id: 'ac_reg_scan', isDue: true, cd: 'in 10m' });
    assert.strictEqual(stateChecks.mid.id, 'ac_r3');
    assert.strictEqual(stateChecks.mid.opp, '[TWN]');
    assert.strictEqual(stateChecks.mid.cd, 'in 11h 25m');
    assert.strictEqual(stateChecks.mid.r1, '✓ Won 3-0');
    assert.strictEqual(stateChecks.mid.r1Outcome, 'won');
    assert.strictEqual(stateChecks.mid.r2, '✓ Lost 0-3');
    assert.strictEqual(stateChecks.mid.r2Outcome, 'lost');
    assert.strictEqual(stateChecks.mid.r5Final, true);
    assert.deepStrictEqual(stateChecks.fri, { id: 'ac_r5', isDue: true, cd: 'in 10m', isFinal: true });
    assert.deepStrictEqual(stateChecks.sat, { id: 'ac_next_kickoff', rolled: true, cd: 'in 1d 12h' });
    console.log('  ✅ Test 1 PASSED: All 5 temporal states (Kickoff, Last-Call, R3 next, R5 due soon, Weekend rollover)');

    // Test 2: Full DOM render & expand/collapse across Signups + Matchups tabs
    const domCheck = await page.evaluate(async () => {
      const mockMatchups = {
        seasonName: 'Dec 21 – Dec 27, 2026',
        statusText: '1 Wins – 1 Loss',
        rounds: {
          r1: { date: 'Wed 12/23 (00:00 UTC)', ourFlags: 3, enemyAlliance: { tag: '[GEM]', name: '[GEM]STONES', flags: 0 } },
          r2: { date: 'Wed 12/23 (12:00 UTC)', ourFlags: 0, enemyAlliance: { tag: '[GOW]', name: '[GOW]GodsOfWar', flags: 3 } },
          r3: { date: 'Thu 12/24 (00:00 UTC)', ourFlags: 0, enemyAlliance: { tag: '[TWN]', name: '[TWN]台灣尚勇', flags: 0 } },
          r4: { date: 'Thu 12/24 (12:00 UTC)', ourFlags: 0, enemyAlliance: { tag: '[PH4]', name: '[PH4]PHXFarms', flags: 0 } },
          r5: { date: 'Fri 12/25 (00:00 UTC)', ourFlags: 0, enemyAlliance: { tag: '[nhz]', name: '[nhz] ヤッチーズ', flags: 0 } }
        }
      };
      window.currentUser = { uid: 'uid-brian', gameId: '318843189', name: 'BrianDCox' };
      window.systemAdmins = { '318843189': 'R5' };
      window.fetchChampionshipData = async () => ({});
      window.fetchRoster = async () => ({ '318843189': { name: 'BrianDCox', gameId: '318843189', membershipStatus: 'active' } });
      window.fetchChampionshipMatchups = async () => mockMatchups;
      window.getChampionshipScheduleStatus = async () => ({
        targetStartMs: Date.UTC(2026, 11, 21, 0, 0, 0),
        nextStartUtcLabel: 'Mon, Dec 21, 2026 • 00:00 UTC',
        nextStartLocalLabel: 'Sun, Dec 20, 4:00 PM PST',
        nextSeasonRangeLabel: 'Dec 21 – Dec 27, 2026',
        sheetCycleRangeLabel: 'Dec 14 – Dec 20, 2026'
      });

      await window.views.championshipAdmin('signups');
      const bar = document.getElementById('champPostScheduleBar');
      const wrap = document.getElementById('champPostScheduleWrap');
      const drawer = document.getElementById('champPostScheduleDrawer');
      const initiallyExpanded = bar ? bar.getAttribute('aria-expanded') : null;
      const initiallyHidden = drawer ? getComputedStyle(drawer).display === 'none' : false;

      // Expand
      bar.click();
      const openExpanded = bar.getAttribute('aria-expanded');
      const openVisible = getComputedStyle(drawer).display !== 'none';
      const hasOpenClass = wrap.classList.contains('is-open');
      const signupCount = document.querySelectorAll('#champSchedSignupsGrid .ac-sched-slot').length;
      const roundCount = document.querySelectorAll('#champSchedRoundsGrid .ac-sched-slot').length;
      const drawerText = drawer.innerText;

      // Collapse
      bar.click();
      const closedExpanded = bar.getAttribute('aria-expanded');
      const closedHidden = getComputedStyle(drawer).display === 'none';

      // Re-open and switch to Matchups tab — verify bar stays mounted & expanded
      bar.click();
      await window.views.championshipAdmin('matchups');
      const matchupsBarPresent = Boolean(document.getElementById('champPostScheduleBar'));
      const matchupsStillOpen = document.getElementById('champPostScheduleWrap')?.classList.contains('is-open');

      return {
        initiallyExpanded,
        initiallyHidden,
        openExpanded,
        openVisible,
        hasOpenClass,
        signupCount,
        roundCount,
        drawerText,
        closedExpanded,
        closedHidden,
        matchupsBarPresent,
        matchupsStillOpen
      };
    });

    assert.strictEqual(domCheck.initiallyExpanded, 'false', 'Bar must start collapsed');
    assert.strictEqual(domCheck.initiallyHidden, true, 'Drawer must start hidden');
    assert.strictEqual(domCheck.openExpanded, 'true', 'Click must set aria-expanded=true');
    assert.strictEqual(domCheck.openVisible, true, 'Click must show drawer');
    assert.strictEqual(domCheck.hasOpenClass, true, 'Click must toggle .is-open');
    assert.strictEqual(domCheck.signupCount, 3, 'Must render 3 Sign-Up / Mail Scan cards');
    assert.strictEqual(domCheck.roundCount, 5, 'Must render 5 Battle Round report cards');
    for (const token of ['Kickoff', 'Last-Call', 'Reg. Mail Scan', 'R1', 'R2', 'R3', 'R4', 'R5 + Final', '[GEM]', 'Won 3-0', '[GOW]', 'Lost 0-3', '[TWN]', '[PH4]', '[nhz]']) {
      assert(domCheck.drawerText.includes(token), `Drawer missing expected token: ${token}`);
    }
    assert.strictEqual(domCheck.closedExpanded, 'false', 'Second click must collapse');
    assert.strictEqual(domCheck.closedHidden, true, 'Second click must hide drawer');
    assert.strictEqual(domCheck.matchupsBarPresent, true, 'Bar must render on Matchups tab');
    assert.strictEqual(domCheck.matchupsStillOpen, true, 'Expanded state must persist across tab switches');
    console.log('  ✅ Test 2 PASSED: Expand/collapse DOM mutations, 2+5 cards, live tags/badges, tab persistence');

    // Test 3: Responsive overflow audit at 375px, 768px, 1280px (drawer open!)
    for (const vp of [{ width: 375, height: 812 }, { width: 768, height: 1024 }, { width: 1280, height: 800 }]) {
      await page.setViewport(vp);
      await page.evaluate(async () => {
        window._champScheduleExpanded = true;
        await window.views.championshipAdmin('signups');
        window.refreshChampPostScheduleUi(Date.UTC(2026, 11, 23, 23, 55, 0));
      });
      const metrics = await page.evaluate(() => ({
        scrollW: document.documentElement.scrollWidth,
        innerW: window.innerWidth,
        signupsCols: getComputedStyle(document.getElementById('champSchedSignupsGrid')).gridTemplateColumns.split(' ').length,
        roundsCols: getComputedStyle(document.getElementById('champSchedRoundsGrid')).gridTemplateColumns.split(' ').length
      }));
      assert(metrics.scrollW <= metrics.innerW, `Horizontal overflow at ${vp.width}px: scrollWidth=${metrics.scrollW} > innerWidth=${metrics.innerW}`);
      if (vp.width === 375) {
        assert.strictEqual(metrics.signupsCols, 2, 'Mobile 375px should use 2 columns for signups');
        assert.strictEqual(metrics.roundsCols, 2, 'Mobile 375px should use 2 columns for rounds');
      }
      if (vp.width === 1280) {
        assert.strictEqual(metrics.signupsCols, 3, 'Desktop 1280px should use 3 columns for signups');
        assert.strictEqual(metrics.roundsCols, 5, 'Desktop 1280px should use 5 columns for rounds');
      }
    }
    console.log('  ✅ Test 3 PASSED: Zero horizontal overflow at 375px (2-col), 768px, and 1280px (5-col)');

    assert.strictEqual(consoleErrors.length, 0, `Console errors: ${consoleErrors.join(' | ')}`);
    assert.strictEqual(pageErrors.length, 0, `Page errors: ${pageErrors.join(' | ')}`);
    assert.strictEqual(httpErrors.length, 0, `HTTP errors: ${httpErrors.join(' | ')}`);
    console.log('  ✅ Zero console errors, zero page errors, zero local HTTP errors!');
  } finally {
    await browser.close();
    server.close();
  }
}

(async () => {
  runStaticVerification();
  await runHeadlessVerification();
  console.log('🎉 ALL v3.4.85 ALLIANCE CHAMPIONSHIP POST SCHEDULE CHECKS PASSED!');
})().catch(err => {
  console.error('❌ v3.4.85 championship schedule verification failed:', err);
  process.exit(1);
});
