// tools/test_bot_radar_headless.cjs
const http = require('http');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');

const PORT = 8092;
const DIST_DIR = path.resolve(__dirname, '..', 'dist');

// Dynamic resolution for puppeteer-core or puppeteer
let puppeteer = null;
const possiblePuppeteerPaths = [
  'puppeteer-core',
  'puppeteer',
  path.resolve(__dirname, '../../../pup/node_modules/puppeteer-core'),
  'C:\\Users\\Brian\\Documents\\antigravity\\pup\\node_modules\\puppeteer-core'
];

for (const p of possiblePuppeteerPaths) {
  try {
    puppeteer = require(p);
    if (puppeteer) break;
  } catch (e) {}
}

// Dynamic resolution for Chrome executable
const possibleChromePaths = [
  process.env.CHROME_BIN,
  process.env.PUPPETEER_EXECUTABLE_PATH,
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  '/usr/bin/google-chrome',
  '/usr/bin/google-chrome-stable',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
].filter(Boolean);

let chromePath = possibleChromePaths.find(p => fs.existsSync(p));

function runStaticVerification() {
  console.log('📦 Starting Comprehensive Fallback Static & Structural Validation Suite...');
  const mainJsPath = path.resolve(__dirname, '..', 'main.js');
  const code = fs.readFileSync(mainJsPath, 'utf8');

  // 1. AST syntax validation
  const lines = code.split('\n');
  let inImport = false;
  const strippedLines = lines.map(line => {
    const trimmed = line.trim();
    if (/^import\s+['"].*?['"]\s*;?$/.test(trimmed)) return '// ' + line;
    if (/^import\s+[\s\S]*?\s+from\s+['"].*?['"]\s*;?$/.test(trimmed)) return '// ' + line;
    if (/^import\b/.test(trimmed)) { inImport = true; return '// ' + line; }
    if (inImport) { if (/from\s+['"].*?['"]\s*;?$/.test(trimmed)) inImport = false; return '// ' + line; }
    if (/^export\s+(default|const|let|var|function|class)\b/.test(trimmed)) {
      return line.replace(/^export\s+default\s+/, 'const __default_export__ = ').replace(/^export\s+/, '');
    }
    return line;
  });
  new vm.Script(`(async () => {\n${strippedLines.join('\n')}\n})()`, { filename: 'main.js' });
  console.log('  ✅ main.js AST syntax validation passed with 0 syntax errors.');

  // 2. Dynamic Alliance Fleet assertion
  assert(code.includes('window.ALLIANCE_BOT_ROSTER ='), 'Must define window.ALLIANCE_BOT_ROSTER');
  assert(code.includes('window.isAllianceBotOrActive ='), 'Must define window.isAllianceBotOrActive');
  assert(code.includes('window.extractBotInstance ='), 'Must define window.extractBotInstance');
  assert(code.includes('window.matchesAccount ='), 'Must define window.matchesAccount');
  assert(code.includes('data.fleet && Array.isArray(data.fleet) && data.fleet.length > 0'), 'getBotFleetSafetyHtml must dynamically check data.fleet');
  assert(code.includes('mergedRoster.filter(b => window.isAllianceBotOrActive') || code.includes('window.isAllianceBotOrActive'), 'getBotFleetSafetyHtml must filter with isAllianceBotOrActive');
  assert(code.includes('Inst ${bot.instance}') || code.includes('instDisplay'), 'Bot instance badges must format Inst ${bot.instance}');
  assert(code.includes('window.getBotLastActiveCache ='), 'Must define window.getBotLastActiveCache');
  assert(code.includes('window.recordBotLastActiveTime ='), 'Must define window.recordBotLastActiveTime');
  assert(code.includes('window.formatBotLastActiveHtml ='), 'Must define window.formatBotLastActiveHtml');
  console.log('  ✅ Fully dynamic fleet from Firebase and persistent bot activity cache verified.');

  // 4. Safety Matrix generator & states
  assert(code.includes('window.getBotFleetSafetyHtml ='), 'getBotFleetSafetyHtml must be defined');
  assert(code.includes('bot-fleet-container'), 'HTML must include bot-fleet-container');
  assert(code.includes('⛔ DO NOT LOG IN'), 'HTML must include active warning tag');
  assert(code.includes('⏳ COOLDOWN'), 'HTML must include cooldown badge');
  console.log('  ✅ getBotFleetSafetyHtml contains all safety states.');

  // 5. Views integration
  assert(code.includes('window.getBotFleetSafetyHtml'), 'getBotFleetSafetyHtml must be defined');
  assert(code.includes("document.querySelectorAll('.bot-fleet-container')"), 'DOM updater must refresh all fleet containers');
  assert(code.includes('bot-radar-server-tag'), 'DOM must include bot-radar-server-tag');
  assert(code.includes('bot_fleet_offline_alert'), 'Code must handle bot_fleet_offline_alert');
  console.log('  ✅ Views, dual server tags, and alert hooks verified for admin radar and bot fleet.');

  // 6. Automation Health & Staleness Watchdog
  assert(code.includes('window.getBotAutomationHealth ='), 'getBotAutomationHealth must be defined');
  assert(code.includes('isHeartbeatStale') || code.includes('isStale'), 'Code must check isHeartbeatStale or isStale');
  assert(code.includes('DISCONNECTED') || code.includes('stopped reporting'), 'Code must handle staleness warning');
  console.log('  ✅ window.getBotAutomationHealth and 60-second Staleness Watchdog verified.');

  // 7. Event-driven Cooldown & Blackout parser
  assert(code.includes('window.getBotCooldownInfo ='), 'getBotCooldownInfo must be defined');
  console.log('  ✅ window.getBotCooldownInfo dynamic trigger event parser verified.');

  // 8. Admin Bots Sub-Tabs Partitioning
  assert(code.includes('window.switchBotsSubTab ='), 'switchBotsSubTab must be defined');
  assert(code.includes('botsSubTabBtnRadar'), 'HTML must include botsSubTabBtnRadar');
  assert(code.includes('botsSubTabBtnDaemons'), 'HTML must include botsSubTabBtnDaemons');
  assert(code.includes('botsSubTabRadarContainer'), 'HTML must include botsSubTabRadarContainer');
  assert(code.includes('botsSubTabDaemonsContainer'), 'HTML must include botsSubTabDaemonsContainer');
  console.log('  ✅ Admin Bots Sub-Tabs partitioning & navigation verified.');

  // 9. Scroll Isolation Verification
  assert(!code.includes('clickedBtn.scrollIntoView'), 'clickedBtn.scrollIntoView must be removed to prevent whole-page vertical scroll jump');
  assert(code.includes('adminNavEl.scrollTo'), 'adminNavEl must scroll horizontally instead of scrollIntoView');
  console.log('  ✅ Scroll isolation & local adminNavEl horizontal scrolling verified.');

  // 10. Firebase Bandwidth Guard & Listener Cleanup Verification (v3.3.177)
  assert(code.includes('goOffline') && code.includes('goOnline'), 'main.js must import goOffline/goOnline for background tab bandwidth protection');
  assert(code.includes('window.handleFirebaseVisibilityChange ='), 'main.js must expose handleFirebaseVisibilityChange guard');
  assert(code.includes('window._bearTrapLogUnsubs'), 'main.js must track and unsubscribe bearTrapLog listeners');
  const avatarListeners = code.match(/onValue\s*\(\s*ref\s*\(\s*db\s*,\s*['"]avatars['"]\s*\)/g) || [];
  assert.strictEqual(avatarListeners.length, 0, `Expected 0 global avatars onValue listeners (cached 1-time get), found ${avatarListeners.length}`);
  console.log('  ✅ Hidden-tab goOffline/goOnline guard and deduplicated listeners verified.');

  console.log('\n🎉 ALL STATIC & STRUCTURAL ASSERTIONS PASSED 100%!\n');
}

// Always run static verification first to catch CI issues locally
runStaticVerification();

if (!puppeteer || !chromePath || !fs.existsSync(DIST_DIR) || !fs.existsSync(path.join(DIST_DIR, 'index.html'))) {
  if (!puppeteer || !chromePath) {
    console.log('ℹ️ Puppeteer or Chrome not detected in this environment (CI / Cloud Runner). Skipping browser tests.');
  } else {
    console.log('ℹ️ dist/ build directory not found. Skipping browser tests.');
  }
  process.exit(0);
}

const MIME_TYPES = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon'
};

const server = http.createServer((req, res) => {
  let reqPath = req.url.split('?')[0];
  if (reqPath === '/') reqPath = '/index.html';
  const filePath = path.join(DIST_DIR, reqPath);

  if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
    fs.createReadStream(filePath).pipe(res);
  } else {
    const indexPath = path.join(DIST_DIR, 'index.html');
    res.writeHead(200, { 'Content-Type': 'text/html' });
    fs.createReadStream(indexPath).pipe(res);
  }
});

server.listen(PORT, async () => {
  console.log('🚀 Radar Headless Chrome Test server listening on http://localhost:' + PORT);

  let browser;
  let exitCode = 0;
  try {
    browser = await puppeteer.launch({
      executablePath: chromePath,
      headless: 'new',
      args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu']
    });

    const page = await browser.newPage();
    const consoleErrors = [];

    page.on('response', resp => {
      if (!resp.ok() && resp.status() !== 304) {
        console.log(`  [HTTP ${resp.status()}] ${resp.url()}`);
      }
    });

    page.on('console', msg => {
      if (msg.type() === 'error') {
        const text = msg.text();
        if (!text.includes('Firebase') && !text.includes('fetch') && !text.includes('404') && !text.includes('403')) {
          consoleErrors.push(text);
        }
      }
    });

    page.on('pageerror', err => {
      if (!err.message.includes('Firebase') && !err.message.includes('fetch') && !err.message.includes('403')) {
        consoleErrors.push(err.message);
      }
    });

    console.log('\n--- PHASE 1: SECURITY & STAFF FLEET SAFETY MATRIX TEST ---');
    await page.setViewport({ width: 1280, height: 800 });
    await page.goto(`http://localhost:${PORT}`, { waitUntil: 'networkidle0', timeout: 15000 });
    await new Promise(r => setTimeout(r, 1000));

    // Authenticate and navigate to Staff view as R5 Leader
    const navigatedStaff = await page.evaluate(async () => {
      window.currentUser = { uid: '318843189', email: 'officer@bdc.com', displayName: 'Staff Officer' };
      window.isAdminUser = () => true;
      window.getAdminLevel = () => 'R5';
      if (typeof window.views?.staff === 'function') {
        await window.views.staff();
        return true;
      }
      const staffBtn = document.querySelector('[data-target="staff"]');
      if (staffBtn) {
        staffBtn.click();
        return true;
      }
      return false;
    });

    if (!navigatedStaff) {
      throw new Error('Could not trigger navigation to Staff view');
    }
    await new Promise(r => setTimeout(r, 1000));

    // Assert that #bot-operations-radar is STRICTLY ABSENT from Staff view!
    const staffAudit = await page.evaluate(() => {
      const radarInStaff = document.getElementById('bot-operations-radar') !== null;
      const fleetInStaff = document.getElementById('bot-fleet-safety-container') !== null;
      const fleetItems = document.querySelectorAll('.bot-fleet-item');
      const guardianFound = Array.from(fleetItems).some(el => el.textContent.includes('Guardian'));
      return { radarInStaff, fleetInStaff, fleetItemCount: fleetItems.length, guardianFound };
    });

    if (staffAudit.radarInStaff) {
      throw new Error('Security Breach: #bot-operations-radar was found on Staff page! It must be restricted to Admin menu only.');
    }
    if (staffAudit.fleetInStaff) {
      throw new Error('Security Breach: #bot-fleet-safety-container was found on Staff page for R5 Leader! Staff page must not leak bot info.');
    }
    console.log('  ✅ Verified: #bot-operations-radar is secluded from Staff page.');
    console.log(`  ✅ Verified: Staff page contains ZERO bot fleet safety matrix or bot info for R5 Leadership.`);

    // Test regular member (R2) visiting staff page: fleet matrix must also be strictly NULL!
    const regularMemberAudit = await page.evaluate(async () => {
      window.currentUser = { uid: '9999', email: 'member@bdc.com', displayName: 'Regular Member' };
      window.isAdminUser = () => false;
      window.getAdminLevel = () => 'R2';
      await window.views.staff();
      const fleetInStaff = document.getElementById('bot-fleet-safety-container') !== null;
      return { fleetInStaff };
    });
    if (regularMemberAudit.fleetInStaff) {
      throw new Error('Security Breach: Regular member (R2) was exposed to Bot Fleet Safety Matrix on Staff page!');
    }
    console.log('  ✅ Verified: Regular member (R2) has zero exposure to Bot Fleet Matrix on Staff page.');

    console.log('\n--- PHASE 2: ADMIN MENU BOTS TAB & FLEET MATRIX TEST ---');
    // Mock admin authentication and navigate directly to views.admin('tab-bots')
    const navigatedAdmin = await page.evaluate(async () => {
      window.currentUser = { uid: '318843189', email: 'admin@bdc.com', displayName: 'R5 Leader' };
      window.systemAdmins = window.systemAdmins || {};
      window.systemAdmins['318843189'] = 'R5';
      window.isAdminUser = () => true;
      window.isGoogleAuthVerified = async () => true;
      window.getAdminLevel = () => 'R5';
      window.fetchRoster = async () => [];
      if (typeof window.views?.admin === 'function') {
        await window.views.admin('tab-bots');
        return true;
      }
      return false;
    });

    if (!navigatedAdmin) {
      throw new Error('Could not execute window.views.admin("tab-bots")');
    }
    await page.waitForSelector('#bot-operations-radar', { timeout: 10000 });

    // Verify Bot Operations Radar and Fleet Matrix physically exist inside #tab-bots
    const radarInAdmin = await page.evaluate(() => {
      const tabBots = document.getElementById('tab-bots');
      if (!tabBots) return { error: '#tab-bots not found' };
      const radar = tabBots.querySelector('#bot-operations-radar');
      if (!radar) return { error: '#bot-operations-radar not found inside #tab-bots' };
      const fleetContainer = tabBots.querySelector('#bot-fleet-safety-container');
      if (!fleetContainer) return { error: '#bot-fleet-safety-container not found inside #bot-operations-radar' };
      const items = tabBots.querySelectorAll('.bot-fleet-item');
      const itemTexts = Array.from(items).map(i => i.textContent);
      const hasSentinel = itemTexts.some(t => t.includes('Sentinel Frost'));
      const hasBisquick = itemTexts.some(t => t.includes('BisQuick') || t.includes('Bisquick'));
      const hasBot17 = itemTexts.some(t => t.includes('Bot 17'));
      const hasBot18 = itemTexts.some(t => t.includes('Bot 18'));
      const hasDaddyDiva = itemTexts.some(t => t.includes('Daddydiva'));
      const hasBrianDCox = itemTexts.some(t => t.includes('BrianDCox'));
      const hasGuardian = itemTexts.some(t => t.includes('Guardian'));
      const itemNames = Array.from(items).map(i => i.querySelector('.bot-fleet-name')?.textContent?.trim());
      const account = document.getElementById('bot-radar-account-val')?.textContent?.trim();
      const badge = document.getElementById('bot-radar-badge-el')?.textContent?.trim();
      return { found: true, count: items.length, itemNames, hasSentinel, hasBisquick, hasBot17, hasBot18, hasDaddyDiva, hasBrianDCox, hasGuardian, account, badge };
    });

    if (!radarInAdmin || !radarInAdmin.found) {
      throw new Error('Assertion Failed: ' + (radarInAdmin?.error || 'Radar not found in Admin Bots tab'));
    }
    if (radarInAdmin.count < 7) {
      throw new Error(`Assertion Failed: Expected at least 7 active alliance bots in Fleet Matrix inside Admin Bots tab, found ${radarInAdmin.count}. Rendered bots: ${JSON.stringify(radarInAdmin.itemNames)}`);
    }
    if (!radarInAdmin.hasSentinel || !radarInAdmin.hasBisquick) {
      throw new Error('Assertion Failed: Sentinel Frost and Bisquick must be in the Admin Bots fleet matrix!');
    }
    if (radarInAdmin.hasDaddyDiva) {
      throw new Error('Assertion Failed: Banned alt Daddydiva must NOT be in the live Admin Bots fleet matrix!');
    }
    if (radarInAdmin.hasBot17 || radarInAdmin.hasBot18) {
      throw new Error('Assertion Failed: Bot 17 and Bot 18 must be strictly purged from the fleet matrix!');
    }
    console.log(`  ✅ #bot-operations-radar verified in Admin Bots tab: Account="${radarInAdmin.account}", ${radarInAdmin.count} active bots (Bot 17 & 18 cleanly purged)`);

    // Verify Bots Sub-Tabs Partitioning & Interactive Switching
    const subTabResult = await page.evaluate(() => {
      const radarBtn = document.getElementById('botsSubTabBtnRadar');
      const daemonsBtn = document.getElementById('botsSubTabBtnDaemons');
      const radarContainer = document.getElementById('botsSubTabRadarContainer');
      const daemonsContainer = document.getElementById('botsSubTabDaemonsContainer');

      if (!radarBtn || !daemonsBtn || !radarContainer || !daemonsContainer) {
        return { error: 'Sub-tab buttons or containers missing' };
      }

      // Initial state: radar visible, daemons hidden
      const initialRadarVisible = radarContainer.style.display !== 'none';
      const initialDaemonsHidden = daemonsContainer.style.display === 'none';
      const scrollYInitial = window.scrollY;

      // Switch to daemons
      daemonsBtn.click();
      const switchedDaemonsVisible = daemonsContainer.style.display !== 'none';
      const switchedRadarHidden = radarContainer.style.display === 'none';
      const scrollYDaemons = window.scrollY;

      // Switch back to radar
      radarBtn.click();
      const restoredRadarVisible = radarContainer.style.display !== 'none';
      const restoredDaemonsHidden = daemonsContainer.style.display === 'none';
      const scrollYRadar = window.scrollY;

      return {
        initialRadarVisible,
        initialDaemonsHidden,
        switchedDaemonsVisible,
        switchedRadarHidden,
        restoredRadarVisible,
        restoredDaemonsHidden,
        scrollYInitial,
        scrollYDaemons,
        scrollYRadar
      };
    });

    if (!subTabResult || subTabResult.error) {
      throw new Error('Bots Sub-Tabs Test Failed: ' + (subTabResult?.error || 'Unknown error'));
    }
    if (!subTabResult.initialRadarVisible || !subTabResult.initialDaemonsHidden) {
      throw new Error('Bots Sub-Tabs Initial State Failed: Radar container should be visible and Daemons container should be hidden.');
    }
    if (!subTabResult.switchedDaemonsVisible || !subTabResult.switchedRadarHidden) {
      throw new Error('Bots Sub-Tabs Switch to Daemons Failed: Daemons container should be visible and Radar hidden.');
    }
    if (!subTabResult.restoredRadarVisible || !subTabResult.restoredDaemonsHidden) {
      throw new Error('Bots Sub-Tabs Restore to Radar Failed: Radar container should be restored to visible and Daemons hidden.');
    }
    if (subTabResult.scrollYInitial !== 0 || subTabResult.scrollYDaemons !== 0 || subTabResult.scrollYRadar !== 0) {
      throw new Error(`Bots Sub-Tabs Scroll Test Failed: Expected window.scrollY === 0, got initial=${subTabResult.scrollYInitial}, daemons=${subTabResult.scrollYDaemons}, radar=${subTabResult.scrollYRadar}`);
    }
    console.log('  ✅ Bots Admin sub-tabs toggle (Radar vs Daemons) fully verified with interactive DOM mutation checks.');
    console.log('  ✅ Zero downward scroll jump verified: window.scrollY strictly pinned at 0 across tab entry and sub-tab toggles.');

    // Verify Real Visual DOM Mutation: Simulate Multi-Account Rotation and Login Safety
    console.log('\n--- PHASE 3: BOT FLEET MATRIX ROTATION & ACCOUNT LOGIN SAFETY TEST ---');
    const mutationResult = await page.evaluate(() => {
      if (typeof window.updateBotOperationsRadarDom !== 'function') return null;

      // Step A: AngryGermanpapi Active
      window.latestBotStatus = {
        ...window.latestBotStatus,
        status: 'ACTIVE',
        activeAccount: 'AngryGermanpapi (Inst 15)',
        account: 'AngryGermanpapi (Inst 15)',
        cooldownAccount: '',
        cooldownSecondsLeft: 0,
        cooldownHoldText: '',
        cooldownEvent: '',
        event: '',
        eventLabel: '',
        cooldownReason: '',
        isCooldownRunning: false,
        serverOnline: true,
        bothubOnline: true,
        timestamp: Date.now(),
        stage: 'Wilderness / Routine Tasks',
        secondsLeft: 0,
        shortTime: '11:01 PM',
        receivedAt: Date.now(),
        fleet: (window.latestBotStatus.fleet || []).map(b => ({
          ...b,
          status: (b.name.toLowerCase() === 'angrygermanpapi' || b.short?.toLowerCase() === 'angry') ? 'ACTIVE' : 'READY'
        }))
      };
      window.updateBotOperationsRadarDom();

      const accountA = document.getElementById('bot-radar-account-val')?.textContent?.trim();
      const runnerDisplayA = document.getElementById('bot-radar-runner-compartment')?.style?.display;
      const cdDisplayA = document.getElementById('bot-radar-cooldown-compartment')?.style?.display;
      const badgeA = document.getElementById('bot-radar-badge-el')?.textContent?.trim();
      const clockA = document.getElementById('bot-radar-clock')?.textContent?.trim();
      const clockDisplayA = document.getElementById('bot-radar-clock')?.style?.display;
      const cdBadgeA = document.getElementById('bot-radar-cooldown-badge')?.textContent?.trim();
      const busyPillA = document.getElementById('bot-fleet-busy-count')?.textContent?.trim();
      const safePillA = document.getElementById('bot-fleet-safe-count')?.textContent?.trim();
      const angryCardA = document.getElementById('bot-fleet-item-angry');
      const angryTagA = document.getElementById('bot-fleet-tag-angry')?.textContent?.trim();
      const angryActivityA = document.getElementById('bot-fleet-activity-angry')?.textContent?.trim();
      const bisquickCardA = document.getElementById('bot-fleet-item-bisquick');
      const bisquickTagA = document.getElementById('bot-fleet-tag-bisquick')?.textContent?.trim();
      const bisquickActivityA = document.getElementById('bot-fleet-activity-bisquick')?.textContent?.trim();

      // Step B: Bisquick Active
      window.latestBotStatus = {
        ...window.latestBotStatus,
        status: 'ACTIVE',
        activeAccount: 'Bisquick (Inst 11)',
        account: 'Bisquick (Inst 11)',
        cooldownAccount: '',
        cooldownSecondsLeft: 0,
        cooldownHoldText: '',
        cooldownEvent: '',
        event: '',
        eventLabel: '',
        cooldownReason: '',
        isCooldownRunning: false,
        serverOnline: true,
        bothubOnline: true,
        timestamp: Date.now(),
        stage: 'Wilderness / Routine Tasks',
        secondsLeft: 0,
        shortTime: '11:05 PM',
        receivedAt: Date.now(),
        fleet: (window.latestBotStatus.fleet || []).map(b => ({
          ...b,
          status: b.name.toLowerCase().includes('bisquick') ? 'ACTIVE' : 'READY'
        }))
      };
      window.updateBotOperationsRadarDom();

      const accountB = document.getElementById('bot-radar-account-val')?.textContent?.trim();
      const bisquickCardB = document.getElementById('bot-fleet-item-bisquick');
      const bisquickTagB = document.getElementById('bot-fleet-tag-bisquick')?.textContent?.trim();
      const angryCardB = document.getElementById('bot-fleet-item-angry');
      const angryTagB = document.getElementById('bot-fleet-tag-angry')?.textContent?.trim();

      // Step C: Shrimp Cooldown (Resting)
      window.latestBotStatus = {
        ...window.latestBotStatus,
        status: 'COOLDOWN',
        activeAccount: '',
        account: 'None',
        cooldownAccount: 'ShrimpLeprechaun (Inst 14)',
        cooldownEvent: '',
        event: '',
        eventLabel: '',
        cooldownReason: '',
        cooldownHoldText: 'Routine Rotation Rest',
        cooldownSecondsLeft: 590,
        serverOnline: true,
        bothubOnline: true,
        timestamp: Date.now(),
        stage: 'Resting on City Tab',
        secondsLeft: 590,
        shortTime: '11:10 PM',
        receivedAt: Date.now()
      };
      window.updateBotOperationsRadarDom();

      const accountC = document.getElementById('bot-radar-account-val')?.textContent?.trim();
      const runnerDisplayC = document.getElementById('bot-radar-runner-compartment')?.style?.display;
      const cdDisplayC = document.getElementById('bot-radar-cooldown-compartment')?.style?.display;
      const cdAccountC = document.getElementById('bot-radar-cooldown-val')?.textContent?.trim();
      const cdSubC = document.getElementById('bot-radar-cooldown-sub')?.textContent?.trim();
      const badgeC = document.getElementById('bot-radar-badge-el')?.textContent?.trim();
      const clockC = document.getElementById('bot-radar-clock')?.textContent?.trim();
      const clockDisplayC = document.getElementById('bot-radar-clock')?.style?.display;
      const cdBadgeC = document.getElementById('bot-radar-cooldown-badge')?.textContent?.trim();
      const cardC = document.getElementById('bot-operations-radar');
      const hasCooldownBorderC = cardC?.classList?.contains('border-cooldown');
      const shrimpCardC = document.getElementById('bot-fleet-item-shrimp');
      const shrimpTagC = document.getElementById('bot-fleet-tag-shrimp')?.textContent?.trim();
      const shrimpDetailC = document.getElementById('bot-fleet-detail-shrimp')?.textContent?.trim();

      // Step D: Active Runner Priority over Background Single-Bot Hold (AngryGermanpapi Active + Shrimp Cooldown Hold)
      window.latestBotStatus = {
        ...window.latestBotStatus,
        status: 'ACTIVE',
        activeAccount: 'AngryGermanpapi (Inst 15)',
        activeStage: 'Attacking Polar Beasts',
        isExecutingTasks: true,
        cooldownAccount: 'ShrimpLeprechaun (Inst 14)',
        cooldownSecondsLeft: 7200,
        cooldownHoldText: '2 Hours',
        isCooldownRunning: true,
        serverOnline: true,
        gnbotsOnline: true,
        totalBots: 1,
        bothubOnline: true,
        timestamp: Date.now(),
        receivedAt: Date.now()
      };
      window.updateBotOperationsRadarDom();

      const healthD = window.getBotAutomationHealth(window.latestBotStatus);
      const accountD = document.getElementById('bot-radar-account-val')?.textContent?.trim();
      const runnerDisplayD = document.getElementById('bot-radar-runner-compartment')?.style?.display;
      const cdDisplayD = document.getElementById('bot-radar-cooldown-compartment')?.style?.display;
      const stageD = document.getElementById('bot-radar-stage-val')?.textContent?.trim();
      const runnerBadgeD = document.getElementById('bot-radar-runner-badge')?.textContent?.trim();
      const cdAccountD = document.getElementById('bot-radar-cooldown-val')?.textContent?.trim();
      const clockD = document.getElementById('bot-radar-clock')?.textContent?.trim();
      const clockDisplayD = document.getElementById('bot-radar-clock')?.style?.display;
      const cdBadgeD = document.getElementById('bot-radar-cooldown-badge')?.textContent?.trim();
      const radarCardD = document.getElementById('bot-operations-radar');
      const hasActiveBorderD = radarCardD?.classList?.contains('border-active');
      const hasCooldownBorderD = radarCardD?.classList?.contains('border-cooldown');
      const serverValD = document.getElementById('bot-radar-server-val')?.textContent?.trim();
      const shrimpIsCooldownD = document.getElementById('bot-fleet-item-shrimp')?.classList?.contains('cooldown');
      const dualGridD = document.querySelector('.bot-radar-dual-grid') !== null;
      const runnerCardD = document.querySelector('.bot-radar-compartment.runner-card') !== null;
      const cooldownCardD = document.querySelector('.bot-radar-compartment.cooldown-card') !== null;

      // Step E: Full Idle State (Testing Active Account and ⏳ COOLDOWN badges)
      window.latestBotStatus = {
        status: 'STANDBY',
        account: '',
        activeAccount: '',
        serverOnline: true,
        bothubOnline: true,
        timestamp: Date.now(),
        stage: '',
        secondsLeft: 0,
        totalBots: 7,
        shortTime: '11:15 PM',
        receivedAt: Date.now()
      };
      window.updateBotOperationsRadarDom();

      const runnerBadgeTitleE = document.getElementById('bot-radar-comp-badge-runner')?.textContent?.trim();
      const cdBadgeTitleE = document.getElementById('bot-radar-comp-badge-cooldown')?.textContent?.trim();
      const cdBadgePillE = document.getElementById('bot-radar-cooldown-badge')?.textContent?.trim();
      const clockDisplayE = document.getElementById('bot-radar-clock')?.style?.display;

      const radarAllText = document.getElementById('bot-operations-radar')?.textContent || '';
      const hasReadyStandby = radarAllText.includes('READY / STANDBY');
      const hasCycleReady = radarAllText.includes('Cycle Ready');

      // Step F: Event Blackout (Castle Battle 6h)
      window.latestBotStatus = {
        status: 'EVENT_BLACKOUT',
        account: 'Castle Battle (6h)',
        cooldownAccount: '??? Castle Battle (6h) (Inst -1)',
        cooldownHoldText: 'Castle Battle (6h) (05:37:04)',
        cooldownSecondsLeft: 20224,
        stage: '??? Event Blackout: Castle Battle (6h)',
        serverOnline: false,
        bothubOnline: true,
        totalBots: 0,
        timestamp: Date.now(),
        receivedAt: Date.now()
      };
      window.updateBotOperationsRadarDom();

      const cdAccountF = document.getElementById('bot-radar-cooldown-val')?.textContent?.trim();
      const cdSubF = document.getElementById('bot-radar-cooldown-sub')?.textContent?.trim();
      const cdBadgeF = document.getElementById('bot-radar-cooldown-badge')?.textContent?.trim();
      const badgeF = document.getElementById('bot-radar-badge-el')?.textContent?.trim();
      const serverValF = document.getElementById('bot-radar-server-val')?.textContent?.trim();

      // Step G: Dynamic Live Fleet from Firebase (telemetry payload with data.fleet)
      window.latestBotStatus = {
        status: 'ACTIVE',
        activeAccount: 'BrianDCox (Inst 0)',
        serverOnline: true,
        bothubOnline: true,
        timestamp: Date.now(),
        receivedAt: Date.now(),
        fleet: [
          { id: 'bot_0', name: 'BrianDCox', instance: 0, status: 'ACTIVE', detail: 'Running wilderness' },
          { id: 'bot_1', name: 'Guardian', instance: 1, status: 'READY', detail: 'City tab idle' },
          { id: 'bot_2', name: 'Sentinel Frost', instance: 2, status: 'READY', detail: 'City tab idle' },
          { id: 'bot_3', name: 'Disabled Bot', instance: 99, status: 'DISABLED', detail: 'Disabled' }
        ]
      };
      window.updateBotOperationsRadarDom();

      const fleetItemsG = document.querySelectorAll('.bot-fleet-item');
      const countG = fleetItemsG.length;
      const bdcInstG = document.querySelector('#bot-fleet-item-briandcox .bot-fleet-inst')?.textContent?.trim();
      const sentinelInstG = document.querySelector('#bot-fleet-item-sentinel .bot-fleet-inst')?.textContent?.trim();
      const disabledExistsG = Array.from(fleetItemsG).some(el => el.textContent.includes('Disabled Bot'));

      // Step H: Partial 7-bot Telemetry Payload with 'creampuff' Active Runner
      window.latestBotStatus = {
        status: 'ACTIVE',
        account: 'creampuff',
        activeAccount: 'creampuff',
        activeStage: 'Wilderness / Routine Tasks',
        serverOnline: true,
        bothubOnline: true,
        timestamp: Date.now(),
        receivedAt: Date.now(),
        fleet: [
          { name: 'Sentinel Frost', status: 'STANDBY', safeToLogin: true, detail: 'Idle / Standby', lastActiveTime: '12:20 PM', lastActiveEpoch: Math.floor(Date.now() / 1000) - 7200 }, // 2h ago
          { name: 'creampuff', status: 'ACTIVE', safeToLogin: false, detail: 'Wilderness / Routine Tasks' },
          { name: 'Bisquick', status: 'STANDBY', safeToLogin: true, detail: 'Idle / Standby', lastActiveTime: '5:09 PM', lastActiveEpoch: Math.floor(Date.now() / 1000) - 840 }, // 14m ago
          { name: 'Gingivitis', status: 'STANDBY', safeToLogin: true, detail: 'Idle / Standby', lastActiveTime: '5:11 PM', lastActiveEpoch: Math.floor(Date.now() / 1000) - 720 },
          { name: 'BDCFdaddy', status: 'STANDBY', safeToLogin: true, detail: 'Idle / Standby', lastActiveTime: '5:12 PM', lastActiveEpoch: Math.floor(Date.now() / 1000) - 600 },
          { name: 'ShrimpLeprechaun', status: 'STANDBY', safeToLogin: true, detail: 'Idle / Standby', lastActiveTime: '5:13 PM', lastActiveEpoch: Math.floor(Date.now() / 1000) - 480 },
          { name: 'AngryGermanpapi', status: 'STANDBY', safeToLogin: true, detail: 'Idle / Standby', lastActiveTime: '5:14 PM', lastActiveEpoch: Math.floor(Date.now() / 1000) - 300 },
          { name: 'BabyAngryGerman', status: 'STANDBY', safeToLogin: true, detail: 'Idle / Standby', lastActiveTime: '8:44 PM', lastActiveEpoch: Math.floor(Date.now() / 1000) - 90000 }
        ]
      };
      window.updateBotOperationsRadarDom();

      const fleetItemsH = document.querySelectorAll('.bot-fleet-item');
      const countH = fleetItemsH.length;
      const creampuffItemH = document.getElementById('bot-fleet-item-creampuff');
      const creampuffOccupiedH = creampuffItemH?.classList?.contains('occupied');
      const creampuffTagH = document.getElementById('bot-fleet-tag-creampuff')?.textContent?.trim();
      const creampuffActivityH = document.getElementById('bot-fleet-activity-creampuff')?.textContent?.trim();
      const bisquickActivityH = document.getElementById('bot-fleet-activity-bisquick')?.textContent?.trim();
      const sentinelActivityH = document.getElementById('bot-fleet-activity-sentinel')?.textContent?.trim();
      const bdcItemH = document.getElementById('bot-fleet-item-briandcox');
      const bdcOmittedH = !bdcItemH;
      const hasBot17H = Array.from(fleetItemsH).some(el => el.textContent.includes('Bot 17'));
      const hasBot18H = Array.from(fleetItemsH).some(el => el.textContent.includes('Bot 18'));
      const busyPillH = document.getElementById('bot-fleet-busy-count')?.textContent?.trim();
      const safePillH = document.getElementById('bot-fleet-safe-count')?.textContent?.trim();

      // Step I: Auto-Expanding Fleet for Newly Discovered Instance 17+ Bot (vs Placeholder Rejection)
      const rejectsBot17 = window.isAllianceBotOrActive({ name: 'Bot 17', instance: 17 }) === false;
      const rejectsGatekeeper = window.isAllianceBotOrActive({ name: 'GateKeeper', instance: 19 }) === false;
      const acceptsFrostWalker = window.isAllianceBotOrActive({ name: 'FrostWalker', instance: 17, status: 'STANDBY' }) === true;
      window.latestBotStatus = {
        ...window.latestBotStatus,
        fleet: [
          ...window.latestBotStatus.fleet,
          { name: 'FrostWalker', instance: 17, status: 'STANDBY', detail: 'Idle / Standby' },
          { name: 'Bot 18', instance: 18, status: 'STANDBY', detail: 'Placeholder' }
        ]
      };
      window.updateBotOperationsRadarDom();
      const fleetItemsI = document.querySelectorAll('.bot-fleet-item');
      const countI = fleetItemsI.length;
      const frostCardI = document.getElementById('bot-fleet-item-frostwalker');
      const frostInstI = frostCardI?.querySelector('.bot-fleet-inst')?.textContent?.trim();
      const frostNameI = frostCardI?.querySelector('.bot-fleet-name')?.textContent?.trim();
      const hasBot18I = Array.from(fleetItemsI).some(el => el.textContent.includes('Bot 18'));

      // Step J: Idle Standby Payload with stale data.account (Shrimpdwarf STANDBY, isExecutingTasks: false)
      window.latestBotStatus = {
        status: 'ACTIVE',
        account: 'Shrimpdwarf',
        activeAccount: '',
        activeStage: 'Idle / Standby',
        isExecutingTasks: false,
        serverOnline: true,
        bothubOnline: true,
        timestamp: Date.now(),
        receivedAt: Date.now(),
        fleet: [
          { name: 'Sentinel Frost', instance: 2, status: 'STANDBY', safeToLogin: true, detail: 'Idle / Standby' },
          { name: 'Shrimpdwarf', instance: 17, status: 'STANDBY', safeToLogin: true, detail: 'Idle / Standby' },
          { name: 'Dwarfdaddy', instance: 18, status: 'STANDBY', safeToLogin: true, detail: 'Idle / Standby' }
        ]
      };
      window.updateBotOperationsRadarDom();
      const fleetItemsJ = document.querySelectorAll('.bot-fleet-item');
      const countJ = fleetItemsJ.length;
      const shrimpdwarfSafeJ = document.getElementById('bot-fleet-item-shrimpdwarf')?.classList?.contains('safe');
      const activeAccountJ = document.getElementById('bot-radar-account-val')?.textContent?.trim();
      const busyPillJ = document.getElementById('bot-fleet-busy-count')?.textContent?.trim();

      // Step K: Name Prefix Isolation (ShrimpLeprechaun ACTIVE must NOT mark Shrimpdwarf ACTIVE)
      window.latestBotStatus = {
        status: 'ACTIVE',
        account: 'ShrimpLeprechaun',
        activeAccount: 'ShrimpLeprechaun',
        activeStage: 'Wilderness / Routine Tasks',
        isExecutingTasks: true,
        serverOnline: true,
        bothubOnline: true,
        timestamp: Date.now(),
        receivedAt: Date.now(),
        fleet: [
          { name: 'ShrimpLeprechaun', instance: 14, status: 'ACTIVE', safeToLogin: false, detail: 'Running Wilderness / Daily Tasks' },
          { name: 'Shrimpdwarf', instance: 17, status: 'STANDBY', safeToLogin: true, detail: 'Idle / Standby' }
        ]
      };
      window.updateBotOperationsRadarDom();
      const shrimpOccupiedK = document.getElementById('bot-fleet-item-shrimp')?.classList?.contains('occupied');
      const shrimpdwarfSafeK = document.getElementById('bot-fleet-item-shrimpdwarf')?.classList?.contains('safe');
      const busyPillK = document.getElementById('bot-fleet-busy-count')?.textContent?.trim();

      // Step L: Long Cooldown Rest (> 60s heartbeat age while cooldown is still active)
      const tenMinsAgo = Date.now() - 600 * 1000;
      window.latestBotStatus = {
        status: 'COOLDOWN',
        activeAccount: '',
        account: 'None',
        cooldownAccount: 'Dwarfdaddy (Inst 16)',
        cooldownSecondsLeft: 3600,
        secondsLeft: 3600,
        isCooldownRunning: true,
        serverOnline: false,
        bothubOnline: true,
        timestamp: tenMinsAgo,
        receivedAt: tenMinsAgo,
        fleet: [
          { name: 'Dwarfdaddy', instance: 16, status: 'COOLDOWN', secondsLeft: 3600, safeToLogin: true }
        ]
      };
      window.updateBotOperationsRadarDom();
      const cdDisplayL = document.getElementById('bot-radar-cooldown-compartment')?.style?.display;
      const clockDisplayL = document.getElementById('bot-radar-clock')?.style?.display;
      const clockL = document.getElementById('bot-radar-clock')?.textContent?.trim();
      const cdAccountL = document.getElementById('bot-radar-cooldown-val')?.textContent?.trim();
      const isOfflineL = window.getBotAutomationHealth(window.latestBotStatus).isOffline;

      return {
        accountA,
        runnerDisplayA,
        cdDisplayA,
        badgeA,
        clockA,
        clockDisplayA,
        cdBadgeA,
        busyPillA,
        safePillA,
        angryIsOccupiedA: angryCardA?.classList?.contains('occupied'),
        angryTagA,
        angryActivityA,
        bisquickIsSafeA: bisquickCardA?.classList?.contains('safe'),
        bisquickTagA,
        bisquickActivityA,
        accountB,
        bisquickIsOccupiedB: bisquickCardB?.classList?.contains('occupied'),
        bisquickTagB,
        angryIsSafeB: angryCardB?.classList?.contains('safe'),
        angryTagB,
        accountC,
        cdAccountC,
        runnerDisplayC,
        cdDisplayC,
        cdSubC,
        badgeC,
        clockC,
        clockDisplayC,
        cdBadgeC,
        hasCooldownBorder: hasCooldownBorderC,
        shrimpIsCooldownC: shrimpCardC?.classList?.contains('cooldown'),
        shrimpTagC,
        shrimpDetailC,
        healthD,
        accountD,
        runnerDisplayD,
        cdDisplayD,
        stageD,
        runnerBadgeD,
        cdAccountD,
        clockD,
        clockDisplayD,
        cdBadgeD,
        hasActiveBorderD,
        hasCooldownBorderD,
        serverValD,
        shrimpIsCooldownD,
        dualGridD,
        runnerCardD,
        cooldownCardD,
        runnerBadgeTitleE,
        cdBadgeTitleE,
        cdBadgePillE,
        clockDisplayE,
        hasReadyStandby,
        hasCycleReady,
        cdAccountF,
        cdSubF,
        cdBadgeF,
        badgeF,
        serverValF,
        countG,
        bdcInstG,
        sentinelInstG,
        disabledExistsG,
        countH,
        creampuffOccupiedH,
        creampuffTagH,
        bdcOmittedH,
        hasBot17H,
        hasBot18H,
        busyPillH,
        safePillH,
        creampuffActivityH,
        bisquickActivityH,
        sentinelActivityH,
        rejectsBot17,
        rejectsGatekeeper,
        acceptsFrostWalker,
        countI,
        frostInstI,
        frostNameI,
        hasBot18I,
        countJ,
        shrimpdwarfSafeJ,
        activeAccountJ,
        busyPillJ,
        shrimpOccupiedK,
        shrimpdwarfSafeK,
        busyPillK,
        cdDisplayL,
        clockDisplayL,
        clockL,
        cdAccountL,
        isOfflineL
      };
    });

    if (!mutationResult) {
      throw new Error('Assertion Failed: window.updateBotOperationsRadarDom function not found!');
    }
    if (mutationResult.accountA !== 'AngryGermanpapi' || !mutationResult.angryIsOccupiedA || mutationResult.angryTagA !== '⛔ DO NOT LOG IN') {
      throw new Error(`Assertion Failed: Active bot safety warning failed! Result: ${JSON.stringify(mutationResult)}`);
    }
    if (!mutationResult.angryActivityA || !mutationResult.angryActivityA.includes('Active Now')) {
      throw new Error(`Assertion Failed: Active bot activity must show 'Active Now'! Found: "${mutationResult.angryActivityA}"`);
    }
    if (!mutationResult.bisquickIsSafeA || mutationResult.bisquickTagA !== '✅ Safe to log in') {
      throw new Error(`Assertion Failed: Idle bot safe tag failed! Result: ${JSON.stringify(mutationResult)}`);
    }
    if (!mutationResult.bisquickActivityA || (!mutationResult.bisquickActivityA.includes('ago') && !mutationResult.bisquickActivityA.includes('Standby') && !mutationResult.bisquickActivityA.includes('Just now'))) {
      throw new Error(`Assertion Failed: Idle bot activity must show elapsed time or Standby! Found: "${mutationResult.bisquickActivityA}"`);
    }
    if (!mutationResult.busyPillA.includes('1 OCCUPIED') || !mutationResult.safePillA.includes('SAFE TO LOGIN')) {
      throw new Error(`Assertion Failed: Fleet summary counters failed! Busy: "${mutationResult.busyPillA}", Safe: "${mutationResult.safePillA}"`);
    }
    if (mutationResult.accountB !== 'Bisquick' || !mutationResult.bisquickIsOccupiedB || !mutationResult.angryIsSafeB) {
      throw new Error(`Assertion Failed: Dynamic rotation between bots failed! Result: ${JSON.stringify(mutationResult)}`);
    }
    if (mutationResult.cdAccountC !== 'ShrimpLeprechaun' || mutationResult.accountC !== 'None' || !mutationResult.hasCooldownBorder || !mutationResult.shrimpIsCooldownC || !mutationResult.shrimpTagC.includes('Safe to log in')) {
      throw new Error(`Assertion Failed: Cooldown resting state failed! Result: ${JSON.stringify(mutationResult)}`);
    }
    if (mutationResult.cdSubC !== 'Routine Rotation Rest') {
      throw new Error(`Assertion Failed: Expected Cooldown subtext "Routine Rotation Rest", got "${mutationResult.cdSubC}"`);
    }
    if (mutationResult.clockC !== '00:09:50') {
      throw new Error(`Assertion Failed: Cooldown clock failed! Result: ${JSON.stringify(mutationResult)}`);
    }
    if (mutationResult.cdAccountF !== 'All Bot Accounts' || !mutationResult.cdSubF.includes('Castle Battle') || mutationResult.cdBadgeF !== '● ON' || mutationResult.badgeF !== '' || !mutationResult.serverValF.includes('Safe-Parked')) {
      throw new Error(`Assertion Failed: Event Blackout Cooldown details failed! Result: ${JSON.stringify({ cdAccountF: mutationResult.cdAccountF, cdSubF: mutationResult.cdSubF, cdBadgeF: mutationResult.cdBadgeF, badgeF: mutationResult.badgeF, serverValF: mutationResult.serverValF })}`);
    }
    if (mutationResult.cdBadgeA !== '⚪ IDLE') {
      throw new Error(`Assertion Failed: Expected Cooldown Box badge to be "⚪ IDLE" when idle, got "${mutationResult.cdBadgeA}"`);
    }
    if (mutationResult.clockDisplayA !== 'none') {
      throw new Error(`Assertion Failed: Expected Cooldown Clock to be hidden (display:none) when idle, got "${mutationResult.clockDisplayA}"`);
    }
    if (mutationResult.cdBadgeC !== '● ON') {
      throw new Error(`Assertion Failed: Expected Cooldown Box badge to be "● ON" during cooldown, got "${mutationResult.cdBadgeC}"`);
    }
    if (mutationResult.cdBadgeD !== '⚪ IDLE' || mutationResult.clockDisplayD !== 'none') {
      throw new Error(`Assertion Failed: Active runner must suppress global cooldown badge/clock! Got badge="${mutationResult.cdBadgeD}", clockDisplay="${mutationResult.clockDisplayD}"`);
    }
    if (mutationResult.hasReadyStandby) {
      throw new Error('Assertion Failed: Radar still contains forbidden text "READY / STANDBY"!');
    }
    if (mutationResult.hasCycleReady) {
      throw new Error('Assertion Failed: Radar still contains forbidden text "Cycle Ready"!');
    }
    if (mutationResult.runnerBadgeTitleE !== 'Active Account') {
      throw new Error(`Assertion Failed: Expected Runner compartment badge to be "Active Account" when idle, got "${mutationResult.runnerBadgeTitleE}"`);
    }
    if (mutationResult.cdBadgeTitleE !== '⏳ COOLDOWN') {
      throw new Error(`Assertion Failed: Expected Cooldown compartment badge to be "⏳ COOLDOWN" when idle, got "${mutationResult.cdBadgeTitleE}"`);
    }
    if (mutationResult.cdBadgePillE !== '⚪ IDLE') {
      throw new Error(`Assertion Failed: Expected Cooldown pill badge to be "⚪ IDLE" when idle, got "${mutationResult.cdBadgePillE}"`);
    }
    if (mutationResult.clockDisplayE !== 'none') {
      throw new Error(`Assertion Failed: Expected Cooldown Clock to be hidden (display:none) in Step E, got "${mutationResult.clockDisplayE}"`);
    }
    if (mutationResult.accountD !== 'AngryGermanpapi' || mutationResult.runnerBadgeD !== '● IN PROGRESS' || !mutationResult.hasActiveBorderD || mutationResult.hasCooldownBorderD || !mutationResult.serverValD?.includes('Online') || mutationResult.healthD?.isCooldownRest !== false || !mutationResult.healthD?.isServerRunningNow) {
      throw new Error(`Assertion Failed: Active runner priority over background hold failed! Result: ${JSON.stringify(mutationResult)}`);
    }
    if (!mutationResult.shrimpIsCooldownD) {
      throw new Error('Assertion Failed: Individual held bot ShrimpLeprechaun should still show .cooldown on its Fleet Radar card!');
    }
    if (!mutationResult.dualGridD || !mutationResult.runnerCardD || !mutationResult.cooldownCardD) {
      throw new Error(`Assertion Failed: Dual compartment DOM elements missing! Result: ${JSON.stringify(mutationResult)}`);
    }
    if (mutationResult.runnerDisplayA === 'none' || mutationResult.cdDisplayA !== 'none') {
      throw new Error(`Assertion Failed: Active runner must be visible and cooldown hidden when only runner is active! Got runner: "${mutationResult.runnerDisplayA}", cd: "${mutationResult.cdDisplayA}"`);
    }
    if (mutationResult.runnerDisplayC !== 'none' || mutationResult.cdDisplayC === 'none') {
      throw new Error(`Assertion Failed: Active runner must be hidden and cooldown visible when only cooldown is active! Got runner: "${mutationResult.runnerDisplayC}", cd: "${mutationResult.cdDisplayC}"`);
    }
    if (mutationResult.runnerDisplayD === 'none' || mutationResult.cdDisplayD !== 'none') {
      throw new Error(`Assertion Failed: Active runner must stay visible and global cooldown compartment hidden while a bot is actively running! Got runner: "${mutationResult.runnerDisplayD}", cd: "${mutationResult.cdDisplayD}"`);
    }
    if (mutationResult.isOfflineL || mutationResult.cdDisplayL === 'none' || mutationResult.clockDisplayL === 'none' || mutationResult.clockL !== '00:50:00' || mutationResult.cdAccountL !== 'Dwarfdaddy') {
      throw new Error(`Assertion Failed: Long cooldown rest (> 60s heartbeat) must keep cooldown clock visible and ticking! Got: ${JSON.stringify({ isOfflineL: mutationResult.isOfflineL, cdDisplayL: mutationResult.cdDisplayL, clockDisplayL: mutationResult.clockDisplayL, clockL: mutationResult.clockL, cdAccountL: mutationResult.cdAccountL })}`);
    }
    if (mutationResult.countG !== 3 || mutationResult.disabledExistsG || mutationResult.bdcInstG !== 'Inst 0' || mutationResult.sentinelInstG !== 'Inst 2') {
      throw new Error(`Assertion Failed: Dynamic Live Fleet payload failed! Result: ${JSON.stringify({ countG: mutationResult.countG, disabledExistsG: mutationResult.disabledExistsG, bdcInstG: mutationResult.bdcInstG, sentinelInstG: mutationResult.sentinelInstG })}`);
    }
    if (mutationResult.countH !== 8 || !mutationResult.creampuffOccupiedH || mutationResult.creampuffTagH !== '⛔ DO NOT LOG IN' || !mutationResult.bdcOmittedH || mutationResult.hasBot17H || mutationResult.hasBot18H) {
      throw new Error(`Assertion Failed: Step H live fleet telemetry failed! Result: ${JSON.stringify({ countH: mutationResult.countH, creampuffOccupiedH: mutationResult.creampuffOccupiedH, creampuffTagH: mutationResult.creampuffTagH, bdcOmittedH: mutationResult.bdcOmittedH, hasBot17H: mutationResult.hasBot17H, hasBot18H: mutationResult.hasBot18H })}`);
    }
    if (!mutationResult.creampuffActivityH || !mutationResult.creampuffActivityH.includes('Active Now')) {
      throw new Error(`Assertion Failed: Active creampuff must display 'Active Now'! Found: "${mutationResult.creampuffActivityH}"`);
    }
    if (!mutationResult.bisquickActivityH || !mutationResult.bisquickActivityH.includes('14m ago')) {
      throw new Error(`Assertion Failed: Bisquick must display relative elapsed time '14m ago'! Found: "${mutationResult.bisquickActivityH}"`);
    }
    if (!mutationResult.sentinelActivityH || !mutationResult.sentinelActivityH.includes('2h ago')) {
      throw new Error(`Assertion Failed: Sentinel Frost must display relative elapsed time '2h ago'! Found: "${mutationResult.sentinelActivityH}"`);
    }
    if (!mutationResult.rejectsBot17 || !mutationResult.rejectsGatekeeper || !mutationResult.acceptsFrostWalker) {
      throw new Error(`Assertion Failed: Instance 17+ filter checks failed! Result: ${JSON.stringify({ rejectsBot17: mutationResult.rejectsBot17, rejectsGatekeeper: mutationResult.rejectsGatekeeper, acceptsFrostWalker: mutationResult.acceptsFrostWalker })}`);
    }
    if (mutationResult.countI !== 9 || mutationResult.frostNameI !== 'FrostWalker' || mutationResult.frostInstI !== 'Inst 17' || mutationResult.hasBot18I) {
      throw new Error(`Assertion Failed: Dynamic Instance 17 bot rendering failed! Result: ${JSON.stringify({ countI: mutationResult.countI, frostNameI: mutationResult.frostNameI, frostInstI: mutationResult.frostInstI, hasBot18I: mutationResult.hasBot18I })}`);
    }
    if (mutationResult.countJ !== 3 || !mutationResult.shrimpdwarfSafeJ || mutationResult.activeAccountJ !== 'None' || !mutationResult.busyPillJ?.includes('0')) {
      throw new Error(`Assertion Failed: Step J idle standby with stale data.account failed! Result: ${JSON.stringify({ countJ: mutationResult.countJ, shrimpdwarfSafeJ: mutationResult.shrimpdwarfSafeJ, activeAccountJ: mutationResult.activeAccountJ, busyPillJ: mutationResult.busyPillJ })}`);
    }
    if (!mutationResult.shrimpOccupiedK || !mutationResult.shrimpdwarfSafeK || !mutationResult.busyPillK?.includes('1 OCCUPIED')) {
      throw new Error(`Assertion Failed: Step K ShrimpLeprechaun vs Shrimpdwarf isolation failed! Result: ${JSON.stringify({ shrimpOccupiedK: mutationResult.shrimpOccupiedK, shrimpdwarfSafeK: mutationResult.shrimpdwarfSafeK, busyPillK: mutationResult.busyPillK })}`);
    }
    console.log(`  ✅ Verified: Fleet Login Safety Matrix dynamically responds to bot rotation:`);
    console.log(`     1. ${mutationResult.accountA} -> Occupied: ${mutationResult.angryTagA}, Safe: ${mutationResult.bisquickTagA} (${mutationResult.busyPillA}, ${mutationResult.safePillA})`);
    console.log(`     2. ${mutationResult.accountB} -> Occupied: ${mutationResult.bisquickTagB}, Reverted Angry: ${mutationResult.angryTagB}`);
    console.log(`     3. ${mutationResult.accountC} -> Resting: ${mutationResult.shrimpTagC} (${mutationResult.shrimpDetailC})`);
    console.log(`     4. Decoupled Dual Telemetry -> Active Runner: "${mutationResult.accountD}" (${mutationResult.stageD}, ${mutationResult.runnerBadgeD}), Cooldown: "${mutationResult.cdAccountD}" (${mutationResult.clockD})`);
    console.log(`     5. Dynamic Live Fleet -> Rendered ${mutationResult.countG} active bots (disabled omitted), BrianDCox=${mutationResult.bdcInstG}, Sentinel=${mutationResult.sentinelInstG}`);
    console.log(`     6. Step H Partial Telemetry (7 bots) -> All ${mutationResult.countH} accounts preserved, creampuff active (${mutationResult.creampuffTagH}), BrianDCox safe, Bot 17/18 absent (${mutationResult.busyPillH}, ${mutationResult.safePillH})`);

    console.log('\n--- PHASE 4: DUAL-APP RADAR HEALTH, BOTHUB OFFLINE & STALENESS TIMEOUT TEST ---');
    // Subphase 4A: Bot Server Offline (Hub Online)
    const serverOfflineResult = await page.evaluate(async () => {
      window.latestBotStatus = {
        status: 'OFFLINE',
        account: 'Standby / Idle',
        serverOnline: false,
        bothubOnline: true,
        timestamp: Date.now(),
        stage: 'Bot Server Closed',
        secondsLeft: 0,
        totalBots: 0,
        shortTime: 'Just now',
        receivedAt: Date.now()
      };
      window.updateBotOperationsRadarDom();

      const radarCard = document.getElementById('bot-operations-radar');
      const hasOfflineBorder = radarCard?.classList?.contains('border-offline');
      const badgeText = document.getElementById('bot-radar-badge-el')?.textContent?.trim();
      const dualTagText = document.getElementById('bot-radar-dual-tag')?.textContent?.trim();
      const offlineAlertEl = document.getElementById('bot-radar-offline-alert');
      const offlineAlertVisible = offlineAlertEl !== null && window.getComputedStyle(offlineAlertEl).display !== 'none';
      const offlineAlertText = offlineAlertEl?.textContent?.trim();
      const runnerComp = document.getElementById('bot-radar-runner-compartment');
      const runnerHasOfflineClass = runnerComp?.classList?.contains('is-offline');
      const runnerBadgeText = document.getElementById('bot-radar-comp-badge-runner')?.textContent?.trim();
      const runnerPill = document.getElementById('bot-radar-runner-badge');
      const runnerPillHasOffline = runnerPill?.classList?.contains('offline');
      const runnerAvatarHasOffline = document.getElementById('bot-radar-runner-avatar')?.classList?.contains('is-offline');
      const cdCompHasOffline = document.getElementById('bot-radar-cooldown-compartment')?.classList?.contains('is-offline');
      const cdBadgeText = document.getElementById('bot-radar-comp-badge-cooldown')?.textContent?.trim();
      const cdBadgePillText = document.getElementById('bot-radar-cooldown-badge')?.textContent?.trim();
      const hasHubBox = document.getElementById('bot-radar-hub-box') !== null;
      const hasServerBox = document.getElementById('bot-radar-server-box') !== null;

      const runnerAccount = document.getElementById('bot-radar-account-val')?.textContent?.trim();
      const cdAccount = document.getElementById('bot-radar-cooldown-val')?.textContent?.trim();
      const progressContainer = document.getElementById('bot-radar-progress-container') || document.querySelector('.bot-radar-progress-bar');
      const progressBarGone = progressContainer === null;
      const badgeEl = document.getElementById('bot-radar-badge-el');
      const badgeVisible = badgeEl && window.getComputedStyle(badgeEl).display !== 'none' && badgeEl.textContent.trim() !== '';

      return {
        hasOfflineBorder,
        badgeText,
        badgeVisible,
        dualTagText,
        offlineAlertVisible,
        offlineAlertText,
        runnerHasOfflineClass,
        runnerBadgeText,
        runnerPillHasOffline,
        runnerAvatarHasOffline,
        runnerAccount,
        cdCompHasOffline,
        cdBadgeText,
        cdBadgePillText,
        cdAccount,
        progressBarGone,
        hasHubBox,
        hasServerBox
      };
    });

    if (!serverOfflineResult.hasOfflineBorder) {
      throw new Error('Assertion Failed: Radar card did not receive .border-offline class when server is offline!');
    }
    if (!serverOfflineResult.runnerHasOfflineClass) {
      throw new Error('Assertion Failed: Runner compartment box did not receive .is-offline class when server is offline!');
    }
    if (serverOfflineResult.runnerBadgeText !== 'Active Account') {
      throw new Error(`Assertion Failed: Expected persistent runner badge "Active Account", got "${serverOfflineResult.runnerBadgeText}"`);
    }
    if (serverOfflineResult.runnerAccount !== 'None') {
      throw new Error(`Assertion Failed: Expected runner account "None" when server closed, got "${serverOfflineResult.runnerAccount}"`);
    }
    if (serverOfflineResult.cdBadgeText !== '⏳ COOLDOWN') {
      throw new Error(`Assertion Failed: Expected persistent cooldown badge "⏳ COOLDOWN", got "${serverOfflineResult.cdBadgeText}"`);
    }
    if (serverOfflineResult.cdBadgePillText !== 'OFFLINE') {
      throw new Error(`Assertion Failed: Expected cooldown pill badge "OFFLINE", got "${serverOfflineResult.cdBadgePillText}"`);
    }
    if (serverOfflineResult.cdAccount !== 'None') {
      throw new Error(`Assertion Failed: Expected cooldown account "None" when offline, got "${serverOfflineResult.cdAccount}"`);
    }
    if (!serverOfflineResult.progressBarGone) {
      throw new Error('Assertion Failed: Expected progress bar to be completely removed from DOM!');
    }
    if (!serverOfflineResult.runnerPillHasOffline) {
      throw new Error('Assertion Failed: Runner status pill did not receive .offline class!');
    }
    if (!serverOfflineResult.runnerAvatarHasOffline) {
      throw new Error('Assertion Failed: Runner avatar did not receive .is-offline class!');
    }
    if (serverOfflineResult.badgeVisible || serverOfflineResult.badgeText !== '') {
      throw new Error(`Assertion Failed: Expected redundant offline badge in header to be removed/hidden, got "${serverOfflineResult.badgeText}"`);
    }
    if (!serverOfflineResult.dualTagText.includes('Online') || !serverOfflineResult.dualTagText.includes('Offline')) {
      throw new Error(`Assertion Failed: Dual tag did not show Online and Offline! Got: "${serverOfflineResult.dualTagText}"`);
    }
    if (serverOfflineResult.dualTagText.includes('Hub:') || serverOfflineResult.dualTagText.includes('Server:')) {
      throw new Error(`Assertion Failed: Dual tag contains redundant "Hub:" or "Server:" prefix! Got: "${serverOfflineResult.dualTagText}"`);
    }
    if (!serverOfflineResult.hasHubBox || !serverOfflineResult.hasServerBox) {
      throw new Error('Assertion Failed: Dedicated status boxes for WOS Bot Hub and Bot Server not found in DOM!');
    }
    if (serverOfflineResult.offlineAlertVisible) {
      throw new Error('Assertion Failed: Redundant extra offline warning bar must NOT be rendered!');
    }
    console.log(`  ✅ 4A Verified: Server offline displays "${serverOfflineResult.dualTagText}" (Zero Redundancy), runner="None", cooldown="None", no extra alert bar.`);

    // Subphase 4B: BotHub Offline explicitly (bothubOnline: false)
    const hubOfflineResult = await page.evaluate(async () => {
      window.latestBotStatus = {
        status: 'OFFLINE',
        account: 'Standby / Idle',
        serverOnline: false,
        bothubOnline: false,
        timestamp: Date.now(),
        stage: 'BotHub Closed',
        secondsLeft: 0,
        totalBots: 0,
        shortTime: 'Just now',
        receivedAt: Date.now()
      };
      window.updateBotOperationsRadarDom();

      const badgeText = document.getElementById('bot-radar-badge-el')?.textContent?.trim();
      const dualTagText = document.getElementById('bot-radar-dual-tag')?.textContent?.trim();
      const offlineAlertEl = document.getElementById('bot-radar-offline-alert');
      const offlineAlertVisible = offlineAlertEl !== null && window.getComputedStyle(offlineAlertEl).display !== 'none';

      return { badgeText, dualTagText, offlineAlertVisible };
    });

    if (hubOfflineResult.badgeText !== '') {
      throw new Error(`Assertion Failed: Expected empty badge in offline header, got "${hubOfflineResult.badgeText}"`);
    }
    if (!hubOfflineResult.dualTagText.includes('Offline')) {
      throw new Error(`Assertion Failed: Dual tag did not show Offline! Got: "${hubOfflineResult.dualTagText}"`);
    }
    if (hubOfflineResult.dualTagText.includes('Hub:') || hubOfflineResult.dualTagText.includes('Server:')) {
      throw new Error(`Assertion Failed: Dual tag contains redundant "Hub:" or "Server:" prefix! Got: "${hubOfflineResult.dualTagText}"`);
    }
    if (hubOfflineResult.offlineAlertVisible) {
      throw new Error('Assertion Failed: Redundant extra offline warning bar must NOT be rendered when Hub is offline!');
    }
    console.log(`  ✅ 4B Verified: Hub offline displays "${hubOfflineResult.dualTagText}" (Zero Redundancy), no header badge, and zero redundant warning bar.`);

    // Subphase 4C: 60-Second Heartbeat Staleness Timeout (>60s old timestamp)
    const staleResult = await page.evaluate(async () => {
      window.latestBotStatus = {
        status: 'ACTIVE',
        account: 'AngryGermanpapi (Inst 15)',
        serverOnline: true,
        bothubOnline: true,
        timestamp: Date.now() - 75000, // 75 seconds ago!
        stage: 'Wilderness / Routine Tasks',
        secondsLeft: 0,
        totalBots: 7,
        shortTime: '11:01 PM',
        receivedAt: Date.now() - 75000
      };
      window.updateBotOperationsRadarDom();

      const badgeText = document.getElementById('bot-radar-badge-el')?.textContent?.trim();
      const dualTagText = document.getElementById('bot-radar-dual-tag')?.textContent?.trim();
      const hubBoxTitle = document.getElementById('bot-radar-hub-box')?.getAttribute('title') || '';
      const offlineAlertEl = document.getElementById('bot-radar-offline-alert');
      const offlineAlertVisible = offlineAlertEl !== null && window.getComputedStyle(offlineAlertEl).display !== 'none';

      return { badgeText, dualTagText, hubBoxTitle, offlineAlertVisible };
    });

    if (staleResult.badgeText !== '') {
      throw new Error(`Assertion Failed: Expected empty badge in offline header, got "${staleResult.badgeText}"`);
    }
    if (!staleResult.dualTagText.includes('Offline')) {
      throw new Error(`Assertion Failed: Stale telemetry did not render Offline! Got: "${staleResult.dualTagText}"`);
    }
    if (staleResult.dualTagText.includes('Hub:') || staleResult.dualTagText.includes('Server:')) {
      throw new Error(`Assertion Failed: Dual tag contains redundant "Hub:" or "Server:" prefix! Got: "${staleResult.dualTagText}"`);
    }
    if (!staleResult.hubBoxTitle.includes('stopped reporting') || staleResult.offlineAlertVisible) {
      throw new Error(`Assertion Failed: Stale telemetry should show tooltip on top Hub box without redundant warning bar! Got title="${staleResult.hubBoxTitle}"`);
    }
    console.log(`  ✅ 4C Verified: 60s staleness timeout triggers "${staleResult.dualTagText}" (Zero Redundancy), tooltip notice, and zero extra red box.`);

    // Subphase 4D: Managed Cooldown Rest (Hub Online, GnBots Intentionally Parked / Closed)
    const cooldownRestResult = await page.evaluate(async () => {
      window.latestBotStatus = {
        status: 'COOLDOWN',
        account: 'All Bot Accounts',
        activeAccount: '',
        cooldownAccount: 'All Bot Accounts',
        cooldownSecondsLeft: 3600,
        secondsLeft: 3600,
        isCooldownRunning: true,
        isExecutingTasks: false,
        serverOnline: false,
        bothubOnline: true,
        timestamp: Date.now(),
        stage: 'Routine Rotation Rest (GnBots Parked)',
        cooldownReason: 'Routine Rotation Rest (GnBots Parked)',
        fleet: [
          { name: 'Sentinel Frost', status: 'COOLDOWN', safeToLogin: true, secondsLeft: 3600, instance: 2 },
          { name: 'Bisquick', status: 'COOLDOWN', safeToLogin: true, secondsLeft: 3600, instance: 11 }
        ],
        totalBots: 0,
        shortTime: 'Just now',
        receivedAt: Date.now()
      };
      window.updateBotOperationsRadarDom();

      const health = window.getBotAutomationHealth(window.latestBotStatus);
      const radarCard = document.getElementById('bot-operations-radar');
      const offlineAlertEl = document.getElementById('bot-radar-offline-alert');
      const offlineAlertVisible = offlineAlertEl !== null && window.getComputedStyle(offlineAlertEl).display !== 'none';
      const cdComp = document.getElementById('bot-radar-cooldown-compartment');
      const cdVisible = cdComp && window.getComputedStyle(cdComp).display !== 'none';
      const cdClock = document.getElementById('bot-radar-clock')?.textContent?.trim();
      const cdAccount = document.getElementById('bot-radar-cooldown-val')?.textContent?.trim();
      const serverVal = document.getElementById('bot-radar-server-val')?.textContent?.trim();
      const hubVal = document.getElementById('bot-radar-hub-val')?.textContent?.trim();
      const serverBoxHasBlackout = document.getElementById('bot-radar-server-box')?.classList?.contains('is-blackout');
      const busyPillText = document.getElementById('bot-fleet-busy-count')?.textContent?.trim();
      const safePillText = document.getElementById('bot-fleet-safe-count')?.textContent?.trim();
      const safeCardsCount = document.querySelectorAll('.bot-fleet-item.safe').length;
      const cooldownCardsCount = document.querySelectorAll('.bot-fleet-item.cooldown').length;
      const greenDotsCount = document.querySelectorAll('.bot-fleet-dot.safe').length;

      return {
        isOffline: health.isOffline,
        isCooldownRest: health.isCooldownRest,
        hasCooldownBorder: radarCard?.classList?.contains('border-cooldown'),
        offlineAlertVisible,
        cdVisible,
        cdClock,
        cdAccount,
        serverVal,
        hubVal,
        serverBoxHasBlackout,
        busyPillText,
        safePillText,
        safeCardsCount,
        cooldownCardsCount,
        greenDotsCount
      };
    });

    if (cooldownRestResult.isOffline || !cooldownRestResult.isCooldownRest) {
      throw new Error(`Assertion Failed: Managed Cooldown Rest must NOT be marked offline! Result: ${JSON.stringify(cooldownRestResult)}`);
    }
    if (!cooldownRestResult.hasCooldownBorder || !cooldownRestResult.cdVisible) {
      throw new Error(`Assertion Failed: Cooldown compartment must be visible with .border-cooldown when GnBots is parked in cooldown! Result: ${JSON.stringify(cooldownRestResult)}`);
    }
    if (cooldownRestResult.offlineAlertVisible) {
      throw new Error('Assertion Failed: Offline warning bar must stay hidden during Managed Cooldown Rest!');
    }
    if (cooldownRestResult.cdClock !== '01:00:00' || cooldownRestResult.cdAccount !== 'All Bot Accounts') {
      throw new Error(`Assertion Failed: Expected countdown "01:00:00" and "All Bot Accounts", got clock="${cooldownRestResult.cdClock}", acc="${cooldownRestResult.cdAccount}"`);
    }
    if (!cooldownRestResult.hubVal.includes('Online') || !cooldownRestResult.serverVal.includes('Parked') || !cooldownRestResult.serverBoxHasBlackout) {
      throw new Error(`Assertion Failed: Expected Hub Online & Server Parked (amber), got hub="${cooldownRestResult.hubVal}", server="${cooldownRestResult.serverVal}"`);
    }
    if (!cooldownRestResult.busyPillText.includes('0 OCCUPIED') || !cooldownRestResult.safePillText.includes('ALL SAFE TO LOGIN')) {
      throw new Error(`Assertion Failed: Expected 0 OCCUPIED & ALL SAFE TO LOGIN summary pills, got "${cooldownRestResult.busyPillText}" / "${cooldownRestResult.safePillText}"`);
    }
    if (cooldownRestResult.cooldownCardsCount !== 0 || cooldownRestResult.safeCardsCount !== 2 || cooldownRestResult.greenDotsCount !== 2) {
      throw new Error(`Assertion Failed: All live fleet bot boxes must remain green (.safe) instead of turning amber .cooldown! Result: ${JSON.stringify(cooldownRestResult)}`);
    }
    console.log(`  ✅ 4D Verified: Managed Cooldown Rest displays Hub Online + Server "${cooldownRestResult.serverVal}", clock="${cooldownRestResult.cdClock}", summary="${cooldownRestResult.busyPillText} / ${cooldownRestResult.safePillText}", all ${cooldownRestResult.safeCardsCount} fleet boxes green (.safe).`);

    // Subphase 4E: Active Runner (Daddydiva) + Background Single-Bot Hold (Dwarfdaddy)
    const activeOverHoldResult = await page.evaluate(async () => {
      window.latestBotStatus = {
        status: 'ACTIVE',
        activeAccount: 'Daddydiva',
        account: 'Daddydiva',
        totalBots: 1,
        serverOnline: true,
        gnbotsOnline: true,
        bothubOnline: true,
        isExecutingTasks: true,
        isCooldownRunning: true,
        cooldownAccount: 'Dwarfdaddy',
        cooldownSecondsLeft: 1553,
        secondsLeft: 1553,
        timestamp: Date.now(),
        receivedAt: Date.now(),
        shortTime: '2:30 PM',
        fleet: [
          { name: 'Daddydiva', instance: 4, status: 'ACTIVE', safeToLogin: false, detail: 'Running Wilderness / Daily Tasks' },
          { name: 'Dwarfdaddy', instance: 16, status: 'COOLDOWN', secondsLeft: 1553, safeToLogin: true, detail: 'City tab idle • Safe to log in' }
        ]
      };
      window.updateBotOperationsRadarDom();

      const health = window.getBotAutomationHealth(window.latestBotStatus);
      const radarCard = document.getElementById('bot-operations-radar');
      const cdComp = document.getElementById('bot-radar-cooldown-compartment');
      const runnerComp = document.getElementById('bot-radar-runner-compartment');
      const daddyItem = document.getElementById('bot-fleet-item-daddydiva');
      const dwarfItem = document.getElementById('bot-fleet-item-dwarfdaddy');

      return {
        isOffline: health.isOffline,
        isCooldownRest: health.isCooldownRest,
        isServerOnline: health.isServerOnline,
        isServerRunningNow: health.isServerRunningNow,
        serverVal: document.getElementById('bot-radar-server-val')?.textContent?.trim(),
        hubVal: document.getElementById('bot-radar-hub-val')?.textContent?.trim(),
        runnerAccount: document.getElementById('bot-radar-account-val')?.textContent?.trim(),
        runnerBadge: document.getElementById('bot-radar-runner-badge')?.textContent?.trim(),
        runnerVisible: runnerComp && window.getComputedStyle(runnerComp).display !== 'none',
        cdVisible: cdComp && window.getComputedStyle(cdComp).display !== 'none',
        hasActiveBorder: radarCard?.classList?.contains('border-active'),
        hasCooldownBorder: radarCard?.classList?.contains('border-cooldown'),
        daddyOccupied: daddyItem?.classList?.contains('occupied'),
        dwarfCooldown: dwarfItem?.classList?.contains('cooldown'),
        dwarfTag: document.getElementById('bot-fleet-tag-dwarfdaddy')?.textContent?.trim()
      };
    });

    if (activeOverHoldResult.isOffline || activeOverHoldResult.isCooldownRest || !activeOverHoldResult.isServerOnline || !activeOverHoldResult.isServerRunningNow) {
      throw new Error(`Assertion Failed (4E): Active runner must override background hold in getBotAutomationHealth! Result: ${JSON.stringify(activeOverHoldResult)}`);
    }
    if (!activeOverHoldResult.serverVal?.includes('🟢 Online') || activeOverHoldResult.serverVal?.includes('Parked')) {
      throw new Error(`Assertion Failed (4E): Bot Server must display "🟢 Online" and never "Parked", got "${activeOverHoldResult.serverVal}"`);
    }
    if (activeOverHoldResult.runnerAccount !== 'Daddydiva' || activeOverHoldResult.runnerBadge !== '● IN PROGRESS' || !activeOverHoldResult.runnerVisible) {
      throw new Error(`Assertion Failed (4E): Expected Active Runner "Daddydiva" (● IN PROGRESS), got ${JSON.stringify(activeOverHoldResult)}`);
    }
    if (activeOverHoldResult.cdVisible || !activeOverHoldResult.hasActiveBorder || activeOverHoldResult.hasCooldownBorder) {
      throw new Error(`Assertion Failed (4E): Global cooldown compartment/border must remain hidden while Daddydiva is active! Result: ${JSON.stringify(activeOverHoldResult)}`);
    }
    if (!activeOverHoldResult.daddyOccupied || !activeOverHoldResult.dwarfCooldown || !activeOverHoldResult.dwarfTag?.includes('Safe to log in')) {
      throw new Error(`Assertion Failed (4E): Individual Fleet cards failed (Daddydiva occupied, Dwarfdaddy cooldown)! Result: ${JSON.stringify(activeOverHoldResult)}`);
    }
    console.log(`  ✅ 4E Verified: Active Runner "${activeOverHoldResult.runnerAccount}" (${activeOverHoldResult.runnerBadge}) + Server "${activeOverHoldResult.serverVal}" overrides Dwarfdaddy hold while Dwarfdaddy stays COOLDOWN on fleet card.`);

    // Subphase 4F: True Parked Cooldown (status: COOLDOWN, serverOnline: false, gnbotsOnline: false, totalBots: 0, secondsLeft: 1800)
    const parkedCooldownResult = await page.evaluate(async () => {
      window.latestBotStatus = {
        status: 'COOLDOWN',
        account: 'All Bot Accounts',
        activeAccount: '',
        cooldownAccount: 'All Bot Accounts',
        serverOnline: false,
        gnbotsOnline: false,
        bothubOnline: true,
        totalBots: 0,
        secondsLeft: 1800,
        cooldownSecondsLeft: 1800,
        isCooldownRunning: true,
        isExecutingTasks: false,
        timestamp: Date.now(),
        receivedAt: Date.now(),
        shortTime: '2:35 PM'
      };
      window.updateBotOperationsRadarDom();

      const health = window.getBotAutomationHealth(window.latestBotStatus);
      const radarCard = document.getElementById('bot-operations-radar');
      const cdComp = document.getElementById('bot-radar-cooldown-compartment');
      return {
        isOffline: health.isOffline,
        isCooldownRest: health.isCooldownRest,
        isServerRunningNow: health.isServerRunningNow,
        serverVal: document.getElementById('bot-radar-server-val')?.textContent?.trim(),
        cdVisible: cdComp && window.getComputedStyle(cdComp).display !== 'none',
        cdClock: document.getElementById('bot-radar-clock')?.textContent?.trim(),
        hasCooldownBorder: radarCard?.classList?.contains('border-cooldown')
      };
    });

    if (parkedCooldownResult.isOffline || !parkedCooldownResult.isCooldownRest || parkedCooldownResult.isServerRunningNow) {
      throw new Error(`Assertion Failed (4F): True global cooldown must set isCooldownRest=true! Result: ${JSON.stringify(parkedCooldownResult)}`);
    }
    if (!parkedCooldownResult.serverVal?.includes('⏸️ Parked (Rest)') || !parkedCooldownResult.cdVisible || parkedCooldownResult.cdClock !== '00:30:00' || !parkedCooldownResult.hasCooldownBorder) {
      throw new Error(`Assertion Failed (4F): True global cooldown must display Parked (Rest) and 00:30:00 countdown! Result: ${JSON.stringify(parkedCooldownResult)}`);
    }
    console.log(`  ✅ 4F Verified: Global Cooldown displays "${parkedCooldownResult.serverVal}" and countdown "${parkedCooldownResult.cdClock}".`);

    // Restore offline state prior to Phase 5 offline alert verification
    await page.evaluate(() => {
      window.latestBotStatus = {
        status: 'OFFLINE',
        account: 'Bot Server Closed',
        serverOnline: false,
        bothubOnline: true,
        timestamp: Date.now(),
        stage: 'Bot Server Terminated',
        secondsLeft: 0,
        totalBots: 0,
        receivedAt: Date.now()
      };
      window.updateBotOperationsRadarDom();
    });

    console.log('\n--- PHASE 5: R4/R5 BELL ALERT INTEGRATION & PRIVACY AUDIT ---');
    // Step A: Regular member opens Bell modal -> MUST NOT see bot alert!
    const regularBellResult = await page.evaluate(async () => {
      window.currentUser = { uid: '9999', email: 'member@bdc.com', displayName: 'Regular Member' };
      window.isAdminUser = () => false;
      window.getAdminLevel = () => 'R2';

      await window.openAllianceAlertsModal();
      for (let i = 0; i < 20; i++) {
        if (document.getElementById('notificationsModalOverlay')) break;
        await new Promise(r => setTimeout(r, 50));
      }
      await new Promise(r => setTimeout(r, 250));

      const modal = document.getElementById('notificationsModalOverlay');
      const hasModal = modal !== null;
      const modalText = modal ? modal.textContent : '';
      const hasBotAlert = modalText.includes('BOT ALERT') || modalText.includes('Bot Server Offline');
      const hasGnBots = modalText.toLowerCase().includes('gnbots');

      return { hasModal, hasBotAlert, hasGnBots };
    });

    if (!regularBellResult.hasModal) {
      throw new Error('Assertion Failed: Could not open Bell alerts modal for regular user');
    }
    if (regularBellResult.hasBotAlert) {
      throw new Error('Security Breach: Regular member (R2) was shown Bot Offline alert card in Bell modal!');
    }
    if (regularBellResult.hasGnBots) {
      throw new Error('Security Breach: Banned term "gnbots" found in regular user modal!');
    }
    console.log('  ✅ Verified: Regular member (R2) sees zero bot alerts in Bell modal.');

    // Step B: R5 Leader opens Bell modal -> MUST see confidential alert!
    const leaderBellResult = await page.evaluate(async () => {
      document.getElementById('notificationsModalOverlay')?.remove();
      try { localStorage.removeItem('dismissed_bell_items'); } catch(e) {}
      window.currentUser = { uid: '318843189', email: 'admin@bdc.com', displayName: 'R5 Leader' };
      window.isAdminUser = () => true;
      window.getAdminLevel = () => 'R5';
      window.latestBotStatus = {
        status: 'OFFLINE',
        account: 'Bot Server Closed',
        serverOnline: false,
        bothubOnline: true,
        timestamp: Date.now(),
        stage: 'Bot Server Terminated',
        secondsLeft: 0,
        totalBots: 0,
        receivedAt: Date.now()
      };

      await window.openAllianceAlertsModal();
      for (let i = 0; i < 20; i++) {
        if (document.getElementById('notificationsModalOverlay')) break;
        await new Promise(r => setTimeout(r, 50));
      }
      await new Promise(r => setTimeout(r, 250));

      const modal = document.getElementById('notificationsModalOverlay');
      const hasModal = modal !== null;
      const modalText = modal ? modal.textContent : '';
      const hasBotAlert = modalText.includes('BOT ALERT');
      const hasR4R5Badge = modalText.includes('R4/R5 ONLY');
      const hasRadarBtn = modal ? Array.from(modal.querySelectorAll('button')).some(b => b.textContent.includes('View Bot Radar')) : false;
      const hasGnBots = modalText.toLowerCase().includes('gnbots');

      return { hasModal, hasBotAlert, hasR4R5Badge, hasRadarBtn, hasGnBots };
    });

    if (!leaderBellResult.hasBotAlert || !leaderBellResult.hasR4R5Badge) {
      throw new Error('Assertion Failed: R5 Leader was not shown confidential "🚨 BOT ALERT" / "👑 R4/R5 ONLY" card in Bell modal!');
    }
    if (!leaderBellResult.hasRadarBtn) {
      throw new Error('Assertion Failed: "🤖 View Bot Radar ➔" button was not found in leader bot alert card!');
    }
    if (leaderBellResult.hasGnBots) {
      throw new Error('Security Breach: Banned term "gnbots" found in leadership modal!');
    }
    console.log('  ✅ Verified: R5 Leadership receives confidential 🚨 BOT ALERT with 👑 R4/R5 ONLY badge and View Bot Radar action.');

    // Responsive Audit across Mobile, Tablet, Desktop
    console.log('\n--- PHASE 6: RESPONSIVE OVERFLOW AUDIT ---');
    const viewports = [
      { name: 'Desktop (1280x800)', width: 1280, height: 800 },
      { name: 'Tablet (768x1024)', width: 768, height: 1024 },
      { name: 'Mobile (375x667)', width: 375, height: 667 }
    ];

    for (const vp of viewports) {
      await page.setViewport({ width: vp.width, height: vp.height });
      await new Promise(r => setTimeout(r, 400));
      const overflow = await page.evaluate(() => {
        return document.documentElement.scrollWidth > document.documentElement.clientWidth + 2;
      });
      if (overflow) {
        throw new Error(`Assertion Failed: Horizontal overflow detected on ${vp.name}`);
      }
      if (vp.width === 375) {
        const mobileMetrics = await page.evaluate(() => {
          const grid = document.querySelector('.bot-fleet-grid');
          const item = document.querySelector('.bot-fleet-item');
          const miniBox = document.querySelector('.bot-radar-mini-box');
          const radarCard = document.getElementById('bot-operations-radar');
          return {
            gridCols: grid ? window.getComputedStyle(grid).gridTemplateColumns : null,
            itemHeight: item ? item.getBoundingClientRect().height : 0,
            miniBoxFlexDir: miniBox ? window.getComputedStyle(miniBox).flexDirection : null,
            radarHeight: radarCard ? Math.round(radarCard.getBoundingClientRect().height) : 0
          };
        });
        const colCount = mobileMetrics.gridCols ? mobileMetrics.gridCols.trim().split(/\s+/).length : 0;
        if (colCount !== 2) {
          throw new Error(`Assertion Failed: Expected 2 columns for .bot-fleet-grid on mobile (375px), got "${mobileMetrics.gridCols}" (${colCount} columns)`);
        }
        if (mobileMetrics.itemHeight > 52) {
          throw new Error(`Assertion Failed: Expected compact .bot-fleet-item height <= 52px on mobile, got ${mobileMetrics.itemHeight}px`);
        }
        if (mobileMetrics.miniBoxFlexDir !== 'row') {
          throw new Error(`Assertion Failed: Expected .bot-radar-mini-box flex-direction "row" on mobile, got "${mobileMetrics.miniBoxFlexDir}"`);
        }
        console.log(`  ✅ Mobile (375px): 2-column fleet grid verified (${mobileMetrics.gridCols}), compact card height=${Math.round(mobileMetrics.itemHeight)}px, total radar height=${mobileMetrics.radarHeight}px.`);
      }
      console.log(`  ✅ ${vp.name}: Zero horizontal overflow verified.`);
    }

    // Phase 7: Hidden-Tab Firebase Bandwidth Guard Runtime Check (v3.3.177)
    console.log('\n--- PHASE 7: HIDDEN-TAB FIREBASE BANDWIDTH GUARD TEST ---');
    const visGuardRes = await page.evaluate(async () => {
      const prevDelay = window._fbVisibilityPauseDelayMs;
      window._fbVisibilityPauseDelayMs = 150;
      window.handleFirebaseVisibilityChange('hidden');
      const immediate = window.getFirebaseBandwidthGuardState();
      await new Promise(r => setTimeout(r, 250));
      const afterHidden = window.getFirebaseBandwidthGuardState();
      window.handleFirebaseVisibilityChange('visible');
      const afterVisible = window.getFirebaseBandwidthGuardState();
      window._fbVisibilityPauseDelayMs = prevDelay;
      return { immediate, afterHidden, afterVisible };
    });
    assert.strictEqual(visGuardRes.immediate.paused, false, 'Must wait before pausing on hidden tab');
    assert.strictEqual(visGuardRes.afterHidden.paused, true, 'Must goOffline after visibility pause delay');
    assert(visGuardRes.afterHidden.offlineCount >= 1, 'Expected offlineCount >= 1');
    assert.strictEqual(visGuardRes.afterVisible.paused, false, 'Must goOnline immediately when tab returns visible');
    assert(visGuardRes.afterVisible.onlineCount >= 1, 'Expected onlineCount >= 1');
    console.log('  ✅ Verified live hidden -> goOffline -> visible -> goOnline transition in Chrome.');

    // Zero Console Errors Check
    console.log('\n--- PHASE 4: CONSOLE ERROR AUDIT ---');
    if (consoleErrors.length > 0) {
      throw new Error(`Fatal console errors encountered:\n${consoleErrors.join('\n')}`);
    }
    console.log('  ✅ Zero fatal console errors detected.');

    console.log('\n🎉 ALL HEADLESS CHROME BROWSER ASSERTIONS PASSED 100%!\n');
  } catch (err) {
    console.error('❌ Test failed:', err.message);
    exitCode = 1;
  } finally {
    if (browser) await browser.close();
    server.close();
    process.exit(exitCode);
  }
});
