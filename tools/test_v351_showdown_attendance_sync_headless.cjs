// tools/test_v351_showdown_attendance_sync_headless.cjs
const http = require('http');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');

const PORT = 8151;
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

function runStaticChecks() {
  console.log('1) Static & Version Checks for v3.5.1...');
  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'package.json'), 'utf8'));
  const ver = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'version.json'), 'utf8'));
  const pubVer = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'public', 'version.json'), 'utf8'));
  const sw = fs.readFileSync(path.join(ROOT_DIR, 'public', 'sw.js'), 'utf8');
  const html = fs.readFileSync(path.join(ROOT_DIR, 'index.html'), 'utf8');
  const changelog = fs.readFileSync(path.join(ROOT_DIR, 'CHANGELOG.md'), 'utf8');
  const mainJs = fs.readFileSync(path.join(ROOT_DIR, 'main.js'), 'utf8');

  assert.strictEqual(pkg.version, '3.5.1', `package.json must be 3.5.1, got ${pkg.version}`);
  assert.strictEqual(ver.version, '3.5.1', `version.json must be 3.5.1, got ${ver.version}`);
  assert.strictEqual(pubVer.version, '3.5.1', `public/version.json must be 3.5.1, got ${pubVer.version}`);
  assert(sw.includes("wos-bdc-pwa-v3.5.1"), 'sw.js CACHE_NAME must be wos-bdc-pwa-v3.5.1');
  assert(html.includes('v3.5.1'), 'index.html must reference v3.5.1');
  assert(changelog.includes('## [3.5.1]'), 'CHANGELOG.md must include ## [3.5.1]');

  // Strict <= 10 words per bullet check for v3.5.1 section
  const secMatch = changelog.match(/## \[3\.5\.1\][\s\S]*?(?=\n## \[|$)/);
  assert(secMatch, 'Could not extract v3.5.1 section from CHANGELOG.md');
  const bullets = secMatch[0].split(/\r?\n/).filter(l => l.trim().startsWith('- '));
  assert(bullets.length >= 3, 'Expected >= 3 changelog bullets for v3.5.1');
  bullets.forEach(b => {
    const words = b.replace(/^-+\s*/, '').trim().split(/\s+/).filter(Boolean);
    assert(words.length <= 10, `Changelog bullet exceeds 10 words (${words.length}): ${b}`);
  });

  // Ensure key functions & UI hooks exist in main.js
  assert(mainJs.includes('window.normalizeShowdownEventKey ='), 'Missing normalizeShowdownEventKey');
  assert(mainJs.includes('window.parseShowdownEventEndDate ='), 'Missing parseShowdownEventEndDate');
  assert(mainJs.includes('window.computeShowdownMissedDaysMap ='), 'Missing computeShowdownMissedDaysMap');
  assert(mainJs.includes('window.syncShowdownAttendanceToLifetimeStats ='), 'Missing syncShowdownAttendanceToLifetimeStats');
  assert(mainJs.includes('window.triggerShowdownAttendanceSync ='), 'Missing triggerShowdownAttendanceSync');
  assert(mainJs.includes('id="btnSyncSdAttendance"'), 'Missing #btnSyncSdAttendance button');
  assert(mainJs.includes('id="sdAttendanceSyncBadge"'), 'Missing #sdAttendanceSyncBadge pill');
  assert(mainJs.includes("source: 'archive_and_reset'"), 'Stage 2 reset must call syncShowdownAttendanceToLifetimeStats');
  console.log('   PASS: Versions, <=10-word changelog, and main.js hooks verified.');
  return mainJs;
}

