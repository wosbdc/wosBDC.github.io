// tools/test_v3487_fixes_and_remodel_headless.cjs
const http = require('http');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');

const PORT = 8137;
const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');

let puppeteer = null;
for (const p of [
  'puppeteer-core',
  'puppeteer',
  path.resolve(__dirname, '../../magical-pasteur/BDC_Central_Command/node_modules/puppeteer-core'),
  'C:\\Users\\Brian\\Documents\\antigravity\\magical-pasteur\\BDC_Central_Command\\node_modules\\puppeteer-core',
  'C:\\Users\\Brian\\Documents\\antigravity\\pup\\node_modules\\puppeteer-core'
]) {
  try {
    puppeteer = require(p);
    if (puppeteer) break;
  } catch (e) {}
}
if (!puppeteer) throw new Error('puppeteer-core not found');

const chromePath = [
  process.env.CHROME_BIN,
  process.env.PUPPETEER_EXECUTABLE_PATH,
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe'
].filter(Boolean).find(p => fs.existsSync(p));
if (!chromePath) throw new Error('Chrome executable not found');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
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
    server.listen(PORT, '127.0.0.1', () => resolve(server));
  });
}

function runStaticChecks() {
  const mainJs = fs.readFileSync(path.join(ROOT_DIR, 'main.js'), 'utf8');
  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'package.json'), 'utf8'));
  const ver = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'version.json'), 'utf8'));

  assert.strictEqual(pkg.version, ver.version, 'package.json and version.json must match');
  const [maj, min, pat] = String(pkg.version).split('.').map(Number);
  assert(maj > 3 || (maj === 3 && (min > 4 || (min === 4 && pat >= 87))), `Expected version >= 3.4.87, got ${pkg.version}`);

  // Static check: no unauth GitHub actions/runs fetch on public load
  const ghFetchIdx = mainJs.indexOf('api.github.com/repos/wosbdc/wosBDC.github.io/actions/runs');
  if (ghFetchIdx !== -1) {
    const ctx = mainJs.slice(Math.max(0, ghFetchIdx - 600), ghFetchIdx + 100);
    assert(
      ctx.includes('currentUser') || ctx.includes('isAdmin') || ctx.includes('isR5') || ctx.includes('auth'),
      'GitHub actions/runs fetch must be gated to signed-in admin or removed'
    );
  }

  // Extract safeUrl + parseBulkHolidayLines for unit assertions
  assert(mainJs.includes('window.safeUrl = safeUrl;'), 'window.safeUrl must be exposed');
  assert(mainJs.includes('window.parseBulkHolidayLines ='), 'window.parseBulkHolidayLines must be exposed');
  assert(mainJs.includes('window.switchSettingsDrawerTab ='), 'window.switchSettingsDrawerTab must be exposed');
  assert(mainJs.includes('window.renderEventAdminSwitcherBar ='), 'window.renderEventAdminSwitcherBar must be exposed');

  // Verify Frost tab removed from Account Hub
  assert(!mainJs.includes('id="accTabBtnFrost"'), 'Account Hub Frost tab button must be removed');

  // Verify 5-tab Admin nav & zero legacy tab-indev/tab-settings buttons
  assert(!mainJs.includes('data-tab="tab-indev"'), 'Admin tab-indev button must be removed');
  assert(!mainJs.includes('data-tab="tab-settings"'), 'Admin tab-settings button must be removed');
  assert(mainJs.includes('daemon-status-row'), 'Compact daemon-status-row must be present');

  // Verify Bulk Add End-Date clamp & line-index removal
  assert(mainJs.includes('rmIdx') && mainJs.includes('target.lineIndex'), 'Bulk remove must filter by lineIndex');
  assert(
    mainJs.includes("schBulkEndDate')?.addEventListener('change'") &&
    mainJs.includes('if (bulkEndDate < bulkStartDate)'),
    'Bulk End Date must clamp >= Start Date'
  );

  // Unit test parseBulkHolidayLines for invalid date 02/31 rejection
  const pStart = mainJs.indexOf('window.parseBulkHolidayLines =');
  const pEnd = mainJs.indexOf('window.openScheduleEditorModal = async', pStart);
  assert(pStart !== -1 && pEnd !== -1, 'Could not locate parseBulkHolidayLines slice');
  const sandbox = {
    window: {},
    Date, Math, Number, parseInt, String, Array, Object, Set, RegExp, console
  };
  sandbox.window = sandbox;
  sandbox.window.getLocalTodayIsoStr = () => '2026-12-25';
  sandbox.window.getDaysInBirthdayMonth = (m, y) => new Date(y, m, 0).getDate();
  vm.runInNewContext(mainJs.slice(pStart, pEnd), sandbox);

  const badDates = sandbox.window.parseBulkHolidayLines(
    'Fake Leap | 02/31 - 03/02\nValid Event | 12/26 - 12/28\nBad April | 04/31',
    '2026-12-25',
    '2026-12-31',
    2026
  );
  const badLeap = badDates.find(d => d.title === 'Fake Leap');
  const badApr = badDates.find(d => d.title === 'Bad April');
  const validEv = badDates.find(d => d.title === 'Valid Event');
  assert(badLeap && !badLeap.startDate.includes('02-31') && badLeap.isCustomDates === false, `Invalid 02/31 must be rejected as custom date, got: ${JSON.stringify(badLeap)}`);
  assert(badApr && !badApr.startDate.includes('04-31') && badApr.isCustomDates === false, `Invalid 04/31 must be rejected as custom date, got: ${JSON.stringify(badApr)}`);
  assert(validEv && validEv.startDate === '2026-12-26' && validEv.endDate === '2026-12-28' && validEv.isCustomDates === true, `Valid Event 12/26 - 12/28 must be accepted, got: ${JSON.stringify(validEv)}`);
  assert.strictEqual(validEv.lineIndex, 1, 'lineIndex must track original input line index');

  console.log('  ✅ Static & unit checks PASSED (version 3.4.87, 02/31 & 04/31 rejected, Frost/In-Dev/Settings removed)');
}

