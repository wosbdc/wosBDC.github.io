// tools/test_v3486_unified_scheduler_headless.cjs
const http = require('http');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');

const PORT = 8136;
const DIST_DIR = path.resolve(__dirname, '..', 'dist');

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

function runStaticAndUnitTests() {
  console.log('📦 Starting Static & Unit Verification for v3.4.86 Unified Scheduler...');
  const mainJs = fs.readFileSync(path.resolve(__dirname, '..', 'main.js'), 'utf8');
  const pkg = JSON.parse(fs.readFileSync(path.resolve(__dirname, '..', 'package.json'), 'utf8'));
  const ver = JSON.parse(fs.readFileSync(path.resolve(__dirname, '..', 'version.json'), 'utf8'));
  assert.strictEqual(pkg.version, ver.version, 'package.json and version.json must match');
  const [maj, min, pat] = String(pkg.version).split('.').map(Number);
  assert(maj > 3 || (maj === 3 && (min > 4 || (min === 4 && pat >= 86))), `Expected version >= 3.4.86, got ${pkg.version}`);
  assert(mainJs.includes('window.parseBulkHolidayLines ='), 'Missing parseBulkHolidayLines');
  assert(mainJs.includes('window.identifyOutdatedCatalogItems ='), 'Missing identifyOutdatedCatalogItems');
  assert(!mainJs.includes('id="schTabBtnTimed"'), 'Legacy duplicate timed tab must be retired');
  assert(!mainJs.includes('id="schTabBtnCats"'), 'Legacy undated category lists tab must be retired');
  assert(mainJs.includes("dot: '#a855f7'") && mainJs.includes("dots.push('#a855f7')"), 'Sign-Ups must use Violet #a855f7');
  assert(mainJs.includes('dots.slice(0, 5)'), 'Must allow all 5 category dots');

  const pStart = mainJs.indexOf('window.parseBulkHolidayLines =');
  const pEnd = mainJs.indexOf('window.openScheduleEditorModal = async', pStart);
  assert(pStart !== -1 && pEnd !== -1, 'Could not extract v3.4.86 helper functions');

  const sandbox = {
    window: {},
    Date, Math, Number, parseInt, String, Array, Object, Set, RegExp, console
  };
  sandbox.window = sandbox;
  sandbox.window.getLocalTodayIsoStr = () => '2026-12-24';
  vm.runInNewContext(mainJs.slice(pStart, pEnd), sandbox);

  const parsed = sandbox.window.parseBulkHolidayLines(
    [
      'Christmas Wish Tree',
      'Winter Festival Bazaar',
      "Santa's Gift Workshop | 12/25 - 12/29",
      "New Year's Countdown | 12/30 - 01/02",
      'christmas wish tree',
      'Single Day Special | 12/27'
    ].join('\n'),
    '2026-12-24',
    '2026-12-31',
    2026
  );
  assert.strictEqual(parsed.length, 5, `Expected 5 deduped entries, got ${parsed.length}`);
  assert.strictEqual(parsed[0].startDate, '2026-12-24');
  assert.strictEqual(parsed[0].endDate, '2026-12-31');
  assert.strictEqual(parsed[0].dayCount, 8);
  assert.strictEqual(parsed[0].isCustomDates, false);
  assert.strictEqual(parsed[2].startDate, '2026-12-25');
  assert.strictEqual(parsed[2].endDate, '2026-12-29');
  assert.strictEqual(parsed[2].dayCount, 5);
  assert.strictEqual(parsed[2].isCustomDates, true);
  assert.strictEqual(parsed[3].startDate, '2026-12-30');
  assert.strictEqual(parsed[3].endDate, '2027-01-02', 'Dec->Jan rollover must bump end year to 2027');
  assert.strictEqual(parsed[3].dayCount, 4);
  assert.strictEqual(parsed[4].startDate, '2026-12-27');
  assert.strictEqual(parsed[4].endDate, '2026-12-27');
  console.log('  ✅ parseBulkHolidayLines (default, custom, year rollover, single-day, dedup) passed');

  const out = sandbox.window.identifyOutdatedCatalogItems([
    { row: 4, section: 'timed', title: 'Castle Battle', startDate: '2026-12-19', endDate: '2026-12-19', repeatDays: 0 },
    { row: 13, section: 'timed', title: 'Fortress', startDate: '', endDate: '', repeatDays: 0 },
    { row: 21, section: 'timed', title: 'testing', startDate: '', endDate: '', repeatDays: 0 },
    { row: 66, section: 'holidays', title: 'Easter Egg Wonderland', startDate: '', endDate: '', repeatDays: 0 },
    { row: 7, section: 'timed', title: 'Bear Trap #1', startDate: '2026-12-24', endDate: '2026-12-24', repeatDays: 2 },
    { row: 10, section: 'timed', title: 'Bear Trap #1', startDate: '2026-10-27', endDate: '2026-10-27', repeatDays: 0 }
  ], '2026-12-24');
  assert.deepStrictEqual(Array.from(out.recommended, x => x.row).sort((a, b) => a - b), [10, 21, 66]);
  assert.deepStrictEqual(Array.from(out.optionalReview, x => x.row).sort((a, b) => a - b), [4, 13]);
  console.log('  ✅ identifyOutdatedCatalogItems protects core staples & flags junk/stale/dups');
}

