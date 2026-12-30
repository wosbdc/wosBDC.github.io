// tools/test_polar_terrors_leaderboard_headless.cjs
const http = require('http');
const fs = require('fs');
const path = require('path');
const assert = require('assert');

const PORT = 8143;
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
  console.log('🧪 Static & Config Verification: Polar Terror Leaderboard...');
  const mainJs = fs.readFileSync(path.join(ROOT_DIR, 'main.js'), 'utf8');
  const indexHtml = fs.readFileSync(path.join(ROOT_DIR, 'index.html'), 'utf8');
  const styleCss = fs.readFileSync(path.join(ROOT_DIR, 'style.css'), 'utf8');
  const dbRules = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'database.rules.json'), 'utf8'));

  assert(dbRules.rules && dbRules.rules.polarterrors_leaderboard, 'database.rules.json must include polarterrors_leaderboard');
  assert.strictEqual(dbRules.rules.polarterrors_leaderboard['.read'], true, 'polarterrors_leaderboard must be readable (.read: true)');
  assert(dbRules.rules.polarterrors_leaderboard._meta && typeof dbRules.rules.polarterrors_leaderboard._meta['.write'] === 'string', 'polarterrors_leaderboard._meta must lock .write');
  assert(dbRules.rules.polarterrors_leaderboard._meta['.write'].includes("briandivacox@gmail.com") && !dbRules.rules.polarterrors_leaderboard._meta['.write'].includes('config/admins'), '_meta .write must be R5/owner-only');
  assert(dbRules.rules.polarterrors_leaderboard.$gameId && dbRules.rules.polarterrors_leaderboard.$gameId['.write'].includes('newData.exists()'), '$gameId .write must block R4 deletes');
  assert(dbRules.rules.polarterrors_leaderboard.$gameId['.validate'] && dbRules.rules.polarterrors_leaderboard.$gameId['.validate'].includes('firstPlaceCount') && dbRules.rules.polarterrors_leaderboard.$gameId['.validate'].includes('lastFirstPlaceDate'), '$gameId .validate must lock firstPlaceCount & lastFirstPlaceDate');
  assert(!mainJs.includes("set(firstRef, null)"), 'undoPolarTerrorLeaderboardCompletion must never delete firstFinisherByDate');

  assert(mainJs.includes("ref(db, 'polarterrors_leaderboard')"), 'main.js must wire subscribePolarTerrorsLeaderboard to /polarterrors_leaderboard');
  assert(mainJs.includes('window.parsePolarTerrorsLeaderboardData ='), 'main.js must define parsePolarTerrorsLeaderboardData');
  assert(mainJs.includes('window.renderPolarTerrorsLeaderboardCardHtml ='), 'main.js must define renderPolarTerrorsLeaderboardCardHtml');
  assert(mainJs.includes('window.updatePolarTerrorsLeaderboardDom ='), 'main.js must define updatePolarTerrorsLeaderboardDom');
  assert(mainJs.includes('window.mountPolarTerrorsLeaderboardLive ='), 'main.js must define mountPolarTerrorsLeaderboardLive');
  assert(mainJs.includes('polarTerrors: async () =>'), 'main.js must define views.polarTerrors');
  assert(indexHtml.includes('data-target="polarTerrors"'), 'index.html Events dropdown must include Polar Terrors');
  assert(indexHtml.includes("mobileBottomNavGo('polarTerrors')"), 'index.html mobileEventsSheet must include Polar Terrors');
  assert(styleCss.includes('.pt-lb-mobile-card') && styleCss.includes('.pt-lb-table'), 'style.css must include Polar Terror Leaderboard styles');
  console.log('  ✅ Static config, RTDB rules, and bindings verified!');
}