async function runHeadlessChecks(serverUrl) {
  const browser = await puppeteer.launch({
    executablePath: chromePath,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage']
  });

  try {
    const page = await browser.newPage();
    const consoleErrors = [];
    const pageErrors = [];
    const gh403s = [];

    page.on('console', msg => {
      if (msg.type() === 'error') {
        const txt = msg.text();
        // Ignore only third-party offline Firebase/font network errors if unreachable in sandbox;
        // NEVER ignore GitHub API 403 or app errors!
        consoleErrors.push(txt);
      }
    });
    page.on('pageerror', err => pageErrors.push(String(err.message || err)));
    page.on('response', res => {
      if (res.url().includes('api.github.com') && res.status() === 403) {
        gh403s.push({ status: res.status(), url: res.url() });
      }
    });

    await page.setViewport({ width: 1280, height: 720 });
    await page.goto(serverUrl, { waitUntil: 'networkidle2', timeout: 30000 });
    await new Promise(r => setTimeout(r, 1500));

    // 1. Check zero GitHub API 403 & zero fatal console/page errors
    assert.strictEqual(gh403s.length, 0, `GitHub API 403 detected: ${JSON.stringify(gh403s)}`);
    assert.strictEqual(pageErrors.length, 0, `Page errors detected: ${JSON.stringify(pageErrors)}`);
    const realConsoleErrors = consoleErrors.filter(e => !e.includes('Failed to load resource: net::ERR_INTERNET_DISCONNECTED'));
    assert.strictEqual(realConsoleErrors.length, 0, `Console errors detected: ${JSON.stringify(realConsoleErrors)}`);
    console.log('  ✅ Zero console errors, zero page errors, zero GitHub API 403s on public load');

    // 2. Test window.safeUrl()
    const urlResults = await page.evaluate(() => ({
      js: window.safeUrl('javascript:alert(1)'),
      jsUpper: window.safeUrl('JAVASCRIPT:alert(1)'),
      data: window.safeUrl('data:text/html,<script>alert(1)</script>'),
      https: window.safeUrl('https://wosbdc.github.io/'),
      http: window.safeUrl('http://example.com/a'),
      slash: window.safeUrl('/schedule'),
      rel: window.safeUrl('./version.json'),
      hash: window.safeUrl('#top')
    }));
    assert.strictEqual(urlResults.js, '', 'safeUrl must block javascript:');
    assert.strictEqual(urlResults.jsUpper, '', 'safeUrl must block JAVASCRIPT:');
    assert.strictEqual(urlResults.data, '', 'safeUrl must block data:');
    assert.strictEqual(urlResults.https, 'https://wosbdc.github.io/');
    assert.strictEqual(urlResults.http, 'http://example.com/a');
    assert.strictEqual(urlResults.slash, '/schedule');
    assert.strictEqual(urlResults.rel, './version.json');
    assert.strictEqual(urlResults.hash, '#top');
    console.log('  ✅ window.safeUrl() security checks PASSED');

    // 3. Test 2-tab Settings Drawer
    const settingsState = await page.evaluate(() => {
      const appBtn = document.querySelector('.settings-drawer-tab[data-settings-tab="app"]');
      const clocksBtn = document.querySelector('.settings-drawer-tab[data-settings-tab="clocks"]');
      const appPanel = document.getElementById('settingsTabApp');
      const clocksPanel = document.getElementById('settingsTabClocks');
      if (!appBtn || !clocksBtn || !appPanel || !clocksPanel) return { missing: true };
      const initial = {
        appActive: appBtn.classList.contains('active'),
        appHidden: appPanel.hidden,
        clocksHidden: clocksPanel.hidden
      };
      clocksBtn.click();
      const afterClocks = {
        clocksActive: clocksBtn.classList.contains('active'),
        appHidden: appPanel.hidden,
        clocksHidden: clocksPanel.hidden
      };
      appBtn.click();
      const afterBack = {
        appActive: appBtn.classList.contains('active'),
        appHidden: appPanel.hidden,
        clocksHidden: clocksPanel.hidden
      };
      return { missing: false, initial, afterClocks, afterBack };
    });
    assert.strictEqual(settingsState.missing, false, 'Settings drawer 2-tab DOM elements missing');
    assert.strictEqual(settingsState.initial.appActive, true, 'App & Help tab should default active');
    assert.strictEqual(settingsState.initial.appHidden, false);
    assert.strictEqual(settingsState.initial.clocksHidden, true);
    assert.strictEqual(settingsState.afterClocks.clocksActive, true);
    assert.strictEqual(settingsState.afterClocks.appHidden, true);
    assert.strictEqual(settingsState.afterClocks.clocksHidden, false);
    assert.strictEqual(settingsState.afterBack.appActive, true);
    console.log('  ✅ 2-tab Settings Drawer switching PASSED');

    // 4. Test Sticky Event Switcher Pill Bar
    const switcherInfo = await page.evaluate(() => {
      const html = window.renderEventAdminSwitcherBar('showdown');
      const tmp = document.createElement('div');
      tmp.innerHTML = html;
      return {
        pills: tmp.querySelectorAll('.event-admin-switcher-pill').length,
        activeCount: tmp.querySelectorAll('.event-admin-switcher-pill.active').length,
        hasPublicBtn: !!tmp.querySelector('.event-admin-switcher-public')
      };
    });
    assert.strictEqual(switcherInfo.pills, 5, 'Event switcher must render 5 pills');
    assert.strictEqual(switcherInfo.activeCount, 1, 'Exactly 1 event pill should be active');
    assert.strictEqual(switcherInfo.hasPublicBtn, true, 'View Public Board button required');
    console.log('  ✅ Sticky Event Switcher Pill Bar PASSED (5 pills + View Public Board)');

    // 5. Test Guest Hero buttons & PWA Install Banner clearance + 0px overflow across 375/768/1280
    for (const vp of [
      { w: 1280, h: 720, mobile: false },
      { w: 768, h: 1024, mobile: false },
      { w: 375, h: 812, mobile: true }
    ]) {
      await page.setViewport({ width: vp.w, height: vp.h, isMobile: vp.mobile, hasTouch: vp.mobile });
      await new Promise(r => setTimeout(r, 300));

      await page.evaluate(() => {
        if (typeof window.showAutoInstallBanner === 'function') {
          window.showAutoInstallBanner(true);
        }
      });
      await new Promise(r => setTimeout(r, 700));
      const check = await page.evaluate(() => {
        const banner = document.getElementById('auto-pwa-install-banner');
        const nav = document.querySelector('.mobile-bottom-nav');
        const heroBtns = document.querySelectorAll('.guest-hero-actions button');
        let bannerOverlap = false;
        let bannerBottomPx = null;
        let navTopPx = null;
        if (banner && nav && getComputedStyle(nav).display !== 'none') {
          const bRect = banner.getBoundingClientRect();
          const nRect = nav.getBoundingClientRect();
          bannerBottomPx = Math.round(bRect.bottom);
          navTopPx = Math.round(nRect.top);
          bannerOverlap = bRect.bottom > nRect.top + 2;
        }
        const overflowPx = Math.max(
          document.documentElement.scrollWidth,
          document.body ? document.body.scrollWidth : 0
        ) - window.innerWidth;
        return {
          overflowPx,
          hasBanner: !!banner,
          bannerBottomPx,
          navTopPx,
          bannerOverlap,
          heroBtnCount: heroBtns.length,
          bannerClass: banner ? banner.className : '',
          bannerZIndex: banner ? getComputedStyle(banner).zIndex : null,
          bannerBottomCss: banner ? getComputedStyle(banner).bottom : null
        };
      });
      assert(check.overflowPx <= 0, `Horizontal overflow at ${vp.w}px: ${check.overflowPx}px`);
      assert.strictEqual(check.bannerOverlap, false, `Install banner overlaps bottom nav at ${vp.w}px (banner bottom ${check.bannerBottomPx}, nav top ${check.navTopPx})`);
      console.log(`  ✅ ${vp.w}px: 0px overflow, banner=${check.hasBanner} (bottom=${check.bannerBottomCss}, z=${check.bannerZIndex}, overlap=${check.bannerOverlap}), guestHeroBtns=${check.heroBtnCount}`);
    }

  } finally {
    await browser.close();
  }
}

(async () => {
  console.log('🧪 Starting v3.4.87 Fixes & Remodel Headless QA...');
  runStaticChecks();
  const server = await startServer();
  try {
    await runHeadlessChecks(`http://127.0.0.1:${PORT}/`);
    console.log('\n🎉 ALL v3.4.87 HEADLESS QA CHECKS PASSED!');
  } finally {
    server.close();
  }
})().catch(err => {
  console.error('❌ v3.4.87 QA FAILED:', err);
  process.exit(1);
});