async function runHeadless() {
  if (!puppeteer || !chromePath) {
    console.warn('⚠️ Puppeteer/Chrome unavailable, skipping headless test.');
    return;
  }
  console.log('\n🚀 Starting Headless Chrome Verification for v3.4.86 Unified Scheduler...');
  const server = http.createServer((req, res) => {
    let fp = path.join(DIST_DIR, req.url === '/' ? 'index.html' : req.url.split('?')[0]);
    if (!fs.existsSync(fp)) fp = path.join(DIST_DIR, 'index.html');
    const ext = path.extname(fp);
    const mime = { '.js': 'application/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml' };
    res.writeHead(200, { 'Content-Type': mime[ext] || 'text/html' });
    res.end(fs.readFileSync(fp));
  });
  await new Promise(r => server.listen(PORT, r));
  const browser = await puppeteer.launch({
    executablePath: chromePath,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu']
  });
  const page = await browser.newPage();
  const errors = [];
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', e => errors.push(e.message));

  try {
    await page.setViewport({ width: 1280, height: 860 });
    await page.goto(`http://127.0.0.1:${PORT}`, { waitUntil: 'domcontentloaded', timeout: 15000 });

    await page.evaluate(() => {
      const mockUser = { name: 'BrianDCox', username: 'BrianDCox', rank: 'R5', role: 'admin', gameId: '318843189', uid: 'IM03MidriobQzNlY1uLwgAwEPiV2' };
      window.currentUser = mockUser;
      localStorage.setItem('currentUser', JSON.stringify(mockUser));
      localStorage.setItem('scheduleView', 'today');
      const todayIso = window.getLocalTodayIsoStr();
      const plus1 = (() => { const d = new Date(); d.setDate(d.getDate() + 1); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; })();
      window.liveData = { schedule: [[''], [''], [new Date().toISOString()]], 'Schedule data': [['Title']], 'WhiteOut Survival': [['Schedule']] };
      window._testCatalogStore = [
        { id: 'rew_row_4', row: 4, section: 'timed', sectionLabel: 'Timed Events', title: 'Castle Battle', startDate: '2026-12-19', endDate: '2026-12-19', startUtc: '12:00', endUtc: '17:00', status: 'expired', repeatDays: 0 },
        { id: 'rew_row_7', row: 7, section: 'timed', sectionLabel: 'Timed Events', title: 'Bear Trap #1', startDate: todayIso, endDate: plus1, startUtc: '16:00', endUtc: '16:30', status: 'active', repeatDays: 1 },
        { id: 'rew_row_21', row: 21, section: 'timed', sectionLabel: 'Timed Events', title: 'testing', startDate: '', endDate: '', startUtc: '00:00', endUtc: '00:00', status: 'nodates', repeatDays: 0 },
        { id: 'rew_row_29', row: 29, section: 'rewards', sectionLabel: 'Rewards Events', title: 'Hero Rally', startDate: todayIso, endDate: plus1, startUtc: '00:00', endUtc: '24:00', status: 'active', repeatDays: 0 },
        { id: 'rew_row_55', row: 55, section: 'signups', sectionLabel: 'Signups', title: 'Alliance Championship Sign-ups', startDate: todayIso, endDate: plus1, startUtc: '00:00', endUtc: '24:00', status: 'active', repeatDays: 0 },
        { id: 'rew_row_66', row: 66, section: 'holidays', sectionLabel: 'Holidays', title: 'Easter Egg Wonderland', startDate: '', endDate: '', startUtc: '00:00', endUtc: '24:00', status: 'nodates', repeatDays: 0 }
      ];
      window._cachedScheduleLive = window.computeScheduleLiveFromRewardsCatalog(window._testCatalogStore, {
        serverUpdates: [{ id: 'su_1', title: 'Server Patch', date: plus1, utcStart: '12:00', utcEnd: '14:00', notifyBell: true, notes: '' }]
      });
      window._testSaved = {};
      window.fetchRewardsEditorCatalog = async () => [...window._testCatalogStore];
      window.fetchScheduleLiveData = async () => window._cachedScheduleLive;
      window.saveFirebaseNodeWithFallback = async (nodePath, val) => {
        window._testSaved[nodePath] = val;
        if (nodePath === 'rewards_editor_catalog' && Array.isArray(val.items)) window._testCatalogStore = [...val.items];
        return true;
      };
      const origFetch = window.fetch.bind(window);
      window.fetch = async (url, opts) => {
        if (String(url).includes('script.google.com')) return new Response(JSON.stringify({ ok: true }), { status: 200 });
        return origFetch(url, opts);
      };
    });

    await page.evaluate(async () => { await window.views.schedule(); });
    await page.waitForSelector('#btnOpenRewardsEditor', { timeout: 8000 });
    await page.click('#btnOpenRewardsEditor');
    await page.waitForSelector('#scheduleEditorModal', { timeout: 5000 });

    // 1. Assert strictly 2 tabs
    const tabsCheck = await page.evaluate(() => ({
      hasSearch: !!document.getElementById('schTabBtnSearch'),
      hasSu: !!document.getElementById('schTabBtnServerUpdates'),
      hasTimed: !!document.getElementById('schTabBtnTimed'),
      hasCats: !!document.getElementById('schTabBtnCats')
    }));
    assert.deepStrictEqual(tabsCheck, { hasSearch: true, hasSu: true, hasTimed: false, hasCats: false }, JSON.stringify(tabsCheck));
    console.log('  ✅ Unified 2-tab bar verified (zero legacy timed/cats tabs)');

    // 2. Bulk Add Holidays flow with stale Easter cleanup
    await page.click('#schOpenBulkHolidaysBtn');
    await page.waitForSelector('#schBulkHolidaysModal', { timeout: 3000 });
    await page.evaluate(() => {
      const ta = document.getElementById('schBulkLinesInput');
      ta.value = "Christmas Wish Tree\nWinter Festival Bazaar\nSanta's Gift Workshop | 12/25 - 12/29\nNew Year's Countdown | 12/30 - 01/02";
      ta.dispatchEvent(new Event('input', { bubbles: true }));
    });
    const prevCount = await page.$$eval('.sch-bulk-remove-line', els => els.length);
    assert.strictEqual(prevCount, 4, `Expected 4 live preview cards, got ${prevCount}`);
    const clearChecked = await page.$eval('#schBulkClearStaleHolidays', el => el.checked);
    assert.strictEqual(clearChecked, true, 'Stale holiday cleanup must default checked');
    await page.click('#schBulkSaveAllBtn');
    await page.waitForFunction(() => !document.getElementById('schBulkHolidaysModal'), { timeout: 4000 });
    const afterBulk = await page.evaluate(() => ({
      titles: window._testCatalogStore.map(i => i.title),
      schedText: document.getElementById('schedule-content')?.textContent || ''
    }));
    assert(!afterBulk.titles.includes('Easter Egg Wonderland'), 'Stale Easter holiday must be purged');
    assert(afterBulk.titles.includes('Christmas Wish Tree') && afterBulk.titles.includes("Santa's Gift Workshop"), 'Bulk holidays must be saved');
    assert(afterBulk.schedText.includes('Christmas Wish Tree'), 'Active holiday must render in Today Overview');
    console.log('  ✅ Bulk Add Holidays modal + stale cleanup + Today Overview render verified');

    // 3. Clean Outdated checklist flow (testing pre-checked, Castle Battle protected!)
    await page.click('#schOpenCleanOutdatedBtn');
    await page.waitForSelector('#schCleanOutdatedModal', { timeout: 3000 });
    const cbState = await page.evaluate(() => ({
      testingChecked: document.querySelector('.sch-clean-item-cb[data-row="21"]')?.checked,
      castleChecked: document.querySelector('.sch-clean-item-cb[data-row="4"]')?.checked
    }));
    assert.strictEqual(cbState.testingChecked, true, 'testing junk row must be pre-checked');
    assert.strictEqual(cbState.castleChecked, false, 'Core Castle Battle must start unchecked');
    await page.click('#schCleanConfirmBtn');
    await page.waitForFunction(() => !document.getElementById('schCleanOutdatedModal'), { timeout: 4000 });
    const afterClean = await page.evaluate(() => window._testCatalogStore.map(i => i.title));
    assert(!afterClean.includes('testing'), 'testing row must be deleted');
    assert(afterClean.includes('Castle Battle'), 'Castle Battle must stay protected');
    console.log('  ✅ Clean Outdated checklist verified (testing removed, Castle Battle kept)');

    // 4. Server Updates tab toggleable Add form (clear transient toast overlay first)
    await page.evaluate(() => { const tc = document.getElementById('toast-container'); if (tc) tc.innerHTML = ''; });
    await page.click('#schTabBtnServerUpdates');
    assert.strictEqual(await page.$('#suAddFormCard'), null, 'Add Server Update form must start collapsed');
    await page.click('#schToggleAddSuBtn');
    await page.waitForSelector('#suAddFormCard', { timeout: 3000 });
    await page.click('#schToggleAddSuBtn');
    assert.strictEqual(await page.$('#suAddFormCard'), null, 'Cancel must collapse Add Server Update form');
    console.log('  ✅ Server Updates tab collapsible Add form verified');

    // 5. Responsive layout checks with modal open
    for (const vp of [{ w: 375, h: 667, n: 'Mobile 375px' }, { w: 768, h: 1024, n: 'Tablet 768px' }, { w: 1280, h: 800, n: 'Desktop 1280px' }]) {
      await page.setViewport({ width: vp.w, height: vp.h });
      await new Promise(r => setTimeout(r, 120));
      const ov = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
      assert(!ov, `Horizontal overflow on ${vp.n}`);
    }
    await page.click('#schModalCloseBtn');

    // 6. Calendar View (Day Strip + Timeline): Violet Sign-Ups, 5 Dots, Holiday Summary & End Badges
    await page.evaluate(() => { window.switchScheduleTab('calendar'); });
    await new Promise(r => setTimeout(r, 200));
    const stripCheck = await page.evaluate(() => {
      const todayPill = document.querySelector('.cal-day-pill[data-cal-day-idx="1"]');
      const dots = todayPill ? Array.from(todayPill.querySelectorAll('.cal-dot')).map(d => d.style.background) : [];
      const summary = document.querySelector('.cal-day-panel.is-active .cal-day-summary-pill')?.textContent || '';
      const activeText = document.querySelector('.cal-day-panel.is-active')?.textContent || '';
      const hasVioletDot = dots.some(c => c.includes('168, 85, 247') || c.toLowerCase().includes('#a855f7'));
      const hasTealDot = dots.some(c => c.includes('20, 184, 166') || c.toLowerCase().includes('#14b8a6'));
      const endBadges = document.querySelectorAll('.cal-day-panel.is-active .cal-hol-end-badge').length;
      return { dotCount: dots.length, hasVioletDot, hasTealDot, summary, activeText, endBadges };
    });
    assert.strictEqual(stripCheck.dotCount, 5, `Expected all 5 category dots on Today, got ${stripCheck.dotCount}`);
    assert(stripCheck.hasVioletDot && !stripCheck.hasTealDot, `Sign-Ups dot must be Violet #a855f7 (not teal): ${JSON.stringify(stripCheck)}`);
    assert(stripCheck.summary.includes('Holiday'), `Summary pill must include Holidays: ${stripCheck.summary}`);
    assert(stripCheck.endBadges >= 1, 'Holiday chips must display Ends MMM DD badge');
    assert(!stripCheck.activeText.includes('All Day (UTC)'), 'Must NOT show inline All Day (UTC)');
    console.log(`  ✅ Day Strip verified: 5 distinct dots, Violet Sign-Ups, "${stripCheck.summary}", ${stripCheck.endBadges} end badges`);

    // Timeline layout check
    await page.evaluate(() => { window.setCalendarLayoutMode('timeline'); });
    await new Promise(r => setTimeout(r, 150));
    const tlCheck = await page.evaluate(() => {
      const txt = document.getElementById('calTimelineView')?.textContent || '';
      const badges = document.querySelectorAll('#calTimelineView .cal-hol-end-badge').length;
      return { hasPurpleDot: txt.includes('🟣'), hasGreenSignupDot: txt.includes('🟢 Alliance Championship'), badges };
    });
    assert(tlCheck.hasPurpleDot && !tlCheck.hasGreenSignupDot, `Timeline Sign-Ups must use 🟣 not 🟢: ${JSON.stringify(tlCheck)}`);
    assert(tlCheck.badges >= 1, 'Timeline Holiday pills must display end-date badge');
    console.log('  ✅ Timeline layout verified: 🟣 Sign-Ups & Holiday end badges');

    const fatal = errors.filter(e => !e.includes('favicon') && !e.includes('Firebase') && !e.includes('403') && !e.includes('net::ERR_') && !e.includes('404'));
    assert.strictEqual(fatal.length, 0, `Fatal console/page errors: ${fatal.join('; ')}`);
    console.log('  ✅ Zero fatal console/page errors verified');
  } finally {
    await browser.close();
    await new Promise(r => server.close(r));
  }
}

(async () => {
  try {
    runStaticAndUnitTests();
    await runHeadless();
    console.log('\n🎉 ALL v3.4.86 UNIFIED SCHEDULER TESTS PASSED (100%)!\n');
    process.exit(0);
  } catch (err) {
    console.error('\n❌ v3.4.86 TEST FAILURE:', err);
    process.exit(1);
  }
})();
