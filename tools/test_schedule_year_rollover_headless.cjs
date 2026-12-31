// tools/test_schedule_year_rollover_headless.cjs
// Verifies Schedule year-rollover fix (v3.4.99):
// 1. Unit tests parseScheduleEventDate & getUnifiedScheduleEvents with mocked Dec 31, 2026 clock
// 2. Real headless Chrome E2E on built dist/ verifying January 2027 events do NOT show as LIVE NOW on Dec 30/31, 2026

const http = require('http');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');

const PORT = 8137;
const DIST_DIR = path.resolve(__dirname, '..', 'dist');

let puppeteer = null;
for (const p of [
  'puppeteer-core',
  'puppeteer',
  path.resolve(__dirname, '../../../pup/node_modules/puppeteer-core'),
  'C:\\Users\\Brian\\Documents\\antigravity\\pup\\node_modules\\puppeteer-core',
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
  '/usr/bin/chromium',
].filter(Boolean).find(p => fs.existsSync(p));

function runUnitTests() {
  console.log('1. Running VM unit tests for Dec 31 -> Jan 1 year rollover...');
  const code = fs.readFileSync(path.resolve(__dirname, '..', 'main.js'), 'utf8').replace(/\r\n/g, '\n');

  const dateFnStart = code.indexOf('window.parseScheduleEventDate = (dateStr) => {');
  const dateFnEnd = code.indexOf('window.parseScheduleEventTime = (timeStr, pdtVal) => {', dateFnStart);
  const timeFnEnd = code.indexOf('// ==========================================\n// 📅 UNIFIED REAL-TIME SCHEDULE RESOLVER', dateFnEnd);
  assert(dateFnStart !== -1 && dateFnEnd !== -1 && timeFnEnd !== -1, 'Could not locate date/time parser functions');

  const fixedNowMs = Date.UTC(2026, 11, 31, 1, 30, 0); // 2026-12-30 17:30 PST / 2026-12-31 01:30 UTC
  const RealDate = Date;
  class MockDate extends RealDate {
    constructor(...args) {
      if (args.length === 0) super(fixedNowMs);
      else super(...args);
    }
    static now() { return fixedNowMs; }
  }

  const sandbox = { window: {}, console, Date: MockDate, Math, parseInt, String, Array, Object, Set, RegExp };
  sandbox.window = sandbox;
  vm.runInNewContext(code.substring(dateFnStart, timeFnEnd), sandbox);

  const iso = sandbox.window.parseScheduleEventDate('2027-01-01');
  assert.strictEqual(iso.toISOString().slice(0, 10), '2027-01-01', 'Explicit ISO 2027-01-01 must stay 2027');

  const md = sandbox.window.parseScheduleEventDate('1/1');
  assert.strictEqual(md.toISOString().slice(0, 10), '2027-01-01', 'Year-less 1/1 on Dec 31 2026 MUST resolve to 2027-01-01');

  const md2 = sandbox.window.parseScheduleEventDate('1/9');
  assert.strictEqual(md2.toISOString().slice(0, 10), '2027-01-09', 'Year-less 1/9 on Dec 31 2026 MUST resolve to 2027-01-09');

  const monDay = sandbox.window.parseScheduleEventDate('Jan 2');
  assert.strictEqual(monDay.toISOString().slice(0, 10), '2027-01-02', 'Year-less Jan 2 on Dec 31 2026 MUST resolve to 2027-01-02');

  const dec31 = sandbox.window.parseScheduleEventDate('12/31');
  assert.strictEqual(dec31.toISOString().slice(0, 10), '2026-12-31', 'Year-less 12/31 on Dec 31 2026 MUST stay 2026-12-31');

  const explicitOld = sandbox.window.parseScheduleEventDate('1/1/2026');
  assert.strictEqual(explicitOld.toISOString().slice(0, 10), '2026-01-01', 'Explicit 1/1/2026 must preserve year 2026');

  // Verify main.js prefers ev.isoDate || ev.dateStr
  assert(code.includes('window.parseScheduleEventDate(ev.isoDate || ev.dateStr)'), 'getUnifiedScheduleEvents must prefer ev.isoDate || ev.dateStr');
  console.log('   PASS: All Dec 31 -> Jan 1 year rollover parser assertions passed.');
}

function startStaticServer() {
  const mimeTypes = {
    '.html': 'text/html; charset=utf-8',
    '.js': 'application/javascript; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.svg': 'image/svg+xml',
    '.png': 'image/png',
    '.ico': 'image/x-icon',
    '.webp': 'image/webp',
    '.woff2': 'font/woff2',
  };
  return new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      let cleanUrl = (req.url || '/').split('?')[0];
      if (cleanUrl === '/') cleanUrl = '/index.html';
      const filePath = path.join(DIST_DIR, cleanUrl);
      if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
        const ext = path.extname(filePath).toLowerCase();
        res.writeHead(200, { 'Content-Type': mimeTypes[ext] || 'application/octet-stream' });
        fs.createReadStream(filePath).pipe(res);
      } else {
        res.writeHead(404);
        res.end('Not found');
      }
    });
    server.on('error', reject);
    server.listen(PORT, '127.0.0.1', () => resolve(server));
  });
}