async function runUnitTests(mainJs) {
  console.log('2) Unit Tests: Exclusions, previousNames, Fairness Guard & Idempotent Delta Sync...');
  const startIdx = mainJs.indexOf('window.normalizeShowdownEventKey =');
  const endIdx = mainJs.indexOf('window.showResetAndArchiveEventModal = async', startIdx);
  assert(startIdx !== -1 && endIdx !== -1, 'Could not slice Showdown attendance functions from main.js');
  const slice = mainJs.slice(startIdx, endIdx);

  // Build in-memory Firebase mock
  const dbStore = {
    roster_live: {
      BrianDCox: { gameId: '318843189', name: 'BrianDCox', chiefName: 'BrianDCox', status: 'active', membershipStatus: 'active', joinedDate: '2024-11-18' },
      RenamedHero: { gameId: '500000001', name: 'RenamedHero', chiefName: 'RenamedHero', status: 'active', previousNames: ['OldHeroName'] },
      DictPrevHero: { gameId: '500000002', name: 'DictPrevHero', chiefName: 'DictPrevHero', status: 'active', previousNames: { p1: 'LegacyDictName' } },
      UnicodeHero: { gameId: '319728219', name: '和平與戰爭', chiefName: '和平與戰爭', status: 'active', joinedDate: '7/22/2026' },
      PAUL: { gameId: '432664968', name: 'PAUL', chiefName: 'PAUL', status: 'active', joinedDate: '2026-12-19' },
      GateKeeper: { gameId: '861818874', name: 'GateKeeper', chiefName: 'GateKeeper', status: 'active' },
      wosrewards: { gameId: '264551456', name: 'wosrewards', chiefName: 'wosrewards', status: 'active' },
      Sleeper: { gameId: '600000001', name: 'Sleeper', status: 'sleeping' },
      Leaver: { gameId: '600000002', name: 'Leaver', membershipStatus: 'left' },
      BannedOne: { gameId: '600000003', name: 'BannedOne', membershipStatus: 'banned' },
      KickedOne: { gameId: '600000004', name: 'KickedOne', status: 'kicked' },
      InactiveOne: { gameId: '600000005', name: 'InactiveOne', status: 'inactive' },
      NoShowActive: { gameId: '700000001', name: 'NoShowActive', status: 'active', joinedDate: '2026-01-01' }
    },
    player_event_stats: {
      '318843189': {
        gameId: '318843189', name: 'BrianDCox',
        doneShowdown: 0, missedShowdown: 0,
        doneChampionship: 2, missedChampionship: 0,
        doneMercenary: 2, missedMercenary: 0,
        donePolarTerrors: 10, missedPolarTerrors: 0,
        doneBearTrap: 2, missedBearTrap: 0,
        totalDone: 16, totalMisses: 0, totalTracked: 16, totalCyclesTracked: 16
      }
    },
    showdown_meta: {
      eventDate: '12/7-12/13',
      attendance_synced: {}
    },
    showdown_live: {}
  };

  const getPath = (p) => {
    const parts = String(p).split('/').filter(Boolean);
    let cur = dbStore;
    for (const part of parts) {
      if (cur && typeof cur === 'object' && part in cur) cur = cur[part];
      else return null;
    }
    return cur === undefined ? null : JSON.parse(JSON.stringify(cur));
  };
  const setPath = (p, val) => {
    const parts = String(p).split('/').filter(Boolean);
    let cur = dbStore;
    for (let i = 0; i < parts.length - 1; i++) {
      if (!cur[parts[i]] || typeof cur[parts[i]] !== 'object') cur[parts[i]] = {};
      cur = cur[parts[i]];
    }
    cur[parts[parts.length - 1]] = JSON.parse(JSON.stringify(val));
  };

  const badgeEl = {
    textContent: '',
    classes: new Set(),
    classList: {
      add(...cs) { cs.forEach(c => badgeEl.classes.add(c)); },
      remove(...cs) { cs.forEach(c => badgeEl.classes.delete(c)); },
      contains(c) { return badgeEl.classes.has(c); }
    }
  };
  const toasts = [];
  const sandbox = {
    Date, Math, Number, String, Array, Object, Set, RegExp, Promise, console, JSON,
    db: {},
    ref: (_db, p) => ({ path: p }),
    get: async (r) => {
      const v = getPath(r.path);
      return { exists: () => v !== null, val: () => v };
    },
    set: async (r, v) => { setPath(r.path, v); },
    document: {
      getElementById: (id) => (id === 'sdAttendanceSyncBadge' ? badgeEl : null)
    },
    window: {}
  };
  sandbox.window = sandbox;
  sandbox.window.cleanChiefName = (n) => String(n || '').replace(/\s+/g, ' ').trim();
  sandbox.window.resolveChiefName = (n, _gid, k, cn) => String(cn || n || k || '').trim();
  sandbox.window.isBotAccount = (n) => /^(gatekeeper|wosrewards)$/i.test(String(n || '').trim());
  sandbox.window.shouldIncludeMemberInEvents = () => true;
  sandbox.window.fetchRoster = async () => getPath('roster_live');
  sandbox.window.getRegisteredAltSets = async () => null;
  sandbox.window.sanitizeStatsObject = (o) => o;
  sandbox.window.recomputePlayerEventTotals = (ps) => {
    ps.totalDone = (Number(ps.doneShowdown) || 0) + (Number(ps.doneChampionship) || 0) + (Number(ps.doneMercenary) || 0) + (Number(ps.donePolarTerrors) || 0) + (Number(ps.doneBearTrap) || 0);
    ps.totalMisses = (Number(ps.missedShowdown) || 0) + (Number(ps.missedChampionship) || 0) + (Number(ps.missedMercenary) || 0) + (Number(ps.missedPolarTerrors) || 0) + (Number(ps.missedBearTrap) || 0);
    ps.totalTracked = ps.totalDone + ps.totalMisses;
    return ps;
  };
  sandbox.window.showToast = (msg, type) => toasts.push({ msg, type });

  vm.runInNewContext(slice, sandbox);

  // Event key normalization
  assert.strictEqual(sandbox.window.normalizeShowdownEventKey('12/7-12/13'), '12_7_12_13');
  assert.strictEqual(sandbox.window.normalizeShowdownEventKey('1/4 - 1/10'), '1_4_1_10');
  assert(/^week_\d{4}_\d{2}_\d{2}$/.test(sandbox.window.normalizeShowdownEventKey('')), 'Empty eventDate must fallback to week key');

  // Event end date parsing (with Dec->Jan rollover!)
  assert.strictEqual(sandbox.window.parseShowdownEventEndDate('12/7-12/13', new Date('2026-12-31T00:00:00Z')), '2026-12-13');
  assert.strictEqual(sandbox.window.parseShowdownEventEndDate('12/28-1/3', new Date('2026-12-31T00:00:00Z')), '2027-01-03');
  assert.strictEqual(sandbox.window.parseShowdownEventEndDate('2026-12-07 to 2026-12-13'), '2026-12-13');

  // Day 2 scores
  const day2Players = [
    { name: 'BrianDCox', d1: 1000, d2: 2000, d3: 0, d4: 0, d5: 0, d6: 0, total: 3000 },
    { name: 'OldHeroName', d1: 500, d2: 0, d3: 0, d4: 0, d5: 0, d6: 0, total: 500 },
    { name: 'LegacyDictName', d1: 0, d2: 800, d3: 0, d4: 0, d5: 0, d6: 0, total: 800 },
    { name: '和平與戰爭', d1: 900, d2: 900, d3: 0, d4: 0, d5: 0, d6: 0, total: 1800 }
  ];

  // computeShowdownMissedDaysMap checks
  const map2 = sandbox.window.computeShowdownMissedDaysMap(day2Players, dbStore.roster_live, null, { eventEndDate: '2026-12-13' });
  assert.deepStrictEqual(Array.from(map2.activeDays), [1, 2]);
  assert.strictEqual(Object.keys(map2.byGid).length, 5, 'Only 5 eligible active chiefs expected');
  assert(!('432664968' in map2.byGid), 'PAUL (joined 2026-12-19) must be skipped');
  assert(!('861818874' in map2.byGid), 'GateKeeper must be excluded');
  assert(!('264551456' in map2.byGid), 'wosrewards must be excluded');
  assert(!('600000001' in map2.byGid), 'sleeping member must be excluded');
  assert(!('600000002' in map2.byGid), 'left member must be excluded');
  assert(!('600000003' in map2.byGid), 'banned member must be excluded');
  assert(!('600000004' in map2.byGid), 'kicked member must be excluded');
  assert(!('600000005' in map2.byGid), 'inactive member must be excluded');
  assert.deepStrictEqual(map2.byGid['318843189'].doneDays, 2);
  assert.deepStrictEqual(map2.byGid['318843189'].missedDays, 0);
  assert.deepStrictEqual(map2.byGid['500000001'].doneDays, 1, 'previousNames array match failed');
  assert.deepStrictEqual(map2.byGid['500000001'].missedDays, 1);
  assert.deepStrictEqual(map2.byGid['500000002'].doneDays, 1, 'previousNames dict match failed');
  assert.deepStrictEqual(map2.byGid['319728219'].doneDays, 2, 'Unicode name match failed');
  assert.deepStrictEqual(map2.byGid['700000001'].doneDays, 0);
  assert.deepStrictEqual(map2.byGid['700000001'].missedDays, 2);
  console.log('   PASS: Exclusions, previousNames (array+dict), Unicode, and joinedDate fairness guard verified.');

  // Idempotent Sync Cycle 1: Day 2
  const r1 = await sandbox.window.syncShowdownAttendanceToLifetimeStats({ livePlayers: day2Players, eventDate: '12/7-12/13', source: 'midweek_day2' });
  assert.strictEqual(r1.deltaApplied, true);
  assert.strictEqual(r1.activeDaysCount, 2);
  assert.strictEqual(r1.eventKey, '12_7_12_13');
  assert.strictEqual(dbStore.player_event_stats['318843189'].doneShowdown, 2);
  assert.strictEqual(dbStore.player_event_stats['318843189'].missedShowdown, 0);
  assert.strictEqual(dbStore.player_event_stats['318843189'].totalTracked, 18);
  assert.strictEqual(badgeEl.textContent, '📊 Att: 2/6 Synced');

  // Idempotent Sync Cycle 2: Re-run IDENTICAL Day 2 -> delta 0!
  const r2 = await sandbox.window.syncShowdownAttendanceToLifetimeStats({ livePlayers: day2Players, eventDate: '12/7-12/13', source: 'repeat_day2' });
  assert.strictEqual(r2.deltaApplied, false, 'Repeat sync on identical scores MUST have deltaApplied=false');
  assert.strictEqual(dbStore.player_event_stats['318843189'].doneShowdown, 2, 'No double-count on repeat Day 2');
  assert.strictEqual(dbStore.player_event_stats['500000001'].doneShowdown, 1);
  assert.strictEqual(dbStore.player_event_stats['500000001'].missedShowdown, 1);

  // Idempotent Sync Cycle 3: Full Day 6 -> adds ONLY the new 4 days!
  const day6Players = [
    { name: 'BrianDCox', d1: 1000, d2: 2000, d3: 3000, d4: 4000, d5: 5000, d6: 6000, total: 21000 },
    { name: 'OldHeroName', d1: 500, d2: 0, d3: 500, d4: 0, d5: 500, d6: 0, total: 1500 },
    { name: 'LegacyDictName', d1: 0, d2: 800, d3: 800, d4: 800, d5: 800, d6: 800, total: 4000 },
    { name: '和平與戰爭', d1: 900, d2: 900, d3: 900, d4: 900, d5: 900, d6: 900, total: 5400 }
  ];
  const r3 = await sandbox.window.syncShowdownAttendanceToLifetimeStats({ livePlayers: day6Players, eventDate: '12/7-12/13', source: 'archive_and_reset' });
  assert.strictEqual(r3.deltaApplied, true);
  assert.strictEqual(r3.activeDaysCount, 6);
  assert.strictEqual(dbStore.player_event_stats['318843189'].doneShowdown, 6);
  assert.strictEqual(dbStore.player_event_stats['318843189'].missedShowdown, 0);
  assert.strictEqual(dbStore.player_event_stats['318843189'].doneShowdown + dbStore.player_event_stats['318843189'].missedShowdown, 6, 'Day2->Day6 MUST sum to 6, never 8 or 12!');
  assert.strictEqual(dbStore.player_event_stats['318843189'].totalDone, 22);
  assert.strictEqual(dbStore.player_event_stats['318843189'].totalTracked, 22);
  assert.strictEqual(dbStore.player_event_stats['500000001'].doneShowdown, 3);
  assert.strictEqual(dbStore.player_event_stats['500000001'].missedShowdown, 3);
  assert.strictEqual(dbStore.player_event_stats['500000001'].doneShowdown + dbStore.player_event_stats['500000001'].missedShowdown, 6);
  assert.strictEqual(dbStore.player_event_stats['500000002'].doneShowdown, 5);
  assert.strictEqual(dbStore.player_event_stats['500000002'].missedShowdown, 1);
  assert(!('432664968' in dbStore.player_event_stats), 'PAUL must never be written to stats for 12/7-12/13');
  assert.strictEqual(dbStore.showdown_meta.attendance_synced['12_7_12_13'].syncedDaysCount, 6);
  assert.strictEqual(badgeEl.textContent, '📊 Att: 6/6 Synced');
  console.log('   PASS: Day 2 -> repeat Day 2 (delta 0) -> Day 6 sums strictly to 6 (zero double-counting).');
}