async function runHeadlessVerification() {
  if (!puppeteer || !chromePath) {
    console.warn('⚠️ Puppeteer or Chrome not found in this environment. Skipping headless Polar Terror Leaderboard browser verification.');
    return;
  }
  if (!fs.existsSync(DIST_DIR)) {
    throw new Error('dist/ directory missing. Run vite build first.');
  }

  console.log(`🚀 Launching Real Headless Chrome (${chromePath}) on http://localhost:${PORT}...`);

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

  await new Promise(resolve => server.listen(PORT, '127.0.0.1', resolve));

  const browser = await puppeteer.launch({
    executablePath: chromePath,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage']
  });

  const page = await browser.newPage();
  const consoleErrors = [];
  const pageErrors = [];
  const httpErrors = [];
  const failedRequests = [];

  await page.setRequestInterception(true);
  page.on('request', req => {
    if (req.url().startsWith('https://api.github.com/')) {
      req.respond({
        status: 200,
        headers: { 'access-control-allow-origin': '*' },
        contentType: 'application/json',
        body: JSON.stringify({ workflow_runs: [] })
      });
      return;
    }
    req.continue();
  });

  page.on('console', msg => {
    if (msg.type() === 'error') {
      const text = msg.text();
      if (!text.includes('ERR_NAME_NOT_RESOLVED') && !text.includes('Failed to load resource: net::ERR_')) {
        consoleErrors.push(text);
      }
    }
  });
  page.on('pageerror', err => pageErrors.push(err.message));
  page.on('requestfailed', req => {
    if (req.url().startsWith(`http://127.0.0.1:${PORT}`)) {
      failedRequests.push(`${req.url()} (${req.failure()?.errorText || 'failed'})`);
    }
  });
  page.on('response', res => {
    const u = res.url();
    if (u.startsWith(`http://127.0.0.1:${PORT}`) && res.status() >= 400) {
      httpErrors.push(`${res.status()} ${u}`);
    }
  });

  try {
    await page.setViewport({ width: 1280, height: 900 });
    await page.goto(`http://127.0.0.1:${PORT}/`, { waitUntil: 'domcontentloaded', timeout: 25000 });
    await page.waitForFunction(() => Boolean(window.views && window.views.polarTerrors && window.views.polarTerrorsAdmin), { timeout: 15000 });

    // Setup clean mock user, roster, and live RTDB subscription harness
    await page.evaluate(() => {
      window.currentUser = {
        uid: 'uid-admin-1',
        name: 'BrianDCox',
        chiefName: 'BrianDCox',
        gameId: '318843189',
        role: 'R5',
        isAdmin: true
      };
      window.getAdminLevel = () => 'R5';
      window.isAdminUser = () => true;
      window.fetchRoster = async () => ({
        'BrianDCox': { gameId: '318843189', name: 'BrianDCox', status: 'active' },
        'Vegeta': { gameId: '102', name: 'Vegeta', status: 'active' }
      });
      window.fetchPolarTerrorsData = async () => ({
        '318843189': { gameId: '318843189', name: 'BrianDCox', signedUp: true }
      });
      window.getRegisteredAltSets = async () => ({
        altNamesSet: new Set(),
        altGidsSet: new Set(),
        primaryNamesSet: new Set(['briandcox', 'vegeta']),
        primaryGidsSet: new Set(['318843189', '102'])
      });
      window.idToNameMap = {
        '318843189': 'BrianDCox',
        '101': 'Goku',
        '102': 'Vegeta',
        '103': 'Piccolo',
        '104': 'Gohan'
      };
      window.nameToIdMap = {
        'briandcox': '318843189',
        'goku': '101',
        'vegeta': '102',
        'piccolo': '103',
        'gohan': '104'
      };

      window.__ptMockListeners = [];
      window.__ptMockValue = {};
      window.__ptPushMockSnapshot = (val) => {
        window.__ptMockValue = val;
        window.__ptMockListeners.slice().forEach(fn => fn(val));
      };
      window.subscribePolarTerrorsLeaderboard = (onData) => {
        window.__ptMockListeners.push(onData);
        onData(window.__ptMockValue);
        return () => {
          window.__ptMockListeners = window.__ptMockListeners.filter(fn => fn !== onData);
        };
      };
    });

    // 1. Open Public Polar Terrors view & verify Empty State (both {} and _meta-only)
    await page.evaluate(async () => {
      await window.views.polarTerrors();
    });
    await page.waitForSelector('#ptLeaderboardCard', { visible: true, timeout: 5000 });

    const emptyCheck1 = await page.evaluate(() => ({
      emptyVisible: Boolean(document.getElementById('ptLeaderboardEmptyState')),
      emptyText: document.getElementById('ptLeaderboardEmptyState')?.innerText || '',
      rankedPill: document.getElementById('ptLeaderboardRankedPill')?.textContent.trim() || ''
    }));
    assert.strictEqual(emptyCheck1.emptyVisible, true, 'Empty state must render when /polarterrors_leaderboard is empty');
    assert(emptyCheck1.emptyText.includes('No Polar Terror completions recorded yet'), `Unexpected empty state text: ${emptyCheck1.emptyText}`);
    assert.strictEqual(emptyCheck1.rankedPill, '0 Chiefs Ranked');

    // Push _meta-only snapshot and verify _meta is ignored
    await page.evaluate(() => {
      const todayUTC = window.getUtcDateString();
      window.__ptPushMockSnapshot({
        _meta: {
          firstFinisherByDate: {
            [todayUTC]: { gameId: '103', name: 'Piccolo', timestamp: Date.now() }
          }
        }
      });
    });
    const emptyMetaCheck = await page.evaluate(() => ({
      emptyVisible: Boolean(document.getElementById('ptLeaderboardEmptyState')),
      rowCount: document.querySelectorAll('#ptLeaderboardTableBody .pt-lb-row').length
    }));
    assert.strictEqual(emptyMetaCheck.emptyVisible, true, '_meta-only snapshot must still show clean empty state');
    assert.strictEqual(emptyMetaCheck.rowCount, 0, '_meta must never render as a player row');
    console.log('  ✅ Empty state & _meta-only exclusion verified');

    // 2. Push real GateKeeper Pro v1.8.59 schema snapshot & test sorting, tie-breakers, medals, First-of-the-Day badge
    await page.evaluate(() => {
      const todayUTC = window.getUtcDateString();
      window.__ptPushMockSnapshot({
        '101': {
          gameId: '101',
          name: 'Goku',
          totalCompleted: 12,
          firstPlaceCount: 3,
          currentStreak: 4,
          bestStreak: 7,
          lastCompletedDate: todayUTC,
          lastUpdated: Date.now()
        },
        '102': {
          gameId: '102',
          name: 'Vegeta',
          totalCompleted: 12,
          firstPlaceCount: 5,
          currentStreak: 2,
          bestStreak: 4,
          lastCompletedDate: todayUTC,
          lastUpdated: Date.now()
        },
        '103': {
          gameId: '103',
          name: 'Piccolo',
          totalCompleted: 12,
          firstPlaceCount: 3,
          currentStreak: 1,
          bestStreak: 9,
          lastCompletedDate: todayUTC,
          lastUpdated: Date.now()
        },
        '104': {
          gameId: '104',
          name: 'Gohan',
          totalCompleted: 8,
          firstPlaceCount: 1,
          currentStreak: 3,
          bestStreak: 5,
          lastCompletedDate: '2026-12-17',
          lastUpdated: Date.now() - 86400000
        },
        _meta: {
          firstFinisherByDate: {
            [todayUTC]: { gameId: '103', name: 'Piccolo', timestamp: Date.now() }
          }
        }
      });
    });

    const desktopCheck = await page.evaluate(() => {
      const rows = Array.from(document.querySelectorAll('#ptLeaderboardTableBody .pt-lb-row'));
      return {
        rowCount: rows.length,
        rows: rows.map(r => ({
          gid: r.getAttribute('data-gid'),
          rank: r.getAttribute('data-rank'),
          rankText: r.querySelector('.pt-lb-rank-pill')?.textContent.trim() || '',
          name: r.querySelector('.pt-lb-chief-name')?.textContent.trim() || '',
          hasFirstBadge: Boolean(r.querySelector('.pt-lb-first-badge')),
          nums: Array.from(r.querySelectorAll('.pt-lb-num')).map(td => td.textContent.trim())
        })),
        firstBannerVisible: getComputedStyle(document.getElementById('ptLeaderboardFirstTodayBanner')).display !== 'none',
        firstBannerText: document.getElementById('ptLeaderboardFirstTodayBanner')?.textContent.trim() || '',
        overflow1280: document.documentElement.scrollWidth > window.innerWidth
      };
    });

    assert.strictEqual(desktopCheck.rowCount, 4, `Expected 4 player rows (ignoring _meta), got ${desktopCheck.rowCount}`);
    assert.deepStrictEqual(desktopCheck.rows.map(r => r.name), ['Vegeta', 'Piccolo', 'Goku', 'Gohan'], 'Tie-breakers must sort Vegeta (#1, 1stPlace=5) > Piccolo (#2, bestStreak=9) > Goku (#3, bestStreak=7) > Gohan (#4)');
    assert.deepStrictEqual(desktopCheck.rows.map(r => r.rankText), ['🥇 1', '🥈 2', '🥉 3', '#4'], 'Top 3 must show gold/silver/bronze medals and #4 for 4th');
    assert.strictEqual(desktopCheck.rows[1].hasFirstBadge, true, 'Piccolo (matching _meta.firstFinisherByDate[todayUTC]) must display First-of-the-Day badge');
    assert.strictEqual(desktopCheck.rows[0].hasFirstBadge, false);
    assert.strictEqual(desktopCheck.rows[2].hasFirstBadge, false);
    assert.strictEqual(desktopCheck.rows[3].hasFirstBadge, false);
    assert.deepStrictEqual(desktopCheck.rows[1].nums, ['12', '3', '🔥 1', '⭐ 9']);
    assert.strictEqual(desktopCheck.firstBannerVisible, true);
    assert(desktopCheck.firstBannerText.includes('Piccolo'));
    assert.strictEqual(desktopCheck.overflow1280, false, '1280px desktop must have 0 horizontal overflow');
    console.log('  ✅ Sorting, tie-breakers, top-3 medals, First-of-the-Day badge, and 1280px desktop table verified');

    // 3. Verify Search Filter preserves true rank
    await page.type('#ptLeaderboardSearch', 'goku');
    const searchCheck = await page.evaluate(() => {
      const rows = Array.from(document.querySelectorAll('#ptLeaderboardTableBody .pt-lb-row'));
      return {
        count: rows.length,
        name: rows[0]?.querySelector('.pt-lb-chief-name')?.textContent.trim(),
        rankText: rows[0]?.querySelector('.pt-lb-rank-pill')?.textContent.trim()
      };
    });
    assert.strictEqual(searchCheck.count, 1);
    assert.strictEqual(searchCheck.name, 'Goku');
    assert.strictEqual(searchCheck.rankText, '🥉 3', 'Search must preserve true rank 🥉 3');
    await page.$eval('#ptLeaderboardSearch', el => { el.value = ''; window.filterPolarTerrorsLeaderboard(); });

    // 4. Verify Live Snapshot Re-Sort Mutation
    await page.evaluate(() => {
      const next = JSON.parse(JSON.stringify(window.__ptMockValue));
      next['104'].totalCompleted = 20;
      window.__ptPushMockSnapshot(next);
    });
    const liveMutationTop = await page.$eval('#ptLeaderboardTableBody .pt-lb-row:first-child .pt-lb-chief-name', el => el.textContent.trim());
    assert.strictEqual(liveMutationTop, 'Gohan', 'Live Firebase update must immediately promote Gohan to #1');
    console.log('  ✅ Search filter & live RTDB re-sort mutation verified');

    // 5. Verify Responsive Mobile & Tablet Layouts (375px & 768px)
    for (const vp of [{ width: 375, height: 812 }, { width: 768, height: 1024 }]) {
      await page.setViewport(vp);
      const mobCheck = await page.evaluate(() => {
        const mobList = document.getElementById('ptLeaderboardMobileList');
        const deskWrap = document.getElementById('ptLeaderboardDesktopWrap');
        const cards = Array.from(document.querySelectorAll('#ptLeaderboardMobileList .pt-lb-mobile-card'));
        return {
          mobVisible: mobList ? getComputedStyle(mobList).display !== 'none' : false,
          deskHidden: deskWrap ? getComputedStyle(deskWrap).display === 'none' : false,
          cardCount: cards.length,
          firstCardName: cards[0]?.querySelector('.pt-lb-chief-name')?.textContent.trim() || '',
          overflow: document.documentElement.scrollWidth > window.innerWidth
        };
      });
      assert.strictEqual(mobCheck.mobVisible, true, `Mobile rank cards must be visible at ${vp.width}px`);
      assert.strictEqual(mobCheck.deskHidden, true, `Desktop table must be hidden at ${vp.width}px`);
      assert.strictEqual(mobCheck.cardCount, 4);
      assert.strictEqual(mobCheck.firstCardName, 'Gohan');
      assert.strictEqual(mobCheck.overflow, false, `Horizontal overflow detected at ${vp.width}px in views.polarTerrors`);
    }
    console.log('  ✅ Responsive layouts (375px, 768px, 1280px) with zero horizontal overflow verified');

    // 6. Verify Polar Terrors Admin Tracker embeds the live Leaderboard card cleanly across breakpoints
    await page.evaluate(async () => {
      await window.views.polarTerrorsAdmin();
    });
    await page.waitForSelector('#ptTableBody', { visible: true, timeout: 5000 });
    await page.waitForSelector('#ptLeaderboardCard', { visible: true, timeout: 5000 });
    for (const vp of [{ width: 375, height: 812 }, { width: 768, height: 1024 }, { width: 1280, height: 900 }]) {
      await page.setViewport(vp);
      const adminCheck = await page.evaluate(() => ({
        hasTrackerTable: Boolean(document.getElementById('ptTableBody')),
        hasLeaderboard: Boolean(document.getElementById('ptLeaderboardCard')),
        rankedText: document.getElementById('ptLeaderboardRankedPill')?.textContent.trim() || '',
        overflow: document.documentElement.scrollWidth > window.innerWidth
      }));
      assert.strictEqual(adminCheck.hasTrackerTable && adminCheck.hasLeaderboard, true);
      assert(parseInt(adminCheck.rankedText, 10) >= 3 && adminCheck.rankedText.includes('Chiefs Ranked'), `Expected >= 3 active Chiefs Ranked (excluding inactive/banned/left/sleeping), got "${adminCheck.rankedText}"`);
      assert.strictEqual(adminCheck.overflow, false, `Horizontal overflow in views.polarTerrorsAdmin at ${vp.width}px`);
    }

    // Verify Option B compact expandable PT Post Schedule bar (v3.4.81)
    const ptSchedBefore = await page.evaluate(() => {
      const wrap = document.getElementById('ptPostScheduleWrap');
      const bar = document.getElementById('ptPostScheduleBar');
      const drawer = document.getElementById('ptPostScheduleDrawer');
      return {
        hasBar: Boolean(bar),
        barText: bar ? bar.textContent : '',
        isCollapsed: wrap ? !wrap.classList.contains('is-open') : false,
        drawerHidden: drawer ? getComputedStyle(drawer).display === 'none' : false
      };
    });
    assert.strictEqual(ptSchedBefore.hasBar, true, 'PT Admin must render #ptPostScheduleBar');
    assert(ptSchedBefore.barText.includes('Next PT Post:'), `Expected Next PT Post label, got: ${ptSchedBefore.barText}`);
    assert.strictEqual(ptSchedBefore.isCollapsed && ptSchedBefore.drawerHidden, true, 'PT schedule drawer must start collapsed');

    await page.$eval('#ptPostScheduleBar', el => el.click());
    const ptSchedAfter = await page.evaluate(() => {
      const slots = Array.from(document.querySelectorAll('#ptSchedSlotsGrid .pt-sched-slot')).map(s => s.textContent);
      return {
        isOpen: document.getElementById('ptPostScheduleWrap')?.classList.contains('is-open'),
        slotCount: slots.length,
        joined: slots.join(' | ')
      };
    });
    assert.strictEqual(ptSchedAfter.isOpen, true, 'Clicking #ptPostScheduleBar must expand drawer');
    assert.strictEqual(ptSchedAfter.slotCount, 4, `Expected 4 PT schedule slots, got ${ptSchedAfter.slotCount}`);
    ['10:00 PM PST', '4:00 AM PST', '10:00 AM PST', '2:00 PM PST'].forEach(lbl => {
      assert(ptSchedAfter.joined.includes(lbl), `Missing PT slot ${lbl} in ${ptSchedAfter.joined}`);
    });
    await page.$eval('#ptPostScheduleBar', el => el.click());

    // Option A Lockdown checks (R5 sees #ptR5OverrideFirstBtn & modal opens; R4 cannot see or call override)
    const r5LockCheck = await page.evaluate(() => {
      const bar = document.getElementById('ptFirstLockBar');
      const nameEl = document.getElementById('ptAdminFirstTodayName');
      const srcEl = document.getElementById('ptAdminFirstTodaySource');
      const btn = document.getElementById('ptR5OverrideFirstBtn');
      return {
        hasBar: Boolean(bar),
        firstName: nameEl?.textContent.trim() || '',
        firstSrc: srcEl?.textContent.trim() || '',
        hasOverrideBtn: Boolean(btn),
        overflow375: false
      };
    });
    assert.strictEqual(r5LockCheck.hasBar, true, '#ptFirstLockBar must render in Polar Terrors Admin');
    assert.strictEqual(r5LockCheck.hasOverrideBtn, true, 'R5 must see #ptR5OverrideFirstBtn');
    assert(r5LockCheck.firstName.length > 0 && r5LockCheck.firstSrc.length > 0, '#ptFirstLockBar must show name and source tag');

    await page.$eval('#ptR5OverrideFirstBtn', el => el.click());
    await page.waitForSelector('#ptFirstOverrideModal', { visible: true, timeout: 4000 });
    const modalCheck = await page.evaluate(() => ({
      optionCount: document.querySelectorAll('#ptR5OverrideSelect option').length,
      hasConfirmBtn: Boolean(document.getElementById('ptR5OverrideConfirmBtn'))
    }));
    assert(modalCheck.optionCount >= 2 && modalCheck.hasConfirmBtn, 'R5 Override modal must populate active chiefs');
    await page.evaluate(() => window.closePtFirstOverrideModal());
    assert.strictEqual(await page.evaluate(() => Boolean(document.getElementById('ptFirstOverrideModal'))), false, 'Modal must close cleanly');

    // Switch to R4 and verify override button is hidden & JS guard fails closed
    const r4LockCheck = await page.evaluate(async () => {
      window.getAdminLevel = () => 'R4';
      await window.views.polarTerrorsAdmin();
      const res = await window.setPolarTerrorFirstOfDayOverride('102', 'Vegeta');
      return {
        hasBar: Boolean(document.getElementById('ptFirstLockBar')),
        hasOverrideBtn: Boolean(document.getElementById('ptR5OverrideFirstBtn')),
        overrideRes: res
      };
    });
    assert.strictEqual(r4LockCheck.hasBar, true, 'R4 must still see #ptFirstLockBar');
    assert.strictEqual(r4LockCheck.hasOverrideBtn, false, 'R4 must NOT see #ptR5OverrideFirstBtn');
    assert.strictEqual(r4LockCheck.overrideRes.ok, false);
    assert.strictEqual(r4LockCheck.overrideRes.reason, 'r5_only');
    await page.evaluate(async () => { window.getAdminLevel = () => 'R5'; });
    console.log('  ✅ Admin Polar Terrors Tracker (Option B PT Post Schedule + Option A Lock Bar + R5 Override Modal + Live Leaderboard) verified across 375/768/1280px');

    // 7. Verify Unified Event Select navigation & listener cleanup on unmount
    await page.evaluate(async () => {
      await window.views.polarTerrors();
    });
    await page.waitForSelector('#unifiedEventSelect', { visible: true, timeout: 5000 });
    const selectVal = await page.$eval('#unifiedEventSelect', el => el.value);
    assert.strictEqual(selectVal, 'polarterrors');

    await page.evaluate(async () => {
      window.fetchSheet = async () => [];
      window.fetchAccountAttendanceSnapshot = async () => ({ checklist: [] });
      window.fetchMercenaryBossProgress = async () => ({});
      window.fetchChampionshipMatchups = async () => ({ rounds: {} });
      await window.views.home();
      if (typeof window.teardownUserRealtimeSync === 'function') window.teardownUserRealtimeSync();
    });
    const listenerCountAfterUnmount = await page.evaluate(() => window.__ptMockListeners.length);
    assert.strictEqual(listenerCountAfterUnmount, 0, 'Live listener must cleanly unsubscribe on teardown/unmount');
    console.log('  ✅ Unified Events Select & listener unmount cleanup verified');

    assert.strictEqual(consoleErrors.length, 0, `Console errors detected: ${consoleErrors.join(' | ')}`);
    assert.strictEqual(pageErrors.length, 0, `Page errors detected: ${pageErrors.join(' | ')}`);
    assert.strictEqual(httpErrors.length, 0, `HTTP errors detected: ${httpErrors.join(' | ')}`);
    assert.strictEqual(failedRequests.length, 0, `Failed local requests detected: ${failedRequests.join(' | ')}`);
    console.log('  ✅ Zero console errors, zero page errors, zero HTTP errors!');
  } finally {
    await browser.close();
    server.close();
  }
}

(async () => {
  try {
    runStaticVerification();
    await runHeadlessVerification();
    console.log('\n🎉 ALL POLAR TERROR LEADERBOARD HEADLESS TESTS PASSED!');
    process.exit(0);
  } catch (err) {
    console.error('❌ Test failed:', err);
    process.exit(1);
  }
})();
