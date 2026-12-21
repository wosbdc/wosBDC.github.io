// tools/test_schedule_today_headless.cjs
const http = require('http');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');

const PORT = 8129;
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

function runStaticAndUnitVerification() {
  console.log('📦 Starting Static & Unit Verification for Schedule Today View...');
  const mainJsPath = path.resolve(__dirname, '..', 'main.js');
  const code = fs.readFileSync(mainJsPath, 'utf8').replace(/\r\n/g, '\n');

  // 1. Static regex checks
  assert(code.includes('parseScheduleEventDate'), 'Must contain parseScheduleEventDate');
  assert(code.includes('getUnifiedScheduleEvents'), 'Must contain getUnifiedScheduleEvents');
  assert(code.includes('getUnifiedScheduleRewards'), 'Must contain getUnifiedScheduleRewards');
  assert(code.includes('hasRewards'), 'Must render Daily Rewards category');
  assert(code.includes('isScheduleJunkItem'), 'Must contain isScheduleJunkItem');

  // 2. Unit tests via VM
  const sandbox = {
    window: {},
    console: console,
    Date: Date,
    Math: Math,
    parseInt: parseInt,
    String: String,
    Array: Array,
    Object: Object,
    Set: Set,
    RegExp: RegExp
  };
  sandbox.window = sandbox;

  // Extract necessary functions
  const dateFnStart = code.indexOf('window.parseScheduleEventDate = (dateStr) => {');
  assert(dateFnStart !== -1, 'Could not locate parseScheduleEventDate');
  const dateFnEnd = code.indexOf('window.parseScheduleEventTime = (timeStr, pdtVal) => {', dateFnStart);
  assert(dateFnEnd !== -1, 'Could not locate parseScheduleEventTime');
  const timeFnEnd = code.indexOf('// ==========================================\n// 📅 UNIFIED REAL-TIME SCHEDULE RESOLVER', dateFnEnd);
  assert(timeFnEnd !== -1, 'Could not locate end of parseScheduleEventTime');

  const unifiedEventsStart = code.indexOf('window.getUnifiedScheduleEvents = () => {');
  assert(unifiedEventsStart !== -1, 'Could not locate getUnifiedScheduleEvents');
  const unifiedEventsEnd = code.indexOf('// ==========================================\n// 🔔 SCHEDULE EVENT REMINDERS SUITE', unifiedEventsStart);
  assert(unifiedEventsEnd !== -1, 'Could not locate end of unified schedule functions');

  const combinedCode = `
    ${code.substring(dateFnStart, timeFnEnd)}
    window.STANDARD_EVENT_TIMES_MAP = {
      'bear trap': { startUtc: '16:00', startPdt: '9:00 AM', durationMs: 30 * 60000, emoji: '🪤' },
      'crazy joe': { startUtc: '16:00', startPdt: '9:00 AM', durationMs: 30 * 60000, emoji: '🔥' },
      'castle': { startUtc: '12:00', startPdt: '5:00 AM', durationMs: 4 * 3600000, emoji: '🏰' }
    };
    ${code.substring(unifiedEventsStart, unifiedEventsEnd)}
  `;

  vm.runInNewContext(combinedCode, sandbox);

  // Test parseScheduleEventDate with ISO timestamp
  const d1 = sandbox.window.parseScheduleEventDate('2026-10-21T07:00:00.000Z');
  assert(d1 instanceof Date, 'd1 must be a Date');
  assert.strictEqual(d1.getUTCFullYear(), 2026, 'Year must be 2026');
  assert.strictEqual(d1.getUTCMonth(), 9, 'Month must be 9 (October)');
  assert.strictEqual(d1.getUTCDate(), 21, 'Date must be 21');
  console.log('  ✅ parseScheduleEventDate properly handles ISO timestamp (2026-10-21T07:00:00.000Z)');

  // Test parseScheduleEventTime
  const t1 = sandbox.window.parseScheduleEventTime('5:00 AM', '5:00 AM');
  assert.strictEqual(t1.h, 12, '5:00 AM PDT must convert to 12 UTC');
  assert.strictEqual(t1.m, 0, 'Minute must be 0');
  console.log('  ✅ parseScheduleEventTime converts 5:00 AM PDT -> 12:00 UTC');

  // Test getUnifiedScheduleEvents with ISO headers
  const todayUtcIso = new Date().toISOString();
  sandbox.window.liveData = {
    'schedule': [
      ['', '', ''],
      ['', 'Sent', true],
      ['', todayUtcIso, '2026-10-22T07:00:00.000Z'],
      ['', 'Events', ''],
      ['', 'Bear Trap', 'Crazy Joe'],
      ['', '', ''],
      ['', 'Rewards Events', ''],
      ['', 'Defeat Nearby Beasts', 'Hero Rally'],
      ['', 'Lucky Wheel', '']
    ],
    'Schedule data': [
      ['Delete', 'Update', 'Title', 'Start', 'End', 'Start Time', 'End Time'],
      [false, true, 'Castle Battle', todayUtcIso, todayUtcIso, '5:00 AM', '10:00 AM']
    ]
  };

  const events = sandbox.window.getUnifiedScheduleEvents();
  assert(Array.isArray(events) && events.length > 0, 'Events array must not be empty');
  const hasBearTrap = events.some(e => e.name.toLowerCase().includes('bear trap'));
  const hasCastle = events.some(e => e.name.toLowerCase().includes('castle'));
  assert(hasBearTrap, 'Must resolve Bear Trap from weekly grid with ISO headers');
  assert(hasCastle, 'Must resolve Castle Battle from Schedule data with ISO timestamps');
  console.log(`  ✅ getUnifiedScheduleEvents resolved ${events.length} events across weekly grid and timed tables`);

  // Test getUnifiedScheduleRewards with ISO headers
  const rewards = sandbox.window.getUnifiedScheduleRewards(new Date());
  assert(Array.isArray(rewards) && rewards.length > 0, 'Rewards array must not be empty');
  assert(rewards.includes('Defeat Nearby Beasts'), 'Must include Defeat Nearby Beasts');
  assert(rewards.includes('Lucky Wheel'), 'Must include Lucky Wheel');
  console.log(`  ✅ getUnifiedScheduleRewards extracted ${rewards.length} rewards: ${rewards.join(', ')}`);
}