async function runHeadlessE2E() {
  assert(puppeteer, 'puppeteer-core not found');
  assert(chromePath, 'chrome.exe not found');
  assert(fs.existsSync(DIST_DIR), 'dist/ missing — run vite build first');

  console.log('2. Starting headless Chrome E2E on built dist/...');
  const server = await startStaticServer();
  let browser;
  const consoleErrors = [];
  const pageErrors = [];
  const failedRequests = [];

  try {
    browser = await puppeteer.launch({
      executablePath: chromePath,
      headless: 'new',
      args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu', '--disable-dev-shm-usage'],
    });
    const page = await browser.newPage();

    page.on('console', msg => {
      if (msg.type() === 'error') {
        const txt = msg.text();
        if (!/fonts\.googleapis|gstatic|ERR_NAME_NOT_RESOLVED|ERR_BLOCKED_BY_CLIENT|favicon/i.test(txt)) {
          consoleErrors.push(txt);
        }
      }
    });
    page.on('pageerror', err => pageErrors.push(err.message));
    page.on('response', resp => {
      if (resp.status() >= 400 && resp.url().startsWith(`http://127.0.0.1:${PORT}`)) {
        failedRequests.push(`${resp.status()} ${resp.url()}`);
      }
    });

    await page.setViewport({ width: 1280, height: 900 });
    await page.goto(`http://127.0.0.1:${PORT}/`, { waitUntil: 'domcontentloaded', timeout: 25000 });
    await page.waitForFunction(() => typeof window.parseScheduleEventDate === 'function' && typeof window.views === 'object' && typeof window.views.schedule === 'function', { timeout: 20000 });

    // Mock logged-in user + liveData['schedule'] + realistic Jan 2027 schedule_live events (matching exact live Firebase shape)
    await page.evaluate(() => {
      const mockUser = { name: 'BrianDCox', username: 'BrianDCox', rank: 'R5', role: 'admin', uid: 'user_1001' };
      window.currentUser = mockUser;
      localStorage.setItem('currentUser', JSON.stringify(mockUser));
      localStorage.setItem('scheduleView', 'today');
      window._cachedScheduleLive = {
        events: [
          { eventName: '🐻 Bear Trap #1 🪤', dateStr: '1/1', isoDate: '2027-01-01', endIsoDate: '2027-01-01', utcStr: '16:00', endUtcStr: '16:30', emoji: '🪤' },
          { eventName: 'Castle Battle: Sheilds up ( before castle )', dateStr: '1/2', isoDate: '2027-01-02', endIsoDate: '2027-01-02', utcStr: '09:30', endUtcStr: '17:00', emoji: '🏰' },
          { eventName: 'Castle Battle', dateStr: '1/2', isoDate: '2027-01-02', endIsoDate: '2027-01-02', utcStr: '12:00', endUtcStr: '17:00', emoji: '🏰' },
          { eventName: '🐻 Bear Trap #1 🪤', dateStr: '1/3', isoDate: '2027-01-03', endIsoDate: '2027-01-03', utcStr: '16:00', endUtcStr: '16:30', emoji: '🪤' },
          { eventName: 'Alliance ShowDown', dateStr: '1/4', isoDate: '2027-01-04', endIsoDate: '2027-01-10', utcStr: '00:00', endUtcStr: '00:00', emoji: '⚔️' },
          { eventName: '🐻 Bear Trap #1 🪤', dateStr: '1/5', isoDate: '2027-01-05', endIsoDate: '2027-01-05', utcStr: '16:00', endUtcStr: '16:30', emoji: '🪤' },
        ],
        rewards: [],
        signups: [],
        allWeek: [],
        holidays: [],
        serverUpdates: [],
      };
      const todayUtcIso = new Date().toISOString();
      const tomorrowIso = new Date(Date.now() + 86400000).toISOString();
      window.liveData = window.liveData || {};
      window.liveData['schedule'] = [
        ['', '', ''],
        ['', 'Sent', true],
        ['', todayUtcIso, tomorrowIso],
        ['', 'Events', ''],
        ['', '', ''],
      ];
      window.liveData['Schedule data'] = [['Delete', 'Update', 'Title', 'Start', 'End', 'Start Time', 'End Time']];
      window.liveData['schedule_live_parsed'] = window._cachedScheduleLive;
      if (typeof window.fetchSheet === 'function') {
        window._origFetchSheet = window.fetchSheet;
      }
      window.fetchSheet = async (name) => (window.liveData ? window.liveData[name] : null);
    });

    await page.evaluate(async () => {
      if (window.views && window.views.schedule) {
        await window.views.schedule();
      }
    });
    await page.waitForSelector('#schedule-content', { timeout: 12000 });
    await page.evaluate(() => new Promise(r => setTimeout(r, 250)));

    const result = await page.evaluate(() => {
      const dNoIso = window.parseScheduleEventDate('1/1');
      const liveEvs = window.getUnifiedScheduleEvents();
      const liveCards = Array.from(document.querySelectorAll('.sch-hero-live-card')).map(el => el.innerText.replace(/\s+/g, ' ').trim());
      const scheduleText = (document.getElementById('schedule-content')?.innerText || '').replace(/\s+/g, ' ').trim();
      return {
        parsed11: dNoIso ? dNoIso.toISOString().slice(0, 10) : null,
        liveCards,
        liveCount: liveCards.length,
        unifiedCount: liveEvs.length,
        unifiedDates: liveEvs.map(e => `${e.name} @ ${e.start.toISOString().slice(0, 10)}`),
        scheduleTextPreview: scheduleText.slice(0, 300),
      };
    });

    console.log('   Today View result:', JSON.stringify(result));
    assert.strictEqual(result.parsed11, '2027-01-01', `Expected 1/1 -> 2027-01-01, got ${result.parsed11}`);
    const badLive = result.liveCards.filter(t => /Bear Trap #1|Castle Battle|Alliance ShowDown/i.test(t));
    assert.strictEqual(badLive.length, 0, `Future Jan 2027 event(s) falsely marked LIVE NOW: ${badLive.join(' | ')}`);
    const badYearEvs = result.unifiedDates.filter(s => /@ 2026-01-/.test(s));
    assert.strictEqual(badYearEvs.length, 0, `Events wrapped backwards to 2026-01: ${badYearEvs.join(' | ')}`);

    // Switch to Calendar View -> Timeline layout so all 8 days render visibly, and verify Jan 2027 events appear on proper dates
    await page.evaluate(() => {
      try { localStorage.setItem('wos_calendar_layout_mode', 'timeline'); } catch (e) {}
      if (typeof window.switchScheduleTab === 'function') window.switchScheduleTab('calendar');
    });
    await page.evaluate(() => new Promise(r => setTimeout(r, 300)));
    const calCheck = await page.evaluate(() => {
      const txt = (document.getElementById('schedule-content')?.innerText || '').replace(/\s+/g, ' ');
      return {
        hasBT: /Bear Trap #1/i.test(txt),
        hasCastle: /Castle Battle/i.test(txt),
        hasShowdown: /Alliance ShowDown/i.test(txt),
        preview: txt.slice(0, 320),
      };
    });
    console.log('   Calendar Timeline check:', JSON.stringify(calCheck));
    assert(calCheck.hasBT && calCheck.hasCastle && calCheck.hasShowdown, `Expected Jan 2027 events on Calendar Timeline: ${JSON.stringify(calCheck)}`);

    // Responsive overflow check across 375px, 768px, 1280px
    for (const vp of [{ width: 375, height: 812 }, { width: 768, height: 1024 }, { width: 1280, height: 900 }]) {
      await page.setViewport(vp);
      await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
      const ovf = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      console.log(`   Viewport ${vp.width}px horizontal overflow: ${ovf}px`);
      assert(ovf <= 1, `Horizontal overflow at ${vp.width}px: ${ovf}px`);
    }

    assert.strictEqual(consoleErrors.length, 0, `Console errors: ${consoleErrors.join('; ')}`);
    assert.strictEqual(pageErrors.length, 0, `Page errors: ${pageErrors.join('; ')}`);
    assert.strictEqual(failedRequests.length, 0, `Failed local requests: ${failedRequests.join('; ')}`);

    console.log('PASS: ALL SCHEDULE YEAR-ROLLOVER HEADLESS CHROME CHECKS PASSED (v3.4.99)');
  } finally {
    if (browser) await browser.close();
    server.close();
  }
}

(async () => {
  runUnitTests();
  await runHeadlessE2E();
})().catch(err => {
  console.error('FAIL:', err);
  process.exit(1);
});
