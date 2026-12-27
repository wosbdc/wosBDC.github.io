// tools/test_v3491_gatekeeper_autopost_headless.cjs
const http = require('http');
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const { execSync } = require('child_process');

const PORT = 8151;
const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const SCREENSHOT_DIR = process.env.GK_QA_SCREENSHOT_DIR
  ? path.resolve(process.env.GK_QA_SCREENSHOT_DIR)
  : path.join(ROOT_DIR, 'test_artifacts', 'v3491');

const puppeteer = require('C:\\Users\\Brian\\Documents\\antigravity\\brian_theater\\node_modules\\puppeteer-core');
const chromePath = 'C:/Program Files/Google/Chrome/Application/chrome.exe';

function runStaticVerification() {
  console.log('🧪 Static, Rules & Version Checks: v3.4.91 GateKeeper Auto-Post...');
  execSync('node --check main.js', { cwd: ROOT_DIR, stdio: 'pipe' });

  const rules = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'database.rules.json'), 'utf8')).rules;
  const expectedAdminExpr = "auth != null && ((auth.token.email_verified === true && auth.token.email === 'briandivacox@gmail.com') || root.child('config/adminUids').child(auth.uid).exists() || (root.child('users').child(auth.uid).child('gameId').exists() && root.child('config/admins').child(root.child('users').child(auth.uid).child('gameId').val() + '').exists()))";

  assert(rules.gatekeeper_live_events, 'database.rules.json missing gatekeeper_live_events');
  assert.strictEqual(rules.gatekeeper_live_events['.read'], expectedAdminExpr, 'gatekeeper_live_events .read must match verified admin expression');
  assert.strictEqual(rules.gatekeeper_live_events['.write'], false, 'gatekeeper_live_events .write must be false');

  assert(rules.gatekeeper_live_events_cmd, 'database.rules.json missing gatekeeper_live_events_cmd');
  assert.strictEqual(rules.gatekeeper_live_events_cmd['.read'], expectedAdminExpr, 'gatekeeper_live_events_cmd .read must match verified admin expression');
  assert.strictEqual(rules.gatekeeper_live_events_cmd['.write'], expectedAdminExpr, 'gatekeeper_live_events_cmd .write must match verified admin expression');
  assert.strictEqual(rules.gatekeeper_live_events_cmd['.validate'], "newData.val() === null || newData.hasChildren(['action'])", 'gatekeeper_live_events_cmd .validate mismatch');

  assert(rules.mercenary_boss_progress && rules.mercenary_boss_progress['.write'] === expectedAdminExpr, 'mercenary_boss_progress .write must stay protected');

  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'package.json'), 'utf8'));
  const ver = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'version.json'), 'utf8'));
  const pubVer = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'public/version.json'), 'utf8'));
  const swJs = fs.readFileSync(path.join(ROOT_DIR, 'public/sw.js'), 'utf8');
  const indexHtml = fs.readFileSync(path.join(ROOT_DIR, 'index.html'), 'utf8');
  const changelog = fs.readFileSync(path.join(ROOT_DIR, 'CHANGELOG.md'), 'utf8');
  const pubChangelog = fs.readFileSync(path.join(ROOT_DIR, 'public/CHANGELOG.md'), 'utf8');
  const mainJs = fs.readFileSync(path.join(ROOT_DIR, 'main.js'), 'utf8');
  const styleCss = fs.readFileSync(path.join(ROOT_DIR, 'style.css'), 'utf8');

  assert.strictEqual(pkg.version, '3.4.91', 'package.json version must be 3.4.91');
  assert.strictEqual(ver.version, '3.4.91', 'version.json version must be 3.4.91');
  assert.strictEqual(ver.forceReload, true, 'version.json forceReload must be true');
  assert.strictEqual(pubVer.version, '3.4.91', 'public/version.json version must be 3.4.91');
  assert.strictEqual(pubVer.forceReload, true, 'public/version.json forceReload must be true');
  assert(swJs.includes('wos-bdc-pwa-v3.4.91'), 'sw.js CACHE_NAME must be wos-bdc-pwa-v3.4.91');
  assert(indexHtml.includes('v3.4.91'), 'index.html must contain v3.4.91');
  assert(changelog.includes('## [3.4.91]'), 'CHANGELOG.md must contain 3.4.91');
  assert(pubChangelog.includes('## [3.4.91]'), 'public/CHANGELOG.md must contain 3.4.91');

  const sectionMatch = changelog.match(/## \[3\.4\.91\][\s\S]*?(?=\n## \[|$)/);
  assert(sectionMatch, 'Could not parse 3.4.91 CHANGELOG section');
  const bullets = sectionMatch[0].split(/\r?\n/).filter(l => l.trim().startsWith('- '));
  assert(bullets.length >= 4, 'Expected at least 4 changelog bullets');
  bullets.forEach(b => {
    const words = b.replace(/^- /, '').trim().split(/\s+/).filter(Boolean);
    assert(words.length <= 10, `Changelog bullet exceeds 10 words (${words.length}): ${b}`);
  });

  assert(mainJs.includes('<span>Spears</span>'), 'Bear Trap donation label must stay Spears');
  assert(mainJs.includes("ref(db, 'gatekeeper_live_events')"), 'Missing gatekeeper_live_events listener');
  assert(mainJs.includes("ref(db, 'gatekeeper_live_events_cmd')"), 'Missing gatekeeper_live_events_cmd writer');
  assert(styleCss.includes('.gk-autopost-card'), 'Missing .gk-autopost-card CSS');
  assert(styleCss.includes('dialog.gk-config-dialog'), 'Missing dialog.gk-config-dialog CSS');
  console.log('  ✅ Static, Rules & Version checks passed!');
}