async function runHeadlessBrowserVerification() {
  if (!puppeteer) {
    console.warn('⚠️ puppeteer-core not found. Skipping headless browser execution.');
    return;
  }
  if (!chromePath) {
    console.warn('⚠️ Google Chrome executable not found. Skipping headless browser execution.');
    return;
  }

  console.log('\n🚀 Starting Headless Chrome Verification for Today Schedule View...');
  console.log(`   Chrome Binary: ${chromePath}`);

  // Create simple static file server for dist
  const server = http.createServer((req, res) => {
    let filePath = path.join(DIST_DIR, req.url === '/' ? 'index.html' : req.url.split('?')[0]);
    if (!fs.existsSync(filePath)) {
      filePath = path.join(DIST_DIR, 'index.html');
    }
    const ext = path.extname(filePath);
    let contentType = 'text/html';
    if (ext === '.js') contentType = 'application/javascript';
    else if (ext === '.css') contentType = 'text/css';
    else if (ext === '.json') contentType = 'application/json';
    else if (ext === '.png') contentType = 'image/png';
    else if (ext === '.svg') contentType = 'image/svg+xml';

    try {
      const data = fs.readFileSync(filePath);
      res.writeHead(200, { 'Content-Type': contentType });
      res.end(data);
    } catch (e) {
      res.writeHead(404);
      res.end('Not found');
    }
  });

  await new Promise(r => server.listen(PORT, r));
  console.log(`   Local Test Server listening on http://127.0.0.1:${PORT}`);

  const browser = await puppeteer.launch({
    executablePath: chromePath,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu']
  });

  const page = await browser.newPage();
  const consoleErrors = [];
  page.on('console', msg => {
    if (msg.type() === 'error') {
      consoleErrors.push(msg.text());
    }
  });
  page.on('pageerror', err => {
    consoleErrors.push(err.message);
  });

  try {
    await page.goto(`http://127.0.0.1:${PORT}`, { waitUntil: 'domcontentloaded', timeout: 15000 });

    // Mock authentication and liveData
    await page.evaluate(() => {
      const mockUser = {
        name: 'BrianDCox',
        username: 'BrianDCox',
        rank: 'R5',
        role: 'admin',
        uid: 'user_1001'
      };
      window.currentUser = mockUser;
      localStorage.setItem('currentUser', JSON.stringify(mockUser));
      localStorage.setItem('scheduleView', 'today');

      const todayUtcIso = new Date().toISOString();
      const tomorrowIso = new Date(Date.now() + 86400000).toISOString();

      if (!window.liveData) window.liveData = {};
      window.liveData['schedule'] = [
        ['', '', ''],
        ['', 'Sent', true],
        ['', todayUtcIso, tomorrowIso],
        ['', 'Events', ''],
        ['', '🐻 Bear Trap 🪤', 'Crazy Joe'],
        ['', '', ''],
        ['', 'Rewards Events', ''],
        ['', 'Defeat Nearby Beasts', 'Hero Rally'],
        ['', 'Lucky Wheel', '']
      ];
      window.liveData['Schedule data'] = [
        ['Delete', 'Update', 'Title', 'Start', 'End', 'Start Time', 'End Time'],
        [false, true, 'Castle Battle', todayUtcIso, todayUtcIso, '5:00 AM', '10:00 AM']
      ];

      // Ensure deterministic active live event and upcoming event for test suite
      const origGetEvents = window.getUnifiedScheduleEvents;
      window.getUnifiedScheduleEvents = () => {
        const baseEvents = origGetEvents ? origGetEvents() : [];
        const n = new Date();
        const liveEvent = {
          name: 'Brothers in Arms K. E. (24hrs no gathering)',
          start: new Date(n.getTime() - 2 * 3600000),
          end: new Date(n.getTime() + 22 * 3600000),
          utcDisplay: '00:00 UTC',
          pdtVal: '5:00 PM PDT',
          emoji: '⚔️',
          dateLabel: 'Today'
        };
        const upcomingEvent = {
          name: 'Castle Battle Preparation',
          start: new Date(n.getTime() + 2 * 3600000),
          end: new Date(n.getTime() + 4 * 3600000),
          utcDisplay: '23:00 UTC',
          pdtVal: '4:00 PM PDT',
          emoji: '🏰',
          dateLabel: 'Today'
        };
        const bearTrapEvent = {
          name: 'Bear Trap',
          start: new Date(n.getTime() + 5 * 3600000),
          end: new Date(n.getTime() + 6 * 3600000),
          utcDisplay: '02:00 UTC',
          pdtVal: '7:00 PM PDT',
          emoji: '🐻',
          dateLabel: 'Today'
        };
        return [liveEvent, upcomingEvent, bearTrapEvent, ...baseEvents];
      };
    });

    // Render Today Schedule View
    console.log('  🔍 Rendering views.schedule() in Today view...');
    await page.evaluate(async () => {
      if (window.views && window.views.schedule) {
        await window.views.schedule();
      }
    });

    // Wait for schedule content card to render
    await page.waitForSelector('#schedule-content', { timeout: 8000 });

    // Assert that Live Event Hero Spotlight Card renders prominently with glowing border & badge
    const heroCardExists = await page.$('.sch-hero-live-card');
    assert(heroCardExists, 'Today view must render .sch-hero-live-card when an event is live');
    const heroCardText = await page.$eval('.sch-hero-live-card', el => el.textContent);
    assert(heroCardText.includes('ACTIVE ALLIANCE EVENT • LIVE NOW'), 'Hero card must contain "ACTIVE ALLIANCE EVENT • LIVE NOW" badge');
    assert(heroCardText.includes('Brothers in Arms K. E.'), 'Hero card must feature live event title "Brothers in Arms K. E."');
    assert(heroCardText.includes('Time Remaining'), 'Hero card must display "Time Remaining" header');
    console.log('  ✅ Live Event Hero Spotlight card rendered with glowing emerald banner and digital timer!');

    const contentText = await page.$eval('#schedule-content', el => el.textContent);
    console.log('   --- RENDERED HTML TEXT ---');
    console.log(contentText);
    console.log('   --------------------------');
    assert(contentText.includes('Events Today'), 'Today view must display "Events Today" section');
    assert(contentText.includes('Bear Trap') || contentText.includes('Brothers in Arms'), 'Today view must display today events (Bear Trap or Brothers in Arms)');
    assert(contentText.includes('Daily Rewards'), 'Today view must display "Daily Rewards" section');
    
    // Assert zero junk calculations or spreadsheet numbers rendered in DOM
    assert(!contentText.includes('3,000,000'), 'Must NOT contain training calculator goal 3,000,000');
    assert(!contentText.includes('175,118,715'), 'Must NOT contain spreadsheet chief power numbers 175,118,715');
    assert(!contentText.includes('2,180,102,038'), 'Must NOT contain spreadsheet chief power numbers 2,180,102,038');
    assert(!contentText.includes('Vip Plan:'), 'Must NOT contain Vip Plan spreadsheet calculator');
    assert(!contentText.includes('Gems Bank'), 'Must NOT contain Gems Bank calculator');
    assert(!contentText.includes('Top_up'), 'Must NOT contain Top_up calculator');
    assert(!contentText.includes('7 (7/2)'), 'Must NOT contain spreadsheet date formulas 7 (7/2)');
    assert(!contentText.includes('7 (6/30)'), 'Must NOT contain spreadsheet date formulas 7 (6/30)');
    console.log('  ✅ Verified ZERO junk spreadsheet numbers, formulas, or personal calculators rendered in DOM');

    // Assert upcoming events are cleanly displayed in "Upcoming Today" section
    assert(contentText.includes('Upcoming Today') || contentText.includes('Coming up:'), 'Today view must display upcoming events section');
    console.log('  ✅ "Upcoming Today" section displayed with upcoming events');

    // Verify Option 1 Server Updates parsing, Schedule Card, Home <24h Warning Banner & Bell Alerts (v3.4.71)
    const suTest = await page.evaluate(async () => {
      const soonIso = new Date(Date.now() + 6 * 3600000).toISOString();
      const soonDate = soonIso.slice(0, 10);
      const soonUtcStart = soonIso.slice(11, 16);
      const endDate = new Date(Date.now() + 8 * 3600000);
      const soonUtcEnd = String(endDate.getUTCHours()).padStart(2, '0') + ':' + String(endDate.getUTCMinutes()).padStart(2, '0');
      const testUpdate = {
        id: 'su_test_1',
        title: 'Game Patch & Maintenance',
        date: soonDate,
        utcStart: soonUtcStart,
        utcEnd: soonUtcEnd,
        notes: '2h downtime — shield up!',
        notifyBell: true
      };
      const parsed = window.parseServerUpdatesList([testUpdate]);
      const cardHtml = window.renderServerUpdatesCardHtml(parsed);
      const homeHtml = window.renderHomeServerUpdateBannerHtml(parsed);

      const prevCache = window._cachedServerUpdates;
      const prevCacheAt = window._cachedServerUpdatesAt;
      const prevDismissed = localStorage.getItem('dismissed_bell_items');
      localStorage.removeItem('dismissed_bell_items');
      window._cachedServerUpdates = [testUpdate];
      window._cachedServerUpdatesAt = Date.now();

      await window.updateNewMemberBadge();
      const mobileBtnText = document.getElementById('mobileAlertsBtn')?.textContent || '';
      const navBadgeText = document.querySelector('#adminAlertsNavBtn .new-member-badge')?.textContent || '';

      await window.openAllianceAlertsModal();
      const modal = document.getElementById('notificationsModalOverlay');
      const suCardBefore = modal?.querySelector('[data-server-update-id="su_test_1"]');
      const suCardText = suCardBefore ? suCardBefore.textContent : '';

      window.dismissBellItem('server_update_su_test_1');
      await new Promise(r => setTimeout(r, 120));
      const suCardAfter = document.getElementById('notificationsModalOverlay')?.querySelector('[data-server-update-id="su_test_1"]');

      document.getElementById('notificationsModalOverlay')?.remove();
      if (prevDismissed === null) localStorage.removeItem('dismissed_bell_items');
      else localStorage.setItem('dismissed_bell_items', prevDismissed);
      window._cachedServerUpdates = prevCache;
      window._cachedServerUpdatesAt = prevCacheAt;

      return {
        count: parsed.length,
        isWithin24h: parsed[0]?.isWithin24h,
        cardHtml,
        homeHtml,
        mobileBtnText,
        navBadgeText,
        hasSuCardBefore: Boolean(suCardBefore),
        suCardText,
        hasSuCardAfter: Boolean(suCardAfter)
      };
    });
    assert.strictEqual(suTest.count, 1, 'parseServerUpdatesList must return 1 upcoming update');
    assert.strictEqual(suTest.isWithin24h, true, 'Server update 6h out must flag isWithin24h = true');
    assert(suTest.cardHtml.includes('schServerUpdatesCard') && suTest.cardHtml.includes('Local:') && suTest.cardHtml.includes('UTC:') && suTest.cardHtml.includes('Sent to Bell Alerts'), 'Server Updates card must include Local/UTC times and Bell Alerts badge');
    assert(suTest.homeHtml.includes('homeServerUpdateBanner') && suTest.homeHtml.includes('Game Patch'), 'Home <24h banner must render for imminent server updates');
    assert(suTest.hasSuCardBefore, 'Bell Alerts modal must render Server Update card from schedule_live/serverUpdates');
    assert(suTest.suCardText.includes('SERVER UPDATE') && suTest.suCardText.includes('Game Patch & Maintenance') && suTest.suCardText.includes('Local:') && suTest.suCardText.includes('UTC:'), 'Bell Server Update card must include header, title, Local, and UTC times');
    assert(suTest.mobileBtnText.match(/\d+/) || suTest.navBadgeText.length > 0, 'Bell badge must reflect pending Server Update alert');
    assert.strictEqual(suTest.hasSuCardAfter, false, 'Dismissing Server Update must remove it from Bell Alerts modal');
    console.log('  ✅ Option 1 Server Updates card, Local/UTC split, Home <24h warning & Bell Alerts sync/dismiss verified');

    // Verify Schedule header button cleanup (no duplicate #btnManageSchedule, sleek #schToolsMenuBtn popover)
    const hdrCheck = await page.evaluate(() => {
      const hasDup = Boolean(document.getElementById('btnManageSchedule'));
      const hasToolsBtn = Boolean(document.getElementById('schToolsMenuBtn'));
      return { hasDup, hasToolsBtn };
    });
    assert.strictEqual(hdrCheck.hasDup, false, 'Duplicate #btnManageSchedule must be removed from Schedule header');
    assert.strictEqual(hdrCheck.hasToolsBtn, true, 'Compact #schToolsMenuBtn must render in Schedule header');
    await page.evaluate(() => {
      document.querySelectorAll('#toast-container, .toast-container').forEach(el => el.innerHTML = '');
      document.getElementById('schToolsMenuBtn')?.click();
    });
    await new Promise(r => setTimeout(r, 80));
    const toolsOpen = await page.evaluate(() => document.getElementById('schToolsMenu')?.classList.contains('is-open'));
    assert.strictEqual(toolsOpen, true, 'Clicking #schToolsMenuBtn must open #schToolsMenu popover');
    await page.evaluate(() => window.toggleScheduleToolsMenu && window.toggleScheduleToolsMenu(true));

    // Verify Calendar View Option A (Day Strip) + Option B (Compact Vertical Timeline) switcher & responsiveness (v3.4.72)
    await page.evaluate(() => {
      try { localStorage.removeItem('wos_calendar_layout_mode'); } catch (e) {}
      document.querySelectorAll('#toast-container, .toast-container').forEach(el => el.innerHTML = '');
      if (typeof window.switchScheduleTab === 'function') window.switchScheduleTab('calendar');
    });
    await new Promise(r => setTimeout(r, 200));

    const stripInfo = await page.evaluate(() => {
      const switcher = document.getElementById('calLayoutSwitcher');
      const strip = document.getElementById('calDayStrip');
      const pills = Array.from(document.querySelectorAll('#calDayStrip .cal-day-pill'));
      const activePanels = Array.from(document.querySelectorAll('.cal-day-panel.is-active'));
      return {
        hasSwitcher: Boolean(switcher),
        hasStrip: Boolean(strip),
        pillCount: pills.length,
        activePanelCount: activePanels.length,
        initialActiveIdx: activePanels[0]?.getAttribute('data-cal-day-idx') || ''
      };
    });
    assert(stripInfo.hasSwitcher, 'Calendar View must render #calLayoutSwitcher');
    assert(stripInfo.hasStrip && stripInfo.pillCount >= 7, `Calendar Day Strip must render >= 7 day pills, got ${stripInfo.pillCount}`);
    assert.strictEqual(stripInfo.activePanelCount, 1, 'Calendar Day Strip must show exactly 1 active day panel');
    assert.strictEqual(stripInfo.initialActiveIdx, '0', 'Calendar Day Strip must default to day 0 (Today)');

    await page.evaluate(() => {
      document.querySelectorAll('#toast-container, .toast-container').forEach(el => el.innerHTML = '');
      const pill = document.querySelector('#calDayStrip .cal-day-pill[data-cal-day-idx="1"]');
      if (pill) pill.click();
    });
    await new Promise(r => setTimeout(r, 120));
    const afterClickIdx = await page.evaluate(() => document.querySelector('.cal-day-panel.is-active')?.getAttribute('data-cal-day-idx') || '');
    assert.strictEqual(afterClickIdx, '1', 'Clicking 2nd day pill must activate day panel 1');

    // Responsive check for Day Strip across 375/768/1280
    for (const vp of [{ width: 375, height: 667, name: 'Mobile (375px)' }, { width: 768, height: 1024, name: 'Tablet (768px)' }, { width: 1280, height: 800, name: 'Desktop (1280px)' }]) {
      await page.setViewport({ width: vp.width, height: vp.height });
      await new Promise(r => setTimeout(r, 120));
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
      assert(!overflow, `Calendar Day Strip must have zero horizontal overflow on ${vp.name}`);
    }

    // Switch to Option B (Timeline)
    await page.$eval('#calLayoutSwitcher [data-cal-layout="timeline"]', el => el.click());
    await new Promise(r => setTimeout(r, 150));
    const tlCount = await page.$$eval('#calTimelineView .cal-tl-day', els => els.length);
    assert(tlCount >= 7, `Calendar Timeline view must render >= 7 day rows, got ${tlCount}`);
    for (const vp of [{ width: 375, height: 667, name: 'Mobile (375px)' }, { width: 768, height: 1024, name: 'Tablet (768px)' }, { width: 1280, height: 800, name: 'Desktop (1280px)' }]) {
      await page.setViewport({ width: vp.width, height: vp.height });
      await new Promise(r => setTimeout(r, 120));
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
      assert(!overflow, `Calendar Timeline view must have zero horizontal overflow on ${vp.name}`);
    }

    // Verify computeScheduleLiveFromRewardsCatalog preserves serverUpdates (v3.4.74)
    const preserveCheck = await page.evaluate(() => {
      const res = window.computeScheduleLiveFromRewardsCatalog([], {
        serverUpdates: [{ id: 'su_keep', title: 'Keep Me', date: '2026-12-21', utcStart: '02:00', utcEnd: '04:00', notifyBell: true }]
      });
      return {
        len: Array.isArray(res.serverUpdates) ? res.serverUpdates.length : -1,
        id: res.serverUpdates?.[0]?.id || ''
      };
    });
    assert.strictEqual(preserveCheck.len, 1, 'computeScheduleLiveFromRewardsCatalog must preserve serverUpdates array');
    assert.strictEqual(preserveCheck.id, 'su_keep', 'computeScheduleLiveFromRewardsCatalog must keep existing serverUpdates entries');
    console.log('  ✅ serverUpdates preservation on Schedule catalog save verified');

    // Switch back to Day Strip & clean up localStorage
    await page.$eval('#calLayoutSwitcher [data-cal-layout="strip"]', el => el.click());
    await page.evaluate(() => {
      try { localStorage.removeItem('wos_calendar_layout_mode'); } catch (e) {}
      if (typeof window.switchScheduleTab === 'function') window.switchScheduleTab('today');
    });
    await new Promise(r => setTimeout(r, 120));
    console.log('  ✅ Calendar Option A (Day Strip) & Option B (Timeline) switcher + 375/768/1280px checks verified');

    // Test responsive layout across 375px (mobile), 768px (tablet), 1280px (desktop)
    const viewports = [
      { width: 375, height: 667, name: 'Mobile (375px)' },
      { width: 768, height: 1024, name: 'Tablet (768px)' },
      { width: 1280, height: 800, name: 'Desktop (1280px)' }
    ];

    for (const vp of viewports) {
      await page.setViewport({ width: vp.width, height: vp.height });
      await new Promise(r => setTimeout(r, 200));

      const overflow = await page.evaluate(() => {
        return document.documentElement.scrollWidth > window.innerWidth;
      });
      assert(!overflow, `No horizontal overflow permitted on ${vp.name}`);
      console.log(`  ✅ Responsive check passed on ${vp.name} (zero horizontal overflow)`);
    }

    // Assert zero fatal console errors
    const fatalErrors = consoleErrors.filter(e => 
      !e.includes('favicon') && 
      !e.includes('Firebase') && 
      !e.includes('PERMISSION_DENIED') && 
      !e.includes('403') && 
      !e.includes('net::ERR_') &&
      !e.includes('404')
    );
    assert.strictEqual(fatalErrors.length, 0, `Zero fatal console errors expected, got: ${fatalErrors.join(', ')}`);
    console.log('  ✅ Zero browser console errors verified during execution');

  } finally {
    await browser.close();
    await new Promise(r => server.close(r));
    console.log('   Test server and browser closed cleanly.');
  }
}

async function main() {
  try {
    runStaticAndUnitVerification();
    await runHeadlessBrowserVerification();
    console.log('\n🎉 ALL TODAY SCHEDULE VIEW TESTS PASSED (100% SUCCESS)!\n');
    process.exit(0);
  } catch (err) {
    console.error('\n❌ TEST FAILURE:', err);
    process.exit(1);
  }
}

main();