async function runHeadlessDomTest() {
  console.log('3) Real Headless Chrome DOM & Responsive Overflow Verification...');
  if (!puppeteer || !chromePath) {
    throw new Error('puppeteer-core or Chrome executable not found!');
  }

  const mimeTypes = {
    '.html': 'text/html; charset=utf-8',
    '.js': 'application/javascript; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.png': 'image/png',
    '.svg': 'image/svg+xml',
    '.ico': 'image/x-icon'
  };
  const server = http.createServer((req, res) => {
    const cleanUrl = (req.url || '/').split('?')[0];
    let filePath = path.join(DIST_DIR, cleanUrl === '/' ? 'index.html' : cleanUrl);
    if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
      filePath = path.join(DIST_DIR, 'index.html');
    }
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, { 'Content-Type': mimeTypes[ext] || 'application/octet-stream' });
    fs.createReadStream(filePath).pipe(res);
  });
  await new Promise(resolve => server.listen(PORT, '127.0.0.1', resolve));

  const browser = await puppeteer.launch({
    executablePath: chromePath,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage']
  });

  try {
    const page = await browser.newPage();
    const consoleErrors = [];
    const pageErrors = [];
    const localHttpErrors = [];

    page.on('console', msg => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', err => pageErrors.push(String(err)));
    page.on('response', res => {
      if (res.url().startsWith(`http://127.0.0.1:${PORT}`) && res.status() >= 400) {
        localHttpErrors.push(`${res.status()} ${res.url()}`);
      }
    });

    await page.setViewport({ width: 1280, height: 800 });
    await page.goto(`http://127.0.0.1:${PORT}/`, { waitUntil: 'domcontentloaded', timeout: 20000 });
    await page.waitForFunction(() => typeof window.syncShowdownAttendanceToLifetimeStats === 'function', { timeout: 15000 });

    // Confirm all new v3.5.1 functions are exposed on window in the real bundled dist/ app
    const globals = await page.evaluate(() => ({
      ver: document.getElementById('versionBadge')?.textContent?.trim(),
      hasNorm: typeof window.normalizeShowdownEventKey === 'function',
      hasEnd: typeof window.parseShowdownEventEndDate === 'function',
      hasMap: typeof window.computeShowdownMissedDaysMap === 'function',
      hasSync: typeof window.syncShowdownAttendanceToLifetimeStats === 'function',
      hasTrigger: typeof window.triggerShowdownAttendanceSync === 'function',
      hasBadgeFn: typeof window.updateSdAttendanceSyncBadge === 'function'
    }));
    assert.strictEqual(globals.ver, 'v3.5.1', `Expected #versionBadge v3.5.1, got ${globals.ver}`);
    assert(globals.hasNorm && globals.hasEnd && globals.hasMap && globals.hasSync && globals.hasTrigger && globals.hasBadgeFn, `Missing window bindings in dist bundle: ${JSON.stringify(globals)}`);

    // Render authentic Showdown Admin toolbar markup using app stylesheets and verify button + badge mutation + overflow
    await page.evaluate(() => {
      const root = document.createElement('div');
      root.id = 'v351TestShell';
      root.innerHTML = `
        <div class="wos-admin-shell sd-admin-page">
          <div class="wos-admin-header">
            <div class="wos-admin-header__left">
              <button type="button" class="wos-admin-back" aria-label="Back to Admin">⬅️</button>
              <h2 class="wos-admin-title">⚔️ Showdown Admin</h2>
            </div>
            <div class="wos-admin-header__right">
              <span id="sdAdminHeaderDateBadge" class="wos-pill is-accent">12/7-12/13</span>
              <button type="button" id="btnSdAdminToolsToggle" class="wos-admin-tools-btn">⋯</button>
              <div id="sdAdminToolsMenu" class="wos-admin-tools-menu sd-admin-tools-menu" role="menu">
                <button type="button" class="wos-admin-tools-item" role="menuitem">📋 Missed Days Report</button>
                <button type="button" class="wos-admin-tools-item" role="menuitem" onclick="window.triggerShowdownAttendanceSync(this)">📊 Sync Attendance</button>
              </div>
            </div>
          </div>
          <div class="wos-admin-body">
            <div class="wos-chip-bar sd-admin-toolbar" style="margin-bottom:10px;">
              <button type="button" class="wos-chip">📋 Missed Days</button>
              <button type="button" id="btnSyncSdAttendance" class="wos-chip" onclick="window.triggerShowdownAttendanceSync(this)">📊 Sync Attendance</button>
              <button type="button" class="wos-chip">📂 Vault</button>
              <button type="button" class="wos-chip">📢 Post Hub</button>
              <span id="sdAttendanceSyncBadge" class="sd-bothub-status-pill">📊 Att: Ready</span>
              <span id="sdBotHubAutoSyncStatus" class="sd-bothub-status-pill is-synced">✅ BotHub Synced</span>
            </div>
          </div>
        </div>
      `;
      document.body.innerHTML = '';
      document.body.appendChild(root);
      document.body.classList.add('event-admin-active');

      // Mock admin user + sync function result to test real click handler DOM mutation
      window.currentUser = { name: 'BrianDCox', isAdmin: true, role: 'R5' };
      window.isAdminUser = () => true;
      window.syncShowdownAttendanceToLifetimeStats = async () => {
        window.updateSdAttendanceSyncBadge(6);
        return { syncedCount: 21, activeDaysCount: 6, eventKey: '12_7_12_13', deltaApplied: true };
      };
    });

    const initialBadge = await page.$eval('#sdAttendanceSyncBadge', el => el.textContent.trim());
    assert.strictEqual(initialBadge, '📊 Att: Ready');
    await page.click('#btnSyncSdAttendance');
    await page.waitForFunction(() => document.getElementById('sdAttendanceSyncBadge')?.textContent?.includes('6/6 Synced'), { timeout: 3000 });
    const afterBadge = await page.$eval('#sdAttendanceSyncBadge', el => ({
      text: el.textContent.trim(),
      synced: el.classList.contains('is-synced')
    }));
    assert.strictEqual(afterBadge.text, '📊 Att: 6/6 Synced');
    assert.strictEqual(afterBadge.synced, true);
    console.log('   PASS: #btnSyncSdAttendance click mutated #sdAttendanceSyncBadge to "📊 Att: 6/6 Synced" (.is-synced).');

    for (const vp of [{ w: 375, h: 667, n: '375px' }, { w: 768, h: 1024, n: '768px' }, { w: 1280, h: 800, n: '1280px' }]) {
      await page.setViewport({ width: vp.w, height: vp.h });
      await new Promise(r => setTimeout(r, 120));
      const overflowPx = await page.evaluate(() => Math.max(0, document.documentElement.scrollWidth - window.innerWidth));
      assert.strictEqual(overflowPx, 0, `Horizontal overflow ${overflowPx}px at ${vp.n}`);
    }
    console.log('   PASS: 0px horizontal overflow verified at 375px, 768px, and 1280px.');

    const fatalConsole = consoleErrors.filter(e => !e.includes('favicon') && !e.includes('net::ERR_') && !e.includes('Firebase') && !e.includes('403') && !e.includes('fonts.googleapis'));
    assert.strictEqual(pageErrors.length, 0, `Page errors: ${pageErrors.join('; ')}`);
    assert.strictEqual(localHttpErrors.length, 0, `Local HTTP errors: ${localHttpErrors.join('; ')}`);
    assert.strictEqual(fatalConsole.length, 0, `Console errors: ${fatalConsole.join('; ')}`);
    console.log('   PASS: 0 console errors, 0 page errors, 0 local HTTP errors.');
  } finally {
    await browser.close();
    await new Promise(r => server.close(r));
  }
}

(async () => {
  try {
    const mainJs = runStaticChecks();
    await runUnitTests(mainJs);
    await runHeadlessDomTest();
    console.log('\n🎉 ALL v3.5.1 SHOWDOWN ATTENDANCE SYNC TESTS PASSED (100%)!\n');
    process.exit(0);
  } catch (err) {
    console.error('\n❌ v3.5.1 TEST FAILURE:', err);
    process.exit(1);
  }
})();