async function runHeadlessQA() {
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });

  const server = http.createServer((req, res) => {
    const reqPathRaw = req.url.split('?')[0];
    if (reqPathRaw === '/favicon.ico') {
      res.writeHead(204);
      res.end();
      return;
    }
    const reqPath = (reqPathRaw === '/' || reqPathRaw === '') ? '/index.html' : reqPathRaw;
    const filePath = path.join(DIST_DIR, reqPath);
    if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end('Not Found');
      return;
    }
    const ext = path.extname(filePath).toLowerCase();
    const mime = {
      '.html': 'text/html; charset=utf-8',
      '.js': 'application/javascript; charset=utf-8',
      '.css': 'text/css; charset=utf-8',
      '.json': 'application/json; charset=utf-8',
      '.png': 'image/png',
      '.svg': 'image/svg+xml',
      '.ico': 'image/x-icon'
    };
    res.writeHead(200, { 'Content-Type': mime[ext] || 'application/octet-stream' });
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
        if (!txt.includes('fonts.googleapis') && !txt.includes('ui-avatars.com') && !txt.includes('firebaseio.com') && !txt.includes('gstatic.com') && !txt.includes('jsdelivr')) {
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

    await page.setViewport({ width: 1280, height: 820 });
    await page.goto(`http://localhost:${PORT}/`, { waitUntil: 'domcontentloaded', timeout: 20000 });
    await page.waitForFunction(
      () => Boolean(
        window.renderGateKeeperAutoPostStrip &&
        window.getGateKeeperLiveEventViewState &&
        window.refreshGateKeeperAutoPostStripUi &&
        window.openGateKeeperConfigModal &&
        window.sendGateKeeperLiveEventCmd &&
        window.buildGateKeeperLiveEventCmdPayload &&
        window.cleanupGateKeeperLiveEvents &&
        window.views &&
        window.views.mercenaryAdmin &&
        window.views.bearTrapAdmin
      ),
      { timeout: 15000 }
    );
    await new Promise(r => setTimeout(r, 600));

    // Dismiss any PWA banner if present for clean screenshots
    await page.evaluate(() => {
      document.getElementById('auto-pwa-install-banner')?.remove();
      sessionStorage.setItem('wos_dismissed_pwa_install', 'true');
      window.systemAdmins = { '318843189': 'R5' };
      window.currentUser = { uid: 'qa-r5-uid', gameId: '318843189', chiefName: 'Diva', name: 'Diva', role: 'R5' };
      window.getAdminLevel = (u) => (u && String(u.gameId) === '318843189' ? 'R5' : false);
      window.isAdminUser = (u) => window.getAdminLevel(u || window.currentUser) !== false;
      window.refreshIdToNameMap = async () => ({});
      window.getRegisteredAltSets = async () => ({ altNamesSet: new Set(), altGidsSet: new Set(), primaryNamesSet: new Set(), primaryGidsSet: new Set() });
      window.fetchRoster = async () => ({
        '318843189': { gameId: '318843189', name: 'Diva', chiefName: 'Diva', status: 'Active' },
        '100000001': { gameId: '100000001', name: 'FrostKing', chiefName: 'FrostKing', status: 'Active' },
        '100000002': { gameId: '100000002', name: 'IceQueen', chiefName: 'IceQueen', status: 'Active' }
      });
      window.fetchMercenaryData = async () => ({
        '318843189': { signedUp: true, scoutLevel: 25, phase: 'Phase 2', difficulty: 'Nightmare' },
        '100000001': { signedUp: false, scoutLevel: 15, phase: 'Phase 1', difficulty: 'Hard' }
      });
      window.fetchMercenaryBossProgress = async () => ({ lv1: 10, lv2: 10, lv3: 12, lv4: 8, lv5: 3 });
      window.fetchBearTrapData = async () => ({
        '318843189': { signedUp: true, donated: 42 },
        '100000001': { signedUp: false, donated: 0 }
      });
    });

    // Test 1: Pure view state logic across all statuses
    const stateCheck = await page.evaluate(() => {
      const now = Date.UTC(2026, 11, 27, 12, 0, 0);
      window._gkLiveEventsState = {
        updatedAt: now - 30000,
        mercenary: {
          autoPostEnabled: true,
          intervalMinutes: 240,
          nextPostAt: now + (2 * 3600000 + 15 * 60000 + 30000),
          lastReason: 'Unlock',
          unlockedCount: 2,
          eventActive: true,
          customMessage: 'Bosses: {bosses}'
        },
        preBt: {
          autoPostEnabled: true,
          postTimeUtc: '15:55',
          coronationTimeUtc: '16:30',
          nextPreBtAt: now + (1 * 86400000 + 3 * 3600000 + 55 * 60000 + 10000),
          nextCoronationAt: now + (1 * 86400000 + 4 * 3600000 + 30 * 60000 + 10000),
          preBtRulesMessage: 'Donate Spears before 15:55 UTC!',
          spamGuardActive: true,
          spamGuardEnabled: true
        }
      };
      const mercOn = window.getGateKeeperLiveEventViewState('mercenary', now);
      const btOn = window.getGateKeeperLiveEventViewState('beartrap', now);

      window._gkLiveEventsState.mercenary.autoPostEnabled = false;
      const mercPaused = window.getGateKeeperLiveEventViewState('mercenary', now);

      window._gkLiveEventsState.mercenary.allUnlocked = true;
      const mercAll = window.getGateKeeperLiveEventViewState('mercenary', now);

      window._gkLiveEventsState.mercenary.allUnlocked = false;
      window._gkLiveEventsState.mercenary.eventActive = false;
      const mercInactive = window.getGateKeeperLiveEventViewState('mercenary', now);

      window._gkLiveEventsState.updatedAt = now - (6 * 60 * 1000);
      const mercOffline = window.getGateKeeperLiveEventViewState('mercenary', now);
      const btOffline = window.getGateKeeperLiveEventViewState('beartrap', now);

      return { mercOn, btOn, mercPaused, mercAll, mercInactive, mercOffline, btOffline };
    });

    assert.strictEqual(stateCheck.mercOn.statusKey, 'on');
    assert.strictEqual(stateCheck.mercOn.timerText, 'Next 4h Post: 2h 15m 30s');
    assert.strictEqual(stateCheck.mercOn.lastReason, 'Unlock');
    assert.strictEqual(stateCheck.mercPaused.statusKey, 'paused');
    assert.strictEqual(stateCheck.mercAll.timerText, 'All 5 Unlocked');
    assert.strictEqual(stateCheck.mercInactive.timerText, 'Event Inactive');
    assert.strictEqual(stateCheck.mercOffline.statusKey, 'offline');
    assert.strictEqual(stateCheck.btOn.statusKey, 'on');
    assert.strictEqual(stateCheck.btOn.spamGuardState, 'ACTIVE');
    assert(stateCheck.btOn.preBtCountdownText.includes('Pre-BT Rules (15:55 UTC): in 1d 3h 55m 10s'));
    assert(stateCheck.btOn.coronationCountdownText.includes('Coronation (16:30 UTC): in 1d 4h 30m 10s'));
    assert.strictEqual(stateCheck.btOffline.statusKey, 'offline');
    console.log('  ✅ Test 1 PASSED: State machine (ON/PAUSED/OFFLINE/All 5/Inactive/SpamGuard/Countdowns)');

    // Test 2: Non-admin guard on real sendGateKeeperLiveEventCmd
    const guardCheck = await page.evaluate(async () => {
      const origUser = window.currentUser;
      window.currentUser = { uid: 'guest-uid', gameId: '999999', role: 'R1' };
      const res = await window.sendGateKeeperLiveEventCmd('POST_MERCENARY_NOW', {});
      window.currentUser = origUser;
      document.getElementById('toast-container')?.remove();
      return res;
    });
    assert.strictEqual(guardCheck, false, 'Non-admin must be blocked from sending GateKeeper commands');
    console.log('  ✅ Test 2 PASSED: Client-side R4/R5 admin guard blocks unauthorized commands');

    // Wrap sendGateKeeperLiveEventCmd to capture exact action/payload during UI interaction tests
    await page.evaluate(() => {
      window._capturedGkCmds = [];
      window.sendGateKeeperLiveEventCmd = async (action, payload = {}, btnEl = null) => {
        window._capturedGkCmds.push({
          action,
          payload,
          built: window.buildGateKeeperLiveEventCmdPayload(action, payload, window.currentUser),
          btnId: btnEl ? btnEl.id : null
        });
        if (window.showToast) window.showToast(`Captured ${action}`, 'success');
        return true;
      };
    });

    // Set fresh live state for Mercenary & Bear Trap DOM tests
    await page.evaluate(() => {
      const now = Date.now();
      window._gkLiveEventsState = {
        updatedAt: now,
        mercenary: {
          autoPostEnabled: true,
          intervalMinutes: 240,
          nextPostAt: now + (3 * 3600000 + 44 * 60000 + 25000),
          lastReason: 'Unlock',
          unlockedCount: 2,
          eventActive: true,
          customMessage: ''
        },
        preBt: {
          autoPostEnabled: true,
          postTimeUtc: '15:55',
          coronationTimeUtc: '16:30',
          nextPreBtAt: now + (1 * 86400000 + 2 * 3600000 + 18 * 60000 + 40000),
          nextCoronationAt: now + (1 * 86400000 + 2 * 3600000 + 53 * 60000 + 40000),
          preBtRulesMessage: 'BT opens at 16:00 UTC! Keep rally slots open and donate Spears!',
          spamGuardActive: true,
          spamGuardEnabled: true
        }
      };
    });

    // Test 3: Mercenary Admin mount, ticking timer, buttons, modal & XSS safety
    await page.evaluate(async () => {
      document.documentElement.setAttribute('data-theme', 'midnight');
      window._mercAdminActiveTab = 'deck';
      await window.views.mercenaryAdmin();
    });
    await new Promise(r => setTimeout(r, 300));

    const mercCheck1 = await page.evaluate(() => {
      const panel = document.getElementById('mercTabPanelDeck');
      const card = document.getElementById('gkAutoPostCard_mercenary');
      const firstChildIsCard = panel && panel.firstElementChild === card;
      const statusText = card?.querySelector('[data-gk-role="status"]')?.textContent || '';
      const timer1 = card?.querySelector('[data-gk-role="timer"]')?.textContent || '';
      const reasonText = card?.querySelector('[data-gk-role="reason"]')?.textContent || '';
      const btns = Array.from(card?.querySelectorAll('.gk-ap-btn') || []).map(b => ({
        id: b.id,
        text: b.textContent.trim(),
        h: Math.round(b.getBoundingClientRect().height)
      }));
      return { firstChildIsCard, statusText, timer1, reasonText, btns, html: card?.textContent || '' };
    });

    assert.strictEqual(mercCheck1.firstChildIsCard, true, 'Mercenary GK card must be first child of #mercTabPanelDeck');
    assert.strictEqual(mercCheck1.statusText, '🤖 Auto-Post: ON');
    assert(mercCheck1.html.includes('⚡ Instant on boss unlock'));
    assert.strictEqual(mercCheck1.reasonText, 'Last: Unlock');
    mercCheck1.btns.forEach(b => assert(b.h >= 36, `Button ${b.id} height ${b.h}px < 36px`));

    // Verify 1s live countdown ticker mutated DOM
    await new Promise(r => setTimeout(r, 1400));
    const mercTimer2 = await page.$eval('#gkAutoPostCard_mercenary [data-gk-role="timer"]', el => el.textContent);
    assert.notStrictEqual(mercTimer2, mercCheck1.timer1, `Mercenary countdown did not tick (${mercCheck1.timer1} -> ${mercTimer2})`);

    // Screenshots: Midnight 1280px
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'merc_midnight_1280.png') });

    // Light mode 1280px
    await page.evaluate(() => document.documentElement.setAttribute('data-theme', 'light'));
    await new Promise(r => setTimeout(r, 150));
    const mercLightColors = await page.evaluate(() => {
      const pill = document.querySelector('#gkAutoPostCard_mercenary .gk-ap-status-pill');
      const card = document.getElementById('gkAutoPostCard_mercenary');
      return {
        cardBg: getComputedStyle(card).backgroundColor,
        pillColor: getComputedStyle(pill).color
      };
    });
    assert(mercLightColors.cardBg !== 'rgba(0, 0, 0, 0)', 'Light card background should be opaque surface');
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'merc_light_1280.png') });

    // Responsive overflow checks on Mercenary Admin across 375/768/1280 in both themes
    for (const theme of ['midnight', 'light']) {
      await page.evaluate(t => document.documentElement.setAttribute('data-theme', t), theme);
      for (const vp of [{ w: 375, h: 812 }, { w: 768, h: 1024 }, { w: 1280, h: 820 }]) {
        await page.setViewport({ width: vp.w, height: vp.h });
        await new Promise(r => setTimeout(r, 120));
        const ov = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        assert(ov <= 1, `Mercenary overflow at ${vp.w}px (${theme}): +${ov}px`);
        if (theme === 'midnight' && vp.w === 375) {
          await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'merc_midnight_375.png') });
        }
      }
    }

    await page.setViewport({ width: 1280, height: 820 });
    await page.evaluate(() => document.documentElement.setAttribute('data-theme', 'midnight'));

    // Test Mercenary Pause & Post Now clicks
    await page.click('#gkMercPauseBtn');
    await page.click('#gkMercPostNowBtn');

    // Open Mercenary Config Modal, test preset chip, validation error, valid Save, Escape & Backdrop close, XSS safety
    await page.click('#gkMercConfigBtn');
    await page.waitForSelector('dialog#gkConfigDialog[open]');
    const modalAttrs = await page.$eval('#gkConfigDialog', d => ({
      role: d.getAttribute('role'),
      ariaModal: d.getAttribute('aria-modal')
    }));
    assert.strictEqual(modalAttrs.role, 'dialog');
    assert.strictEqual(modalAttrs.ariaModal, 'true');

    // Click 2h preset chip
    await page.click('.gk-cfg-preset-btn[data-minutes="120"]');
    const afterPreset = await page.$eval('#gkCfgInterval', el => el.value);
    assert.strictEqual(afterPreset, '120');

    // Screenshot modal open
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'merc_modal_midnight_1280.png') });

    // Validation check: set interval 10 -> expect inline error & modal still open
    await page.$eval('#gkCfgInterval', el => { el.value = '10'; el.dispatchEvent(new Event('input', { bubbles: true })); });
    await page.click('#gkCfgSaveBtn');
    await new Promise(r => setTimeout(r, 100));
    const errVisible = await page.$eval('#gkCfgError', el => ({ display: getComputedStyle(el).display, text: el.textContent }));
    assert.strictEqual(errVisible.display, 'block');
    assert(errVisible.text.includes('30 and 1440'));

    // Valid Save with XSS probe string
    const xssSample = 'Push! <img src=x onerror=alert(1)> {bosses}';
    await page.$eval('#gkCfgInterval', el => { el.value = '180'; el.dispatchEvent(new Event('input', { bubbles: true })); });
    await page.type('#gkCfgMessage', xssSample);
    await page.click('#gkCfgSaveBtn');
    await new Promise(r => setTimeout(r, 150));
    const mercCmds = await page.evaluate(() => window._capturedGkCmds);
    assert.deepStrictEqual(mercCmds.map(c => c.action), ['TOGGLE_MERCENARY_AUTO_POST', 'POST_MERCENARY_NOW', 'SET_MERCENARY_CONFIG']);
    assert.deepStrictEqual(mercCmds[0].payload, { enabled: false });
    assert.deepStrictEqual(mercCmds[2].payload, { intervalMinutes: 180, customMessage: xssSample });
    const modalClosedAfterSave = await page.evaluate(() => !document.getElementById('gkConfigDialog'));
    assert.strictEqual(modalClosedAfterSave, true, 'Modal should close after successful Save');

    // Test Escape close + XSS safe prefill
    await page.evaluate(s => { window._gkLiveEventsState.mercenary.customMessage = s; }, xssSample);
    await page.click('#gkMercConfigBtn');
    await page.waitForSelector('dialog#gkConfigDialog[open]');
    const xssCheck = await page.evaluate(() => ({
      imgInjected: Boolean(document.querySelector('#gkConfigDialog img')),
      val: document.getElementById('gkCfgMessage').value
    }));
    assert.strictEqual(xssCheck.imgInjected, false, 'XSS payload must not execute inside modal');
    assert.strictEqual(xssCheck.val, xssSample);
    await page.keyboard.press('Escape');
    await new Promise(r => setTimeout(r, 150));
    assert.strictEqual(await page.evaluate(() => !document.getElementById('gkConfigDialog')), true, 'Escape must close modal');

    // Test backdrop click close
    await page.click('#gkMercConfigBtn');
    await page.waitForSelector('dialog#gkConfigDialog[open]');
    await page.evaluate(() => {
      const d = document.getElementById('gkConfigDialog');
      d.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });
    await new Promise(r => setTimeout(r, 150));
    assert.strictEqual(await page.evaluate(() => !document.getElementById('gkConfigDialog')), true, 'Backdrop click must close modal');

    console.log('  ✅ Test 3 PASSED: Mercenary Admin card, live tick, modal presets/validation/XSS/Escape/backdrop');

    // Test 4: Bear Trap Admin mount, ticking timer, Spears label, modal & responsive screenshots
    await page.evaluate(async () => {
      document.getElementById('toast-container')?.remove();
      window._capturedGkCmds = [];
      document.documentElement.setAttribute('data-theme', 'midnight');
      await window.views.bearTrapAdmin();
    });
    await new Promise(r => setTimeout(r, 300));

    const btCheck1 = await page.evaluate(() => {
      const body = document.querySelector('.bt-admin-page .wos-admin-body');
      const card = document.getElementById('gkAutoPostCard_beartrap');
      const searchBar = body?.querySelector('.wos-control-bar');
      const firstIsCard = body && body.firstElementChild === card;
      const aboveSearch = Boolean(card && searchBar && (card.compareDocumentPosition(searchBar) & Node.DOCUMENT_POSITION_FOLLOWING));
      const statusText = card?.querySelector('[data-gk-role="status"]')?.textContent || '';
      const preBt1 = card?.querySelector('[data-gk-role="prebt-cd"]')?.textContent || '';
      const coro1 = card?.querySelector('[data-gk-role="coro-cd"]')?.textContent || '';
      const guard = card?.querySelector('[data-gk-role="spam-guard"]')?.textContent || '';
      const hasSpears = (document.body.innerText || '').includes('Spears');
      const btns = Array.from(card?.querySelectorAll('.gk-ap-btn') || []).map(b => ({
        id: b.id, h: Math.round(b.getBoundingClientRect().height)
      }));
      return { firstIsCard, aboveSearch, statusText, preBt1, coro1, guard, hasSpears, btns };
    });
    assert.strictEqual(btCheck1.firstIsCard, true, 'Bear Trap GK card must be first child of .wos-admin-body');
    assert.strictEqual(btCheck1.aboveSearch, true, 'Bear Trap GK card must sit above search bar');
    assert.strictEqual(btCheck1.statusText, '🤖 Pre-BT Auto-Post: ON');
    assert(btCheck1.preBt1.includes('Pre-BT Rules (15:55 UTC):'));
    assert(btCheck1.coro1.includes('Coronation (16:30 UTC):'));
    assert.strictEqual(btCheck1.guard, '🛡️ Spam Guard: ACTIVE');
    assert.strictEqual(btCheck1.hasSpears, true, 'Bear Trap donations must remain labeled Spears');
    btCheck1.btns.forEach(b => assert(b.h >= 36, `BT button ${b.id} height ${b.h}px < 36px`));

    await new Promise(r => setTimeout(r, 1400));
    const preBt2 = await page.$eval('#gkAutoPostCard_beartrap [data-gk-role="prebt-cd"]', el => el.textContent);
    assert.notStrictEqual(preBt2, btCheck1.preBt1, `Bear Trap countdown did not tick (${btCheck1.preBt1} -> ${preBt2})`);

    await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'beartrap_midnight_1280.png') });

    for (const theme of ['midnight', 'light']) {
      await page.evaluate(t => document.documentElement.setAttribute('data-theme', t), theme);
      for (const vp of [{ w: 375, h: 812 }, { w: 768, h: 1024 }, { w: 1280, h: 820 }]) {
        await page.setViewport({ width: vp.w, height: vp.h });
        await new Promise(r => setTimeout(r, 120));
        const ov = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        assert(ov <= 1, `Bear Trap overflow at ${vp.w}px (${theme}): +${ov}px`);
        if (theme === 'light' && vp.w === 375) {
          await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'beartrap_light_375.png') });
        }
      }
    }

    // Bear Trap Pause, Post Rules Now, and Config Modal
    await page.setViewport({ width: 375, height: 812 });
    await page.evaluate(() => {
      document.getElementById('toast-container')?.remove();
      document.documentElement.setAttribute('data-theme', 'light');
    });
    await page.click('#gkBtPauseBtn');
    await page.evaluate(() => document.getElementById('toast-container')?.remove());
    await page.click('#gkBtPostNowBtn');
    await page.evaluate(() => document.getElementById('toast-container')?.remove());
    await page.click('#gkBtConfigBtn');
    await page.waitForSelector('dialog#gkConfigDialog[open]');
    const prefilledBt = await page.evaluate(() => ({
      time: document.getElementById('gkCfgPostTime').value,
      msg: document.getElementById('gkCfgMessage').value
    }));
    assert.strictEqual(prefilledBt.time, '15:55');
    assert(prefilledBt.msg.includes('Donate Spears') || prefilledBt.msg.includes('donate Spears'));
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'beartrap_modal_light_375.png') });

    await page.$eval('#gkCfgPostTime', el => { el.value = '15:50'; el.dispatchEvent(new Event('input', { bubbles: true })); });
    await page.$eval('#gkCfgMessage', el => { el.value = 'Updated Pre-BT Spears rules!'; el.dispatchEvent(new Event('input', { bubbles: true })); });
    await page.click('#gkCfgSaveBtn');
    await new Promise(r => setTimeout(r, 150));

    const btCmds = await page.evaluate(() => window._capturedGkCmds);
    assert.deepStrictEqual(btCmds.map(c => c.action), ['TOGGLE_PRE_BT_AUTO_POST', 'POST_PRE_BT_NOW', 'SET_PRE_BT_CONFIG']);
    assert.deepStrictEqual(btCmds[0].payload, { enabled: false });
    assert.deepStrictEqual(btCmds[2].payload, { postTimeUtc: '15:50', rulesMessage: 'Updated Pre-BT Spears rules!' });

    // Test cleanup leaves zero leaked ticker
    const cleaned = await page.evaluate(() => {
      window.cleanupGateKeeperLiveEvents();
      return { unsub: window._gkLiveEventsUnsub, ticker: window._gkLiveEventsTicker };
    });
    assert.strictEqual(cleaned.unsub, null);
    assert.strictEqual(cleaned.ticker, null);

    console.log('  ✅ Test 4 PASSED: Bear Trap Admin card, live tick, Spears label, modal & cleanup');

    assert.strictEqual(consoleErrors.length, 0, `Console errors: ${consoleErrors.join(' | ')}`);
    assert.strictEqual(pageErrors.length, 0, `Page errors: ${pageErrors.join(' | ')}`);
    assert.strictEqual(httpErrors.length, 0, `HTTP errors: ${httpErrors.join(' | ')}`);
    console.log(`  ✅ ZERO console/page/HTTP errors! Screenshots saved to ${SCREENSHOT_DIR}`);
  } finally {
    await browser.close();
    server.close();
  }
}

(async () => {
  runStaticVerification();
  await runHeadlessQA();
  console.log('\n🎉 v3.4.91 GateKeeper Auto-Post QA PASSED 100%!');
})().catch(err => {
  console.error('\n❌ v3.4.91 QA FAILED:', err);
  process.exit(1);
});
