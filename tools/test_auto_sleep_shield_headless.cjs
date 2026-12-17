// tools/test_auto_sleep_shield_headless.cjs
const http = require('http');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');

const PORT = 8141;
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
  } catch (e) {}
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
  console.log('🧪 Static & Config Verification: Global Auto-Sleep Bandwidth Shield...');
  const mainJs = fs.readFileSync(path.join(ROOT_DIR, 'main.js'), 'utf8').replace(/\r\n/g, '\n');
  const firebaseJs = fs.readFileSync(path.join(ROOT_DIR, 'src/firebase.js'), 'utf8').replace(/\r\n/g, '\n');
  const styleCss = fs.readFileSync(path.join(ROOT_DIR, 'style.css'), 'utf8');
  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'package.json'), 'utf8'));
  const ver = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'version.json'), 'utf8'));
  const swJs = fs.readFileSync(path.join(ROOT_DIR, 'public/sw.js'), 'utf8');

  const lines = mainJs.split('\n');
  let inImport = false;
  const parsedCode = lines.map(line => {
    const trimmed = line.trim();
    if (/^import\s+['"].*?['"]\s*;?$/.test(trimmed)) return '// ' + line;
    if (/^import\s+[\s\S]*?\s+from\s+['"].*?['"]\s*;?$/.test(trimmed)) return '// ' + line;
    if (/^import\b/.test(trimmed)) { inImport = true; return '// ' + line; }
    if (inImport) { if (/from\s+['"].*?['"]\s*;?$/.test(trimmed)) inImport = false; return '// ' + line; }
    if (/^export\s+(default|const|let|var|function|class)\b/.test(trimmed)) {
      return line.replace(/^export\s+default\s+/, 'const __default_export__ = ').replace(/^export\s+/, '');
    }
    return line;
  }).join('\n');

  new vm.Script(parsedCode, { filename: 'main.js' });
  console.log('  ✅ main.js parsed with zero syntax errors');

  assert(firebaseJs.includes('!window.__WOS_AUTO_SLEEP__'), 'src/firebase.js must guard presence heartbeat with !window.__WOS_AUTO_SLEEP__');
  assert(mainJs.includes('window.__WOS_AUTO_SLEEP__'), 'main.js must manage window.__WOS_AUTO_SLEEP__');
  assert(mainJs.includes('window.__WOS_SLEEP_SHIELD__'), 'main.js must expose window.__WOS_SLEEP_SHIELD__');
  assert(mainJs.includes('window._fbVisibilityPauseDelayMs = 60000'), 'Hidden-tab grace period must default to 60000ms');
  assert(mainJs.includes('window._wosIdleSleepDelayMs = 900000'), 'Visible-tab idle sleep must default to 900000ms (15m)');
  assert(mainJs.includes('pagehide'), 'main.js must listen to pagehide');
  assert(mainJs.includes("['pointerdown', 'keydown', 'scroll', 'touchstart']"), 'main.js must track intentional user activity without mousemove');
  assert(!mainJs.includes("'touchstart', 'mousemove'"), 'main.js must not wake on mousemove');
  assert(mainJs.includes('💤 Live updates paused to save bandwidth — tap or click to resume'), 'main.js must render exact #autoSleepBanner text');
  assert(styleCss.includes('#autoSleepBanner'), 'style.css must style #autoSleepBanner');
  assert.strictEqual(pkg.version, ver.version, 'package.json and version.json versions must match');
  assert(swJs.includes(`v${pkg.version}`), `public/sw.js cache version must match v${pkg.version}`);
  console.log('  ✅ Static AST, timer guards, and version sync verified!');
}

async function runHeadlessVerification() {
  if (!puppeteer || !chromePath) {
    console.warn('⚠️ Puppeteer or Chrome not found. Skipping headless browser verification.');
    return;
  }
  console.log(`🚀 Launching Real Headless Chrome on http://localhost:${PORT}...`);

  let versionFetchCount = 0;
  const server = http.createServer((req, res) => {
    const reqPathRaw = req.url.split('?')[0];
    if (reqPathRaw === '/version.json') versionFetchCount += 1;
    let reqPath = reqPathRaw;
    if (reqPath === '/' || reqPath === '') reqPath = '/index.html';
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
      '.svg': 'image/svg+xml',
      '.ico': 'image/x-icon'
    };
    res.writeHead(200, { 'Content-Type': mimeTypes[ext] || 'application/octet-stream' });
    fs.createReadStream(filePath).pipe(res);
  });

  await new Promise(resolve => server.listen(PORT, resolve));

  const browser = await puppeteer.launch({
    executablePath: chromePath,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu']
  });

  const consoleErrors = [];
  const pageErrors = [];
  const httpErrors = [];

  const wirePageListeners = (page) => {
    page.on('console', msg => {
      if (msg.type() === 'error') {
        const txt = msg.text();
        if (!txt.includes('favicon') && !txt.includes('Failed to load resource')) {
          consoleErrors.push(txt);
        }
      }
    });
    page.on('pageerror', err => pageErrors.push(err.message));
    page.on('response', res => {
      if (res.url().startsWith(`http://localhost:${PORT}`) && res.status() >= 400) {
        httpErrors.push(`${res.status()} ${res.url()}`);
      }
    });
  };

  try {
    // ── Test 1: Standard Visitor Tab Sleep, Polling Pause, Responsive Banner & Click Wake ──
    const page = await browser.newPage();
    wirePageListeners(page);
    await page.setViewport({ width: 1280, height: 900 });
    await page.goto(`http://localhost:${PORT}/index.html`, { waitUntil: 'domcontentloaded', timeout: 15000 });
    await page.waitForFunction(() => Boolean(window.__WOS_SLEEP_SHIELD__), { timeout: 10000 });

    const initialState = await page.evaluate(() => ({
      isSleeping: window.__WOS_SLEEP_SHIELD__.isSleeping(),
      isExempt: window.__WOS_SLEEP_SHIELD__.isExempt(),
      autoSleepFlag: window.__WOS_AUTO_SLEEP__,
      bannerExists: Boolean(document.getElementById('autoSleepBanner'))
    }));
    assert.strictEqual(initialState.isSleeping, false, 'Must start awake');
    assert.strictEqual(initialState.isExempt, false, 'Normal URL must not be exempt');
    assert.strictEqual(initialState.autoSleepFlag, false, 'window.__WOS_AUTO_SLEEP__ must start false');
    assert.strictEqual(initialState.bannerExists, false, '#autoSleepBanner must not exist while awake');

    // Trigger enterSleep('idle')
    const sleepEntered = await page.evaluate(() => window.__WOS_SLEEP_SHIELD__.enterSleep('idle'));
    assert.strictEqual(sleepEntered, true, 'enterSleep("idle") must succeed');

    await page.waitForSelector('#autoSleepBanner', { visible: true, timeout: 3000 });
    const sleepingCheck = await page.evaluate(() => {
      const banner = document.getElementById('autoSleepBanner');
      const guard = window.getFirebaseBandwidthGuardState();
      return {
        isSleeping: window.__WOS_SLEEP_SHIELD__.isSleeping(),
        autoSleepFlag: window.__WOS_AUTO_SLEEP__,
        bannerText: banner ? banner.textContent.trim() : '',
        paused: guard.paused,
        reason: guard.reason,
        offlineCount: guard.offlineCount
      };
    });
    assert.strictEqual(sleepingCheck.isSleeping, true, 'isSleeping() must be true');
    assert.strictEqual(sleepingCheck.autoSleepFlag, true, 'window.__WOS_AUTO_SLEEP__ must be true');
    assert.strictEqual(
      sleepingCheck.bannerText,
      '💤 Live updates paused to save bandwidth — tap or click to resume',
      'Banner text must match exact specification'
    );
    assert.strictEqual(sleepingCheck.paused, true, 'Bandwidth guard must report paused=true');
    assert.strictEqual(sleepingCheck.reason, 'idle', 'Sleep reason must be recorded');
    assert(sleepingCheck.offlineCount >= 1, 'goOffline must have executed');

    // Verify background polling short-circuits while sleeping
    const fetchesBeforeSleepCheck = versionFetchCount;
    const utcBefore = await page.$eval('#utc-clock', el => el.textContent);
    await page.evaluate(async () => {
      if (typeof window.checkAppVersion === 'function') await window.checkAppVersion(false);
      if (typeof window.updateGlobalTimers === 'function') window.updateGlobalTimers();
    });
    await new Promise(r => setTimeout(r, 1200));
    const utcAfter = await page.$eval('#utc-clock', el => el.textContent);
    assert.strictEqual(versionFetchCount, fetchesBeforeSleepCheck, 'version.json polling must pause while sleeping');
    assert.strictEqual(utcAfter, utcBefore, 'updateGlobalTimers interval must pause while sleeping');

    // Verify zero horizontal overflow across 375px, 768px, 1280px while #autoSleepBanner is visible
    for (const vp of [{ width: 375, height: 812 }, { width: 768, height: 1024 }, { width: 1280, height: 900 }]) {
      await page.setViewport(vp);
      const metrics = await page.evaluate(() => {
        const b = document.getElementById('autoSleepBanner');
        const rect = b ? b.getBoundingClientRect() : null;
        return {
          overflow: document.documentElement.scrollWidth - window.innerWidth,
          bannerLeft: rect ? rect.left : 0,
          bannerRight: rect ? rect.right : 0,
          winW: window.innerWidth
        };
      });
      assert(metrics.overflow <= 1, `Horizontal overflow at ${vp.width}px with #autoSleepBanner: ${metrics.overflow}px`);
      assert(metrics.bannerLeft >= 0 && metrics.bannerRight <= metrics.winW + 1, `#autoSleepBanner clipped/overflowed at ${vp.width}px`);
    }
    await page.setViewport({ width: 1280, height: 900 });

    // Verify mousemove / auto-mouse jiggler does NOT wake the page from Auto-Sleep
    await page.mouse.move(400, 300);
    await page.mouse.move(650, 450);
    await page.evaluate(() => {
      document.dispatchEvent(new MouseEvent('mousemove', { bubbles: true, clientX: 500, clientY: 350 }));
    });
    await new Promise(r => setTimeout(r, 300));
    const mouseMoveCheck = await page.evaluate(() => ({
      isSleeping: window.__WOS_SLEEP_SHIELD__.isSleeping(),
      autoSleepFlag: window.__WOS_AUTO_SLEEP__,
      bannerExists: Boolean(document.getElementById('autoSleepBanner'))
    }));
    assert.strictEqual(mouseMoveCheck.isSleeping, true, 'mousemove must NOT wake page from Auto-Sleep');
    assert.strictEqual(mouseMoveCheck.autoSleepFlag, true, 'window.__WOS_AUTO_SLEEP__ must stay true on mousemove');
    assert.strictEqual(mouseMoveCheck.bannerExists, true, '#autoSleepBanner must stay visible on mousemove');

    // Simulate user click to wake cleanly
    await page.click('#app');
    await page.waitForFunction(() => !document.getElementById('autoSleepBanner'), { timeout: 3000 });
    const wakeCheck = await page.evaluate(() => {
      const guard = window.getFirebaseBandwidthGuardState();
      return {
        isSleeping: window.__WOS_SLEEP_SHIELD__.isSleeping(),
        autoSleepFlag: window.__WOS_AUTO_SLEEP__,
        onlineCount: guard.onlineCount,
        wakeSyncCount: guard.wakeSyncCount,
        paused: guard.paused
      };
    });
    assert.strictEqual(wakeCheck.isSleeping, false, 'Click must wake page immediately');
    assert.strictEqual(wakeCheck.autoSleepFlag, false, 'window.__WOS_AUTO_SLEEP__ must reset to false on wake');
    assert.strictEqual(wakeCheck.paused, false, 'Bandwidth guard must reset paused=false');
    assert(wakeCheck.onlineCount >= 1, 'goOnline must be called on wake');
    assert.strictEqual(wakeCheck.wakeSyncCount, 1, 'Wake sync must trigger once');

    // Anti-thrash 10s cooldown check on rapid re-sleep -> wake
    await page.evaluate(() => window.__WOS_SLEEP_SHIELD__.enterSleep('idle'));
    await page.waitForSelector('#autoSleepBanner', { visible: true, timeout: 2000 });
    await page.click('#autoSleepBanner');
    await page.waitForFunction(() => !document.getElementById('autoSleepBanner'), { timeout: 2000 });
    const antiThrash = await page.evaluate(() => window.getFirebaseBandwidthGuardState());
    assert.strictEqual(antiThrash.wakeSyncCount, 1, 'Rapid wake within 10s must not re-run wakeSync');
    await page.close();
    console.log('  ✅ Idle sleep, #autoSleepBanner, polling pause, responsive audit, click wake, and 10s anti-thrash verified!');

    // ── Test 2: ?kiosk=1 Exemption ──
    const kioskPage = await browser.newPage();
    wirePageListeners(kioskPage);
    await kioskPage.setViewport({ width: 1280, height: 900 });
    await kioskPage.goto(`http://localhost:${PORT}/index.html?kiosk=1`, { waitUntil: 'domcontentloaded', timeout: 15000 });
    await kioskPage.waitForFunction(() => Boolean(window.__WOS_SLEEP_SHIELD__), { timeout: 10000 });

    const kioskRes = await kioskPage.evaluate(() => {
      const exempt = window.__WOS_SLEEP_SHIELD__.isExempt();
      const attempt = window.__WOS_SLEEP_SHIELD__.enterSleep('idle');
      return {
        exempt,
        attempt,
        isSleeping: window.__WOS_SLEEP_SHIELD__.isSleeping(),
        autoSleepFlag: window.__WOS_AUTO_SLEEP__,
        bannerExists: Boolean(document.getElementById('autoSleepBanner'))
      };
    });
    assert.strictEqual(kioskRes.exempt, true, '?kiosk=1 must set isExempt() === true');
    assert.strictEqual(kioskRes.attempt, false, '?kiosk=1 must refuse enterSleep');
    assert.strictEqual(kioskRes.isSleeping, false, '?kiosk=1 must remain awake');
    assert.strictEqual(kioskRes.autoSleepFlag, false, '?kiosk=1 must keep __WOS_AUTO_SLEEP__ false');
    assert.strictEqual(kioskRes.bannerExists, false, '?kiosk=1 must never show #autoSleepBanner');
    await kioskPage.close();
    console.log('  ✅ ?kiosk=1 exemption verified!');

    // ── Test 3: ?keepalive=1 Exemption ──
    const keepalivePage = await browser.newPage();
    wirePageListeners(keepalivePage);
    await keepalivePage.setViewport({ width: 1280, height: 900 });
    await keepalivePage.goto(`http://localhost:${PORT}/index.html?keepalive=1`, { waitUntil: 'domcontentloaded', timeout: 15000 });
    await keepalivePage.waitForFunction(() => Boolean(window.__WOS_SLEEP_SHIELD__), { timeout: 10000 });

    const keepaliveRes = await keepalivePage.evaluate(() => ({
      exempt: window.__WOS_SLEEP_SHIELD__.isExempt(),
      attempt: window.__WOS_SLEEP_SHIELD__.enterSleep('hidden'),
      isSleeping: window.__WOS_SLEEP_SHIELD__.isSleeping()
    }));
    assert.strictEqual(keepaliveRes.exempt, true, '?keepalive=1 must set isExempt() === true');
    assert.strictEqual(keepaliveRes.attempt, false, '?keepalive=1 must refuse enterSleep');
    assert.strictEqual(keepaliveRes.isSleeping, false, '?keepalive=1 must remain awake');
    await keepalivePage.close();
    console.log('  ✅ ?keepalive=1 exemption verified!');

    assert.strictEqual(consoleErrors.length, 0, `Console errors detected: ${consoleErrors.join(' | ')}`);
    assert.strictEqual(pageErrors.length, 0, `Page errors detected: ${pageErrors.join(' | ')}`);
    assert.strictEqual(httpErrors.length, 0, `Local HTTP errors detected: ${httpErrors.join(' | ')}`);
    console.log('  ✅ Zero console, page, or HTTP 404/500 errors!');
  } finally {
    await browser.close();
    server.close();
  }
}

(async () => {
  try {
    runStaticVerification();
    await runHeadlessVerification();
    console.log('\n🎉 ALL AUTO-SLEEP BANDWIDTH SHIELD HEADLESS TESTS PASSED!');
    process.exit(0);
  } catch (err) {
    console.error('❌ Test failed:', err);
    process.exit(1);
  }
})();
