// tools/test_v3484_birthdays_headless.cjs
const http = require('http');
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const { execSync } = require('child_process');

const PORT = 8145;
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
  console.log('🧪 Static & Config Verification: v3.4.84 Member Birthdays...');
  execSync('node --check main.js', { cwd: ROOT_DIR, stdio: 'pipe' });

  const mainJs = fs.readFileSync(path.join(ROOT_DIR, 'main.js'), 'utf8');
  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'package.json'), 'utf8'));
  const ver = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'version.json'), 'utf8'));
  const pubVer = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'public/version.json'), 'utf8'));
  const swJs = fs.readFileSync(path.join(ROOT_DIR, 'public/sw.js'), 'utf8');
  const indexHtml = fs.readFileSync(path.join(ROOT_DIR, 'index.html'), 'utf8');
  const changelog = fs.readFileSync(path.join(ROOT_DIR, 'CHANGELOG.md'), 'utf8');
  const pubChangelog = fs.readFileSync(path.join(ROOT_DIR, 'public/CHANGELOG.md'), 'utf8');

  const verParts = pkg.version.split('.').map(Number);
  assert(
    verParts[0] > 3 || (verParts[0] === 3 && (verParts[1] > 4 || (verParts[1] === 4 && verParts[2] >= 84))),
    `package.json must be >= 3.4.84, got ${pkg.version}`
  );
  assert.strictEqual(ver.version, pkg.version, 'version.json must match package.json');
  assert.strictEqual(pubVer.version, pkg.version, 'public/version.json must match package.json');
  assert(swJs.includes(`wos-bdc-pwa-v${pkg.version}`), `sw.js CACHE_NAME must match v${pkg.version}`);
  assert(indexHtml.includes(`v${pkg.version}`), `index.html must include v${pkg.version}`);
  assert(changelog.includes('## [3.4.84]'), 'CHANGELOG.md must include 3.4.84');
  assert(pubChangelog.includes('## [3.4.84]'), 'public/CHANGELOG.md must include 3.4.84');

  // Ensure zero user-facing bot / GateKeeper / auto-post text in Account Hub birthday block or modal
  assert(mainJs.includes('id="accHubBirthdayRow"'), 'Account Hub birthday row missing');
  assert(mainJs.includes('id="editProfileBirthdayMonth"'), 'Edit Profile birthday month missing');
  assert(mainJs.includes('id="editProfileBirthdayDay"'), 'Edit Profile birthday day missing');
  assert(mainJs.includes('id="editProfileBirthdayYear"'), 'Edit Profile birthday year missing');
  assert(mainJs.includes('id="udbEditBirthdayBlock"'), 'Admin drawer birthday block missing');
  assert(!mainJs.includes('Auto-post Happy Birthday'), 'Must not include user-facing auto-post toggle');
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
        if (txt === 'Failed to load resource: net::ERR_FAILED' && abortedExternalUrls.has(locUrl)) {
          return;
        }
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
      () => Boolean(window.parseBirthdayParts && window.normalizeBirthdayValue && window.formatBirthdayDisplay && window.views && window.views.account && window.views.admin && window.openEditProfileModal),
      { timeout: 15000 }
    );
    // Allow initial offline Firebase onAuthStateChanged to settle before injecting mock session
    await page.waitForFunction(() => document.getElementById('app')?.innerText?.includes('Claim Your Chief Profile') || document.readyState === 'complete', { timeout: 5000 }).catch(() => {});
    await new Promise(r => setTimeout(r, 1000));

    // Test 1: Pure date parsing/validation helpers
    const helperRes = await page.evaluate(() => ({
      mmdd: window.parseBirthdayParts('05-14'),
      full: window.parseBirthdayParts('1990-05-14'),
      leapOk: window.parseBirthdayParts('02-29'),
      leapBadYr: window.parseBirthdayParts('2023-02-29'),
      feb30: window.parseBirthdayParts('02-30'),
      normEmpty: window.normalizeBirthdayValue('', '', ''),
      normPartial: window.normalizeBirthdayValue('05', '', ''),
      normMmDd: window.normalizeBirthdayValue('05', '14', ''),
      normFull: window.normalizeBirthdayValue('05', '14', '1990'),
      normBadYr: window.normalizeBirthdayValue('05', '14', '90'),
      fmtMmDd: window.formatBirthdayDisplay('05-14'),
      fmtFull: window.formatBirthdayDisplay('1990-05-14')
    }));
    assert.deepStrictEqual(helperRes.mmdd, { month: '05', day: '14', year: '' });
    assert.deepStrictEqual(helperRes.full, { month: '05', day: '14', year: '1990' });
    assert.deepStrictEqual(helperRes.leapOk, { month: '02', day: '29', year: '' });
    assert.strictEqual(helperRes.leapBadYr, null);
    assert.strictEqual(helperRes.feb30, null);
    assert.strictEqual(helperRes.normEmpty, '');
    assert.strictEqual(helperRes.normPartial, null);
    assert.strictEqual(helperRes.normMmDd, '05-14');
    assert.strictEqual(helperRes.normFull, '1990-05-14');
    assert.strictEqual(helperRes.normBadYr, null);
    assert.strictEqual(helperRes.fmtMmDd, 'May 14');
    assert.strictEqual(helperRes.fmtFull, 'May 14, 1990');
    console.log('  ✅ Test 1 PASSED: Birthday parsing, validation, leap-year & formatting');

    // Test 2: Account Hub empty state -> clicks + Add Birthday -> opens Edit Profile modal (zero toggle/bot wording)
    const emptyHubCheck = await page.evaluate(async () => {
      window.currentUser = {
        uid: 'uid-bday-test',
        gameId: '999000111',
        name: 'FrostTest',
        email: 'member@test.local',
        furnaceLevel: 'FC 5',
        birthday: '',
        membershipStatus: 'active'
      };
      localStorage.setItem('cached_current_user', JSON.stringify(window.currentUser));
      window.rosterCache = {};
      window.idToNameMap = { '999000111': 'FrostTest' };
      await window.views.account('Profile');
      const row = document.getElementById('accHubBirthdayRow');
      const addBtn = document.getElementById('accHubAddBirthdayBtn');
      const rowText = row ? row.innerText : '';
      if (addBtn) addBtn.click();
      for (let i = 0; i < 40 && !document.getElementById('editProfileBirthdayMonth'); i++) {
        await new Promise(r => setTimeout(r, 100));
      }
      const modal = document.getElementById('editProfileModalOverlay');
      const modalText = modal ? modal.innerText : '';
      const hasMonth = Boolean(document.getElementById('editProfileBirthdayMonth'));
      const hasDay = Boolean(document.getElementById('editProfileBirthdayDay'));
      const hasYear = Boolean(document.getElementById('editProfileBirthdayYear'));
      const hasCheckbox = Boolean(modal && modal.querySelector('input[type="checkbox"]'));

      // Verify Month=Feb clamps Day options to 29 (optional year) and 28 (non-leap year 2023)
      const mSel = document.getElementById('editProfileBirthdayMonth');
      const dSel = document.getElementById('editProfileBirthdayDay');
      const yInp = document.getElementById('editProfileBirthdayYear');
      if (!mSel || !dSel || !yInp) {
        return {
          debugMissingInputs: true,
          hasRow: Boolean(row),
          hasAddBtn: Boolean(addBtn),
          rowText,
          modalOpened: Boolean(modal),
          modalText,
          appText: (document.getElementById('app')?.innerText || '').slice(0, 200)
        };
      }
      mSel.value = '02';
      mSel.dispatchEvent(new Event('change'));
      const febNoYearMax = dSel.options.length - 1;
      yInp.value = '2023';
      yInp.dispatchEvent(new Event('change'));
      const feb2023Max = dSel.options.length - 1;

      // Clear button resets all 3 inputs
      mSel.value = '05';
      mSel.dispatchEvent(new Event('change'));
      dSel.value = '14';
      document.getElementById('editProfileBirthdayClearBtn')?.click();
      const cleared = { m: mSel.value, d: dSel.value, y: yInp.value };

      if (modal) modal.remove();
      return {
        hasRow: Boolean(row),
        hasAddBtn: Boolean(addBtn),
        rowText,
        modalOpened: Boolean(modal),
        modalText,
        hasMonth,
        hasDay,
        hasYear,
        hasCheckbox,
        febNoYearMax,
        feb2023Max,
        cleared
      };
    });
    if (!emptyHubCheck.hasRow || emptyHubCheck.debugMissingInputs) {
      console.log('DEBUG emptyHubCheck:', JSON.stringify(emptyHubCheck));
    }
    assert.strictEqual(emptyHubCheck.hasRow, true, 'Account Hub birthday row must render');
    assert.strictEqual(emptyHubCheck.hasAddBtn, true, 'Empty birthday must show + Add Birthday button');
    assert.strictEqual(emptyHubCheck.modalOpened, true, 'Clicking + Add Birthday must open Edit Profile modal');
    assert.strictEqual(emptyHubCheck.hasMonth && emptyHubCheck.hasDay && emptyHubCheck.hasYear, true, 'Modal must show Month/Day/Year inputs');
    assert.strictEqual(emptyHubCheck.hasCheckbox, false, 'Edit Profile modal must have NO opt-in checkbox/toggle');
    assert(!/gatekeeper|auto-post|shout-?out|bot\b/i.test(emptyHubCheck.rowText), `Account Hub row leaked bot copy: ${emptyHubCheck.rowText}`);
    assert(!/gatekeeper|auto-post|shout-?out|bot\b/i.test(emptyHubCheck.modalText), `Edit Profile modal leaked bot copy: ${emptyHubCheck.modalText}`);
    assert.strictEqual(emptyHubCheck.febNoYearMax, 29, 'Feb without year must allow 29 days');
    assert.strictEqual(emptyHubCheck.feb2023Max, 28, 'Feb 2023 must clamp to 28 days');
    assert.deepStrictEqual(emptyHubCheck.cleared, { m: '', d: '', y: '' }, 'Clear button must reset Month/Day/Year');
    console.log('  ✅ Test 2 PASSED: Account Hub empty state, modal UX, day clamping & zero bot wording');

    // Test 3: Populated Account Hub shows "May 14" & Admin Drawer populates main vs hides for alt
    const populatedCheck = await page.evaluate(async () => {
      window.currentUser = {
        uid: 'uid-bday-test',
        gameId: '999000111',
        name: 'FrostTest',
        email: 'member@test.local',
        furnaceLevel: 'FC 5',
        birthday: '05-14',
        membershipStatus: 'active'
      };
      localStorage.setItem('cached_current_user', JSON.stringify(window.currentUser));
      await window.views.account('Profile');
      const valText = document.getElementById('accHubBirthdayValue')?.textContent || '';

      window.currentUser = { uid: 'uid-brian', gameId: '318843189', name: 'BrianDCox' };
      window.systemAdmins = { '318843189': 'R5' };
      await window.views.admin('tab-users');

      window.openAdminPlayerEditorDrawer({
        rowKey: 'user:uid-main',
        uid: 'uid-main',
        ownerUid: 'uid-main',
        isAlt: false,
        isClaimed: true,
        name: 'MainChief',
        gameId: '555666777',
        email: 'main@test.local',
        furnace: 'FC 6',
        birthday: '1990-05-14',
        membershipStatus: 'active',
        role: 'Member',
        alts: []
      });
      const mainBlockDisplay = document.getElementById('udbEditBirthdayBlock')?.style.display;
      const mainVals = {
        m: document.getElementById('udbEditBirthdayMonth')?.value,
        d: document.getElementById('udbEditBirthdayDay')?.value,
        y: document.getElementById('udbEditBirthdayYear')?.value
      };

      window.openAdminPlayerEditorDrawer({
        rowKey: 'alt:uid-main:111222333',
        uid: 'uid-main',
        ownerUid: 'uid-main',
        ownerName: 'MainChief',
        isAlt: true,
        isClaimed: true,
        name: 'FarmAlt',
        gameId: '111222333',
        furnace: '30',
        membershipStatus: 'active',
        role: 'Member',
        alts: []
      });
      const altBlockDisplay = document.getElementById('udbEditBirthdayBlock')?.style.display;
      document.getElementById('adminPlayerEditorDrawer')?.close();

      return { valText, mainBlockDisplay, mainVals, altBlockDisplay };
    });
    assert.strictEqual(populatedCheck.valText, 'May 14', `Expected May 14, got ${populatedCheck.valText}`);
    assert.strictEqual(populatedCheck.mainBlockDisplay, 'block', 'Admin drawer must show birthday block for main accounts');
    assert.deepStrictEqual(populatedCheck.mainVals, { m: '05', d: '14', y: '1990' }, 'Admin drawer must populate saved birthday');
    assert.strictEqual(populatedCheck.altBlockDisplay, 'none', 'Admin drawer must hide birthday block for linked alts');
    console.log('  ✅ Test 3 PASSED: Populated Profile ID card + R4/R5 Edit Player drawer');

    // Test 4: Responsive layout overflow audit (375px, 768px, 1280px)
    for (const vp of [{ width: 375, height: 812 }, { width: 768, height: 1024 }, { width: 1280, height: 800 }]) {
      await page.setViewport(vp);
      await page.evaluate(async () => {
        await window.views.account('Profile');
      });
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
      assert.strictEqual(overflow, false, `Account Hub overflow detected at ${vp.width}px`);
    }
    console.log('  ✅ Test 4 PASSED: Zero horizontal overflow at 375px, 768px, and 1280px');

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
  console.log('🎉 ALL v3.4.84 MEMBER BIRTHDAY CHECKS PASSED!');
})().catch(err => {
  console.error('❌ v3.4.84 birthday verification failed:', err);
  process.exit(1);
});
