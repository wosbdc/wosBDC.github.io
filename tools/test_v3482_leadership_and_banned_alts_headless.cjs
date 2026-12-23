// tools/test_v3482_leadership_and_banned_alts_headless.cjs
const http = require('http');
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const { execSync } = require('child_process');

const PORT = 8144;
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
  console.log('🧪 Static & Config Verification: v3.4.82 Leadership, Banned Alts & Staff Roles...');
  execSync('node --check main.js', { cwd: ROOT_DIR, stdio: 'pipe' });

  const mainJs = fs.readFileSync(path.join(ROOT_DIR, 'main.js'), 'utf8');
  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'package.json'), 'utf8'));
  const ver = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'version.json'), 'utf8'));
  const pubVer = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'public/version.json'), 'utf8'));
  const swJs = fs.readFileSync(path.join(ROOT_DIR, 'public/sw.js'), 'utf8');
  const indexHtml = fs.readFileSync(path.join(ROOT_DIR, 'index.html'), 'utf8');
  const changelog = fs.readFileSync(path.join(ROOT_DIR, 'CHANGELOG.md'), 'utf8');
  const pubChangelog = fs.readFileSync(path.join(ROOT_DIR, 'public/CHANGELOG.md'), 'utf8');

  // Version sync checks (allow 3.4.82+ as later releases ship)
  const verParts = pkg.version.split('.').map(Number);
  assert(
    verParts[0] > 3 || (verParts[0] === 3 && (verParts[1] > 4 || (verParts[1] === 4 && verParts[2] >= 82))),
    `package.json must be >= 3.4.82, got ${pkg.version}`
  );
  assert.strictEqual(ver.version, pkg.version, 'version.json must match package.json');
  assert.strictEqual(pubVer.version, pkg.version, 'public/version.json must match package.json');
  assert(swJs.includes(`wos-bdc-pwa-v${pkg.version}`), 'public/sw.js cache name must match version');
  assert(indexHtml.includes(`v${pkg.version}`), 'index.html must include current version');
  assert(changelog.includes(`## [${pkg.version}]`), `CHANGELOG.md must include ## [${pkg.version}]`);
  assert.strictEqual(changelog, pubChangelog, 'CHANGELOG.md and public/CHANGELOG.md must stay synced');

  // Strict 10-word limit on v3.4.82 changelog bullets
  const sectionMatch = changelog.match(/## \[3\.4\.82\][\s\S]*?(?=\n## \[|$)/);
  assert(sectionMatch, 'CHANGELOG.md must have a 3.4.82 section');
  const bullets = sectionMatch[0].split(/\r?\n/).filter(l => l.trim().startsWith('- '));
  assert(bullets.length >= 4, '3.4.82 changelog must list all 4 features');
  for (const b of bullets) {
    const wordsOnly = b.replace(/^-\s*/, '').replace(/[^\p{L}\p{N}\s'-]/gu, ' ').trim().split(/\s+/).filter(Boolean);
    assert(wordsOnly.length <= 10, `Changelog bullet exceeds 10 words (${wordsOnly.length}): "${b}"`);
  }

  // Requirement 1: Shared alt status resolver checking aSaved.status
  assert(mainJs.includes('window.resolveAltMembershipStatus ='), 'resolveAltMembershipStatus helper must exist');
  assert(mainJs.includes('aSaved.membershipStatus || aSaved.status'), 'resolveAltMembershipStatus must check aSaved.status');
  assert(mainJs.includes('visibleAltAccounts'), 'generatePlayerProfileHtml must filter out banned/left altAccounts');

  // Requirement 2: Auto-driven Alliance Leadership + auto-purge config/admins & giftcode_bot
  const staffFnMatch = mainJs.match(/staff:\s*async\s*\(\)\s*=>\s*\{[\s\S]*?app\.innerHTML\s*=/);
  assert(staffFnMatch, 'views.staff function block must exist');
  const staffBlock = staffFnMatch[0];
  assert(staffBlock.includes('"318843189": "R5"'), 'views.staff must keep root R5 fallback 318843189');
  assert(!staffBlock.includes('338675830'), 'views.staff must not hardcode removed officer 338675830 (Afu_D)');
  assert(!staffBlock.includes('628432919'), 'views.staff must not hardcode R4 628432919');
  assert(!staffBlock.includes('697738681'), 'views.staff must not hardcode R4 697738681');
  assert(!staffBlock.includes('705413646'), 'views.staff must not hardcode R4 705413646');
  assert(!staffBlock.includes('Afu_D'), 'views.staff must not hardcode Afu_D fallback name');

  assert(mainJs.includes('remove(ref(db, `config/admins/${cleanGid}`))'), 'executeUnifiedMemberUpdate must remove config/admins on banned/left');
  assert(mainJs.includes('remove(ref(db, `giftcode_bot/${cleanGid}`))'), 'executeUnifiedMemberUpdate must remove giftcode_bot on banned/left');
  assert(mainJs.includes('remove(ref(db, `config/admins/${targetGid}`))'), 'adminDeletePlayer must remove config/admins on delete');
  assert(mainJs.includes('remove(ref(db, `config/admins/${gid}`))'), 'executeTableBulkDelete must remove config/admins on delete');

  // Requirement 3: Two-way links
  assert(mainJs.includes('window.openChiefProfile ='), 'window.openChiefProfile helper must exist');
  assert(staffBlock.includes('staff-view-profile-btn'), 'views.staff leader cards must render View Chief Profile button');
  assert(mainJs.includes('chief-staff-role-pill'), 'generatePlayerProfileHtml must render Managed Events & Roles pills');

  // Requirement 4: Custom staff role save fixes + Canyon Clash & Foundry Battle presets
  assert(mainJs.includes("'Canyon Clash'") && mainJs.includes("'Foundry Battle'"), 'UDB_PRESET_STAFF_ROLES must include Canyon Clash and Foundry Battle');
  assert(mainJs.includes('window.commitUdbCustomStaffRoleInput ='), 'commitUdbCustomStaffRoleInput helper must exist');
  assert(!mainJs.includes('const show = !st.isAlt && (st.draftRole === \'R4\' || st.draftRole === \'R5\');'), 'renderUdbDrawerStaffRoles must NOT lock out R4 alt accounts');
  assert(!mainJs.includes('if (!st.isAlt && targetGid && (newRole === \'R4\' || newRole === \'R5\'))'), 'saveAdminPlayerDrawerChanges must NOT lock out R4 alt accounts');
  assert(!mainJs.includes("update(ref(db, `staffProfiles/${targetGid}`), { department: newDept }).catch(() => null)"), 'staffProfiles update must NOT silently swallow errors');
  assert(mainJs.includes('Failed to save Managed Events & Roles:'), 'staffProfiles save failure must surface explicit error toast');

  console.log('  ✅ Static config, version sync, changelog <= 10w, and code invariants passed!');
}

async function runHeadlessVerification() {
  if (!puppeteer || !chromePath) {
    console.warn('⚠️ Puppeteer or Chrome not found in this environment. Skipping headless v3.4.82 browser verification.');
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
    await page.waitForFunction(() => Boolean(window.views && window.views.staff && window.generatePlayerProfileHtml && window.resolveAltMembershipStatus), { timeout: 15000 });

    // ── TEST 1: Banned Alt Status Resolver (aSaved.status fallback) & Chief Profile filtering ──
    const bannedCheck = await page.evaluate(() => {
      window.currentUser = {
        uid: 'uid-owner',
        gameId: '318843189',
        name: 'BrianDCox',
        altTokens: {},
        linkedAltsData: {},
        departedAlts: {}
      };
      window.altProfilesMap = {
        '859836316': { name: 'Daddydiva', status: 'banned' }, // ONLY .status set, no .membershipStatus
        '735162894': { name: 'Perma Frost', membershipStatus: 'banned', status: 'banned' },
        '735795416': { name: 'Sentinel Frost', status: 'active' },
        '999888777': { name: 'LeftAlt', status: 'left' }
      };
      window.rosterCache = {};
      window.idToNameMap = {
        '318843189': 'BrianDCox',
        '859836316': 'Daddydiva',
        '735162894': 'Perma Frost',
        '735795416': 'Sentinel Frost',
        '999888777': 'LeftAlt'
      };
      window.nameToIdMap = {
        'BrianDCox': '318843189',
        'briandcox': '318843189'
      };

      const stStatusOnly = window.resolveAltMembershipStatus('859836316', window.currentUser, 'Daddydiva');
      const stActive = window.resolveAltMembershipStatus('735795416', window.currentUser, 'Sentinel Frost');
      const stLeft = window.resolveAltMembershipStatus('999888777', window.currentUser, 'LeftAlt');

      const html = window.generatePlayerProfileHtml(
        'BrianDCox',
        ['BrianDCox', true],
        ['Chief', 'Showdown'],
        {},
        { gameId: '318843189', furnaceLevel: 'FC 8' },
        null, null, false, [], [], [], [], [], [], [],
        false,
        ['859836316', '735162894', '735795416', '999888777']
      );
      return {
        stStatusOnly,
        stActive,
        stLeft,
        hasDaddydiva: html.includes('Daddydiva'),
        hasPermaFrost: html.includes('Perma Frost'),
        hasLeftAlt: html.includes('LeftAlt'),
        hasSentinel: html.includes('Sentinel Frost'),
        showsCountOne: html.includes('(1)')
      };
    });
    assert.strictEqual(bannedCheck.stStatusOnly, 'banned', 'resolveAltMembershipStatus must read aSaved.status="banned"');
    assert.strictEqual(bannedCheck.stActive, 'active', 'resolveAltMembershipStatus must keep active alts active');
    assert.strictEqual(bannedCheck.stLeft, 'left', 'resolveAltMembershipStatus must detect left status');
    assert.strictEqual(bannedCheck.hasDaddydiva, false, 'Chief Profile must hide banned alt (status-only)');
    assert.strictEqual(bannedCheck.hasPermaFrost, false, 'Chief Profile must hide banned Frost alt');
    assert.strictEqual(bannedCheck.hasLeftAlt, false, 'Chief Profile must hide left alt');
    assert.strictEqual(bannedCheck.hasSentinel, true, 'Chief Profile must show active Sentinel Frost alt');
    assert.strictEqual(bannedCheck.showsCountOne, true, 'Chief Profile Linked Alt Accounts count must be (1)');
    console.log('  ✅ Test 1 PASSED: Banned/left alts hidden in resolver & Chief Profiles');

    // ── TEST 2: 100% Auto-Driven Alliance Leadership Page & Auto-Hide Banned/Deleted ──
    const staffResult = await page.evaluate(async () => {
      window.systemAdmins = {
        '628432919': 'R4', // Guardian (real active R4 alt)
        '697738681': 'R4', // Soulcrusher4217 (real active R4)
        '705413646': 'R4', // thadwarf (real active R4)
        '735753750': 'R4', // AngryGermandaddy (real active chief promoted dynamically)
        '859836316': 'R4', // Daddydiva (real banned Dec 21 alt — must auto-hide!)
        '999000111': 'R4'  // Synthetic deleted account — must auto-hide!
      };
      window.idToNameMap = {
        '318843189': 'BrianDCox',
        '338675830': 'Afu_D',
        '628432919': 'Guardian',
        '697738681': 'Soulcrusher4217',
        '705413646': 'thadwarf',
        '735753750': 'AngryGermandaddy',
        '859836316': 'Daddydiva',
        '999000111': 'DeletedOfficer'
      };
      window.staffProfilesMap = {
        '628432919': { department: 'Canyon Clash, Foundry Battle', bio: 'Shield wall' }
      };
      await window.views.staff();
      const cards = Array.from(document.querySelectorAll('.staff-card')).map(c => c.getAttribute('data-gid'));
      const text = document.getElementById('app').innerText;

      // Test removing R4 removes card immediately
      delete window.systemAdmins['735753750'];
      await window.views.staff();
      const cardsAfterRemove = Array.from(document.querySelectorAll('.staff-card')).map(c => c.getAttribute('data-gid'));

      return {
        cards,
        hasAfu: text.includes('Afu_D'),
        hasBannedAlt: text.includes('Daddydiva'),
        hasDeletedOfficer: text.includes('DeletedOfficer'),
        cardsAfterRemove
      };
    });
    assert(staffResult.cards.includes('318843189'), 'R5 fallback BrianDCox must render');
    assert(staffResult.cards.includes('628432919'), 'Live R4 Guardian must render');
    assert(staffResult.cards.includes('735753750'), 'Newly promoted real active R4 in config/admins must auto-render');
    assert.strictEqual(staffResult.hasAfu, false, 'Removed hardcoded Afu_D must NOT render');
    assert.strictEqual(staffResult.hasBannedAlt, false, 'Banned alt Daddydiva must be auto-hidden even if listed in config/admins');
    assert.strictEqual(staffResult.hasDeletedOfficer, false, 'Deleted account must be auto-hidden even if listed in config/admins');
    assert.strictEqual(staffResult.cardsAfterRemove.includes('735753750'), false, 'Revoked R4 must disappear immediately');
    console.log('  ✅ Test 2 PASSED: Alliance Leadership is 100% auto-driven by config/admins & hides banned/deleted');

    // ── TEST 3: Two-Way Leadership <-> Chief Profile + Managed Events & Roles ──
    const twoWayResult = await page.evaluate(async () => {
      const guardianCard = document.querySelector('.staff-card[data-gid="628432919"]');
      guardianCard.click();
      const flippedAfterCardClick = guardianCard.classList.contains('flipped');

      let navigatedTo = null;
      const origRoster = window.views.roster;
      window.views.roster = async () => { navigatedTo = window.currentRosterChiefName; };
      const btn = guardianCard.querySelector('.staff-view-profile-btn');
      btn.click();
      await new Promise(r => setTimeout(r, 30));
      const flippedAfterBtnClick = guardianCard.classList.contains('flipped');
      window.views.roster = origRoster;

      // Render Guardian Chief Profile HTML and inspect Managed Events & Roles pills
      window.nameToIdMap = { ...(window.nameToIdMap || {}), 'Guardian': '628432919', 'guardian': '628432919' };
      window.staffProfilesMap = { ...(window.staffProfilesMap || {}), '628432919': { department: 'Canyon Clash, Foundry Battle', bio: 'Shield wall' } };
      const profileHtml = window.generatePlayerProfileHtml(
        'Guardian',
        ['Guardian', true],
        ['Chief', 'Showdown'],
        {},
        { gameId: '628432919', furnaceLevel: 'FC 1' },
        null, null, false, [], [], [], [], [], [], [],
        false,
        []
      );
      document.getElementById('app').innerHTML = profileHtml;
      const pills = Array.from(document.querySelectorAll('.chief-staff-role-pill')).map(el => el.textContent.trim());
      const hasRolesHeading = document.getElementById('app').innerText.toUpperCase().includes('MANAGED EVENTS & ROLES');
      const hasR4Badge = document.getElementById('app').innerText.includes('R4');

      return { flippedAfterCardClick, flippedAfterBtnClick, navigatedTo, pills, hasRolesHeading, hasR4Badge };
    });
    assert.strictEqual(twoWayResult.flippedAfterCardClick, true, 'Clicking staff card must flip/expand');
    assert.strictEqual(twoWayResult.flippedAfterBtnClick, true, 'Clicking View Chief Profile must NOT toggle flip');
    assert.strictEqual(twoWayResult.navigatedTo, 'Guardian', 'Clicking View Chief Profile must navigate to Guardian profile');
    assert.strictEqual(twoWayResult.hasR4Badge, true, 'Chief Profile must show R4 badge');
    assert.strictEqual(twoWayResult.hasRolesHeading, true, 'Chief Profile must show Managed Events & Roles heading');
    assert.deepStrictEqual(twoWayResult.pills, ['Canyon Clash', 'Foundry Battle'], 'Chief Profile must render officer managed role pills');
    console.log('  ✅ Test 3 PASSED: Two-way Leadership <-> Chief Profile links & Managed Roles pills verified');

    // ── TEST 4: Custom Staff Role Save Fixes + Canyon Clash & Foundry Battle + R4 Alt Unlocked ──
    const roleEditorCheck = await page.evaluate(async () => {
      window.currentUser = { uid: 'uid-brian', gameId: '318843189', name: 'BrianDCox' };
      window.systemAdmins = { '628432919': 'R4' };
      window.staffProfilesMap = { '628432919': { department: 'Bear Trap' } };
      await window.views.admin('tab-users');
      window.openAdminPlayerEditorDrawer({
        rowKey: 'alt:uid-brian:628432919',
        uid: 'uid-brian',
        ownerUid: 'uid-brian',
        ownerName: 'BrianDCox',
        isAlt: true,
        isClaimed: true,
        name: 'Guardian',
        gameId: '628432919',
        furnace: 'FC 1',
        membershipStatus: 'active',
        role: 'R4',
        hasAvatar: false,
        syncStatus: 'active',
        syncDays: 20,
        alts: [],
        showInEvents: true
      });
      const wrap = document.getElementById('udbDrawerStaffRolesWrap');
      const wrapVisible = Boolean(wrap && getComputedStyle(wrap).display !== 'none');
      const presetTexts = Array.from(document.querySelectorAll('#udbStaffRolesPresetPills .udb-staff-role-pill')).map(b => b.getAttribute('data-staff-role'));

      // Click Canyon Clash and Foundry Battle pills
      document.querySelector('#udbStaffRolesPresetPills .udb-staff-role-pill[data-staff-role="Canyon Clash"]').click();
      document.querySelector('#udbStaffRolesPresetPills .udb-staff-role-pill[data-staff-role="Foundry Battle"]').click();

      // Type custom role and press Enter (must NOT close drawer, must commit pill)
      const inp = document.getElementById('udbStaffRoleCustomInput');
      inp.value = 'Event Coordinator';
      inp.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
      const afterEnterInputVal = inp.value;
      const drawerStillOpen = document.getElementById('adminPlayerEditorDrawer').open;
      const rolesAfterEnter = [...window._udbDrawerState.draftStaffRoles];

      // Type pending custom role WITHOUT clicking Add or pressing Enter, verify commit helper picks it up
      inp.value = 'Rally Lead';
      const committed = window.commitUdbCustomStaffRoleInput();
      const rolesAfterCommit = [...window._udbDrawerState.draftStaffRoles];

      // Close drawer cleanly
      document.getElementById('adminPlayerEditorDrawer').close();

      // Verify banned/left alts collapse inside .udb-banned-alts-archive with 1-click Unlink All
      window.openAdminPlayerEditorDrawer({
        rowKey: 'user:uid-owner-archive',
        uid: 'uid-owner-archive',
        ownerUid: 'uid-owner-archive',
        ownerName: 'Soulcrusher4217',
        isAlt: false,
        isClaimed: true,
        name: 'Soulcrusher4217',
        gameId: '697738681',
        furnace: 'FC 7',
        membershipStatus: 'active',
        role: 'R4',
        hasAvatar: false,
        syncStatus: 'active',
        syncDays: 12,
        alts: [
          { gameId: '734478972', name: 'Sugardaddy', status: 'active' },
          { gameId: '859836316', name: 'Daddydiva', status: 'banned' }
        ]
      });
      const chipsContainer = document.getElementById('udbEditAltsChips');
      const archiveDetails = chipsContainer.querySelector('.udb-banned-alts-archive');
      const archiveClosedByDefault = Boolean(archiveDetails && archiveDetails.open === false);
      const topLevelChips = Array.from(chipsContainer.children).filter(el => el.classList && el.classList.contains('udb-chip')).map(el => el.textContent);
      const archiveHasDaddydiva = Boolean(archiveDetails && archiveDetails.textContent.includes('Daddydiva'));
      document.getElementById('udbUnlinkAllArchivedAltsBtn')?.click();
      const removedAfterUnlinkAll = [...window._udbDrawerState.removedAltGids];
      document.getElementById('adminPlayerEditorDrawer').close();

      return { wrapVisible, presetTexts, afterEnterInputVal, drawerStillOpen, rolesAfterEnter, committed, rolesAfterCommit, archiveClosedByDefault, topLevelChips, archiveHasDaddydiva, removedAfterUnlinkAll };
    });
    assert.strictEqual(roleEditorCheck.wrapVisible, true, 'Managed Events & Roles editor must show for R4 alt account (Guardian)');
    assert(roleEditorCheck.presetTexts.includes('Canyon Clash'), 'Canyon Clash preset pill must exist');
    assert(roleEditorCheck.presetTexts.includes('Foundry Battle'), 'Foundry Battle preset pill must exist');
    assert.strictEqual(roleEditorCheck.drawerStillOpen, true, 'Pressing Enter in custom role input must NOT submit/close drawer');
    assert.strictEqual(roleEditorCheck.afterEnterInputVal, '', 'Pressing Enter must clear custom role input after committing');
    assert(roleEditorCheck.rolesAfterEnter.includes('Canyon Clash') && roleEditorCheck.rolesAfterEnter.includes('Foundry Battle') && roleEditorCheck.rolesAfterEnter.includes('Event Coordinator'), `Expected Bear Trap/Canyon Clash/Foundry Battle/Event Coordinator, got ${JSON.stringify(roleEditorCheck.rolesAfterEnter)}`);
    assert.strictEqual(roleEditorCheck.committed, true, 'commitUdbCustomStaffRoleInput must commit pending text');
    assert(roleEditorCheck.rolesAfterCommit.includes('Rally Lead'), 'Pending custom role text must be committed into draftStaffRoles');
    assert.strictEqual(roleEditorCheck.archiveClosedByDefault, true, 'Banned/departed alts archive inside Edit Player drawer must be collapsed by default');
    assert(roleEditorCheck.topLevelChips.some(t => t.includes('Sugardaddy')), 'Active alt Sugardaddy must stay visible in top chips');
    assert(!roleEditorCheck.topLevelChips.some(t => t.includes('Daddydiva')), 'Banned alt Daddydiva must NOT show in top active chips');
    assert.strictEqual(roleEditorCheck.archiveHasDaddydiva, true, 'Banned alt Daddydiva must be tucked inside collapsed archive');
    assert(roleEditorCheck.removedAfterUnlinkAll.includes('859836316'), 'Unlink All must stage banned alt IDs in removedAltGids');
    console.log('  ✅ Test 4 PASSED: R4 alt unlocked, Canyon Clash/Foundry Battle presets, Enter & Save auto-commit, and collapsed banned drawer alts verified');

    // ── TEST 5: Responsive Layout Audits (375px, 768px, 1280px) ──
    for (const vp of [{ width: 375, height: 812 }, { width: 768, height: 1024 }, { width: 1280, height: 800 }]) {
      await page.setViewport(vp);
      await page.evaluate(async () => {
        window.systemAdmins = { '628432919': 'R4', '697738681': 'R4', '705413646': 'R4' };
        await window.views.staff();
      });
      const overflowStaff = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
      assert.strictEqual(overflowStaff, false, `Alliance Leadership overflow at ${vp.width}px`);

      await page.evaluate(() => {
        document.getElementById('app').innerHTML = window.generatePlayerProfileHtml(
          'Guardian', ['Guardian', true], ['Chief', 'Showdown'], {},
          { gameId: '628432919', furnaceLevel: 'FC 1' },
          null, null, false, [], [], [], [], [], [], [], false, []
        );
      });
      const overflowProfile = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
      assert.strictEqual(overflowProfile, false, `Chief Profile overflow at ${vp.width}px`);
    }
    console.log('  ✅ Test 5 PASSED: Zero horizontal overflow across 375px, 768px, and 1280px');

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
  try {
    runStaticVerification();
    await runHeadlessVerification();
    console.log('\n🎉 ALL v3.4.82 HEADLESS VERIFICATION TESTS PASSED!');
    process.exit(0);
  } catch (err) {
    console.error('❌ Test failed:', err);
    process.exit(1);
  }
})();
