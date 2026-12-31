// tools/test_admin_users_option_a_headless.cjs
const http = require('http');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');

const PORT = 8142;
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
  console.log('🧪 Static & Config Verification: Option A Master Directory...');
  const mainJs = fs.readFileSync(path.join(ROOT_DIR, 'main.js'), 'utf8').replace(/\r\n/g, '\n');
  const styleCss = fs.readFileSync(path.join(ROOT_DIR, 'style.css'), 'utf8');
  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'package.json'), 'utf8'));
  const ver = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'version.json'), 'utf8'));
  const pubVer = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'public/version.json'), 'utf8'));
  const swJs = fs.readFileSync(path.join(ROOT_DIR, 'public/sw.js'), 'utf8');
  const changelog = fs.readFileSync(path.join(ROOT_DIR, 'CHANGELOG.md'), 'utf8');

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
  console.log('  ✅ main.js AST parsed cleanly');

  // Verify bloat removal & Option A structural markers
  assert(!mainJs.includes('id="adminStaffListContainer"'), 'Legacy stacked #adminStaffListContainer table must be removed');
  assert(!mainJs.includes('🌐 Global Chief List Filter</h4>'), 'Legacy stacked Global Chief List Filter card must be removed');
  assert(mainJs.includes('id="adminUsersToolsPopover"'), 'Header Tools popover must exist');
  assert(mainJs.includes('id="adminUsersSettingsPopover"'), 'Header Settings popover must exist');
  assert(mainJs.includes('window.openAdminPlayerEditorDrawer'), 'Slide-Over Player Editor drawer API must exist');
  assert(mainJs.includes('window.saveAdminPlayerDrawerChanges'), 'Slide-Over Player Editor save handler must exist');
  assert(mainJs.includes('window.setAdminStaffRole'), 'Unified setAdminStaffRole handler must exist');
  assert(mainJs.includes('window.executeTableBulkAssignAlt'), 'Bulk Assign Alt action must exist');
  assert(mainJs.includes('window.executeTableBulkCopySyncReminder'), 'Bulk Copy Sync Reminder action must exist');
  assert(mainJs.includes('window.executeTableBulkDelete'), 'Bulk Delete action must exist');
  assert(mainJs.includes('data-tab="staff"'), 'Staff population pill must exist');
  assert(mainJs.includes('window.fetchAccountAttendanceSnapshot ='), 'Shared fetchAccountAttendanceSnapshot helper must exist');
  assert(mainJs.includes('window.renderCompactAttendanceAccordionHtml ='), 'Shared renderCompactAttendanceAccordionHtml helper must exist');
  assert(mainJs.includes('id="accHubAttendanceWrap"'), 'Account Hub Combat & Records must include #accHubAttendanceWrap');
  assert(mainJs.includes('id="udbDrawerAttendanceWrap"'), 'Staff Edit Player drawer must include #udbDrawerAttendanceWrap');
  assert(mainJs.includes('window.getLiveEventActivityMap ='), 'getLiveEventActivityMap helper must exist');
  assert(mainJs.includes('window.resetPlayerLifetimeAttendance ='), 'resetPlayerLifetimeAttendance handler must exist');
  assert(mainJs.includes('⏳ Waiting for next event'), 'Inactive events must render Waiting for next event state');
  const indexHtml = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  assert(indexHtml.includes('id="navAdminMenuBtn"'), 'index.html must include #navAdminMenuBtn in top navbar');
  assert(mainJs.includes('navAdminMenuBtn'), 'main.js must toggle #navAdminMenuBtn visibility');
  assert(indexHtml.includes('id="mobileBottomNav"') && indexHtml.includes('id="mobileEventsSheet"'), 'index.html must include smartphone bottom nav and events sheet');
  assert(mainJs.includes('window.mobileBottomNavGo =') && mainJs.includes('window.toggleMobileEventsSheet ='), 'main.js must define mobile bottom nav handlers');

  assert(styleCss.includes('.udb-shell'), 'style.css must define .udb-shell');
  assert(styleCss.includes('dialog.udb-drawer-dialog'), 'style.css must style dialog.udb-drawer-dialog');
  assert(styleCss.includes('overscroll-behavior: contain'), 'Drawer/body must contain overscroll cleanly');
  assert(styleCss.includes('@supports (position-area: block-end)'), 'CSS Anchor Positioning progressive enhancement must exist');
  assert(styleCss.includes('#adminBulkFloatingToolbar.udb-bulk-bar'), 'Floating Bulk Action Bar styles must exist');

  // Version & App Store changelog rules
  assert.strictEqual(pkg.version, ver.version, 'package.json and version.json versions must match');
  assert.strictEqual(pkg.version, pubVer.version, 'package.json and public/version.json versions must match');
  assert(swJs.includes(`v${pkg.version}`), `public/sw.js must include v${pkg.version}`);
  assert(changelog.includes(`## [${pkg.version}]`), `CHANGELOG.md must include ## [${pkg.version}]`);
  const sectionMatch = changelog.match(new RegExp(`## \\[${pkg.version.replace(/\./g, '\\.')}\\][\\s\\S]*?(?=\\n## \\[|$)`));
  assert(sectionMatch, 'Current version section must exist in CHANGELOG.md');
  const bullets = sectionMatch[0].split('\n').map(l => l.trim()).filter(l => l.startsWith('- '));
  assert(bullets.length >= 1, 'Current version must have changelog bullets');
  for (const b of bullets) {
    const words = b.replace(/^-+\s*/, '').replace(/\*\*/g, '').split(/\s+/).filter(Boolean);
    assert(words.length <= 10, `Changelog bullet exceeds 10 tokens ("${b}"): got ${words.length}`);
  }
  console.log(`  ✅ Static structure & v${pkg.version} App Store changelog verified (${bullets.length} bullets <= 10 words)!`);
}

async function runHeadlessVerification() {
  if (!puppeteer || !chromePath) {
    console.warn('⚠️ Puppeteer or Chrome not found in this environment. Skipping headless Option A browser verification.');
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
      '.svg': 'image/svg+xml',
      '.ico': 'image/x-icon',
      '.jpg': 'image/jpeg',
      '.jpeg': 'image/jpeg',
      '.webp': 'image/webp'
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
  const failedRequests = [];

  let page = null;
  try {
    await browser.defaultBrowserContext().overridePermissions(`http://localhost:${PORT}`, ['clipboard-read', 'clipboard-write']);
    page = await browser.newPage();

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
        const txt = msg.text();
        if (!txt.includes('favicon') && !txt.includes('Failed to load resource')) consoleErrors.push(txt);
      }
    });
    page.on('pageerror', err => pageErrors.push(err.message));
    page.on('requestfailed', req => {
      if (req.url().startsWith(`http://localhost:${PORT}`)) {
        failedRequests.push(`${req.url()} (${req.failure()?.errorText || 'failed'})`);
      }
    });
    page.on('response', res => {
      if (res.url().startsWith(`http://localhost:${PORT}`) && res.status() >= 400) {
        httpErrors.push(`${res.status()} ${res.url()}`);
      }
    });

    await page.setViewport({ width: 1280, height: 900 });
    await page.goto(`http://localhost:${PORT}/index.html`, { waitUntil: 'domcontentloaded', timeout: 20000 });
    await page.waitForFunction(() => Boolean(window.views && typeof window.views.admin === 'function'), { timeout: 15000 });

    // Inject full R5 auth + mutable mock database + DB write interceptors
    await page.evaluate(async () => {
      const now = Date.now();
      const day = 86400000;

      window.currentUser = { uid: 'uid-r5', email: 'thadwarf@bdc.test', displayName: 'ThaDwarf' };
      window.isGoogleAuthVerified = async () => true;
      window.systemAdmins = { '318843189': 'R5', '203918442': 'R4' };
      window.getAdminLevel = (u) => {
        if (!u) return null;
        if (u.uid === 'uid-r5') return 'R5';
        const gid = String(u.gameId || '').trim();
        if (gid === '318843189') return 'R5';
        if (window.systemAdmins && window.systemAdmins[gid]) return window.systemAdmins[gid];
        if (u.role === 'R5' || u.role === 'R4') return u.role;
        return null;
      };
      window.isAdminUser = (u) => {
        const lvl = window.getAdminLevel(u);
        return lvl === 'R5' || lvl === 'R4';
      };
      window.customConfirm = async () => true;
      window.logAdminAction = () => {};

      window.__testMockDb = {
        rosterRegisteredOnly: false,
        roleWrites: [],
        unifiedUpdates: [],
        batchDeletes: [],
        profileOpens: [],
        rosterViewOpened: 0,
        lastClipboardText: '',
        users: {
          'uid-r5': {
            gameId: '318843189',
            name: 'ThaDwarf',
            chiefName: 'ThaDwarf',
            email: 'thadwarf@bdc.test',
            role: 'R5',
            furnaceLevel: 'FC10',
            membershipStatus: 'active',
            linkedGameIds: [],
            fcmToken: 'fcm-r5',
            giftCodeEnabled: true,
            playerTokenSavedAt: now - 2 * day
          },
          'uid-dwarfdaddy': {
            gameId: '203918442',
            name: 'Dwarfdaddy',
            chiefName: 'Dwarfdaddy',
            email: 'dwarfdaddy@bdc.test',
            role: 'R4',
            furnaceLevel: 'FC6',
            membershipStatus: 'active',
            linkedGameIds: ['900001001', '900001002'],
            altTokens: {
              '900001001': { nickname: 'Shrimpdwarf', gameId: '900001001', savedAt: now - 4 * day },
              '900001002': { nickname: 'DwarfFarm', gameId: '900001002', savedAt: now - 45 * day }
            },
            linkedAltsData: {
              '900001001': { name: 'Shrimpdwarf', gameId: '900001001', furnace: 'FC3', membershipStatus: 'active', showInEvents: true },
              '900001002': { name: 'DwarfFarm', gameId: '900001002', furnace: '30', membershipStatus: 'sleeping', showInEvents: false }
            },
            playerTokenSavedAt: now - 28 * day
          },
          'uid-sleepy': {
            gameId: '501002003',
            name: 'SleepyBear',
            chiefName: 'SleepyBear',
            email: 'sleepy@bdc.test',
            furnaceLevel: 'FC4',
            membershipStatus: 'sleeping',
            playerTokenSavedAt: now - 6 * day
          },
          'uid-nomad': {
            gameId: '501002004',
            name: 'OldNomad',
            chiefName: 'OldNomad',
            email: 'nomad@bdc.test',
            furnaceLevel: 'FC2',
            membershipStatus: 'left'
          },
          'uid-banned': {
            gameId: '501002005',
            name: 'RogueAlt',
            chiefName: 'RogueAlt',
            email: 'rogue@bdc.test',
            furnaceLevel: '29',
            membershipStatus: 'banned'
          },
          'uid-alpha': {
            gameId: '501002006',
            name: 'AlphaScout',
            chiefName: 'AlphaScout',
            email: 'alpha@bdc.test',
            furnaceLevel: 'FC1',
            membershipStatus: 'active',
            playerTokenSavedAt: now - 42 * day
          }
        },
        roster: {
          'ThaDwarf': { gameId: '318843189', name: 'ThaDwarf', furnaceLevel: 'FC10', membershipStatus: 'active' },
          'Dwarfdaddy': { gameId: '203918442', name: 'Dwarfdaddy', furnaceLevel: 'FC6', membershipStatus: 'active' },
          'SleepyBear': { gameId: '501002003', name: 'SleepyBear', furnaceLevel: 'FC4', membershipStatus: 'sleeping' },
          'OldNomad': { gameId: '501002004', name: 'OldNomad', furnaceLevel: 'FC2', membershipStatus: 'left' },
          'RogueAlt': { gameId: '501002005', name: 'RogueAlt', furnaceLevel: '29', membershipStatus: 'banned' },
          'AlphaScout': { gameId: '501002006', name: 'AlphaScout', furnaceLevel: 'FC1', membershipStatus: 'active' },
          'UnclaimedWarrior': { gameId: '777888999', name: 'UnclaimedWarrior', furnaceLevel: 'FC5', membershipStatus: 'active', lastUpdated: '2026-12-01' }
        }
      };

      const clone = (x) => JSON.parse(JSON.stringify(x));
      window.fetchAdminUsersDirectoryData = async () => ({
        users: clone(window.__testMockDb.users),
        rosterRawData: clone(window.__testMockDb.roster),
        fcmData: {}
      });
      window.fetchAdminUsersMapOnly = async () => clone(window.__testMockDb.users);
      window.fetchRoster = async () => clone(window.__testMockDb.roster);
      window.fetchSheet = async () => [];
      window.idToNameMap = {
        '318843189': 'ThaDwarf',
        '203918442': 'Dwarfdaddy',
        '501002003': 'SleepyBear',
        '501002004': 'OldNomad',
        '501002005': 'RogueAlt',
        '501002006': 'AlphaScout',
        '777888999': 'UnclaimedWarrior',
        '900001001': 'Shrimpdwarf',
        '900001002': 'DwarfFarm'
      };
      window.nameToIdMap = {
        'thadwarf': '318843189',
        'dwarfdaddy': '203918442',
        'sleepybear': '501002003',
        'oldnomad': '501002004',
        'roguealt': '501002005',
        'alphascout': '501002006',
        'unclaimedwarrior': '777888999',
        'shrimpdwarf': '900001001',
        'dwarffarm': '900001002'
      };

      window.saveRosterRegisteredOnlySetting = async (val) => {
        window.__testMockDb.rosterRegisteredOnly = Boolean(val);
      };

      window.saveAdminStaffRoleToDb = async ({ gameId, uid, newRole }) => {
        window.__testMockDb.roleWrites.push({ gameId, uid, newRole });
        if (uid && window.__testMockDb.users[uid]) {
          window.__testMockDb.users[uid].role = newRole === 'Member' ? 'user' : newRole;
        }
      };

      window.executeUnifiedMemberUpdate = async (opts) => {
        window.__testMockDb.unifiedUpdates.push(opts);
        const gidStr = String(opts.gameId || '').trim();
        for (const [uid, u] of Object.entries(window.__testMockDb.users)) {
          if (String(u.gameId || '') === gidStr || (opts.ownerUid && uid === opts.ownerUid && !opts.isAlt)) {
            if (opts.name) { u.name = opts.name; u.chiefName = opts.name; }
            if (opts.furnaceLevel) u.furnaceLevel = opts.furnaceLevel;
            if (opts.membershipStatus) u.membershipStatus = opts.membershipStatus;
          }
          if (opts.isAlt && u.linkedAltsData && u.linkedAltsData[gidStr]) {
            if (opts.name) u.linkedAltsData[gidStr].name = opts.name;
            if (opts.furnaceLevel) u.linkedAltsData[gidStr].furnace = opts.furnaceLevel;
            if (opts.membershipStatus) u.linkedAltsData[gidStr].membershipStatus = opts.membershipStatus;
          }
        }
        for (const [rKey, rVal] of Object.entries(window.__testMockDb.roster)) {
          if (String(rVal.gameId || '') === gidStr || rKey === opts.name) {
            if (opts.furnaceLevel) rVal.furnaceLevel = opts.furnaceLevel;
            if (opts.membershipStatus) rVal.membershipStatus = opts.membershipStatus;
          }
        }
        if (!opts.skipRefresh && typeof window.invalidateMemberCaches === 'function') {
          window.invalidateMemberCaches({ refreshView: true });
        }
      };

      window.executeAdminDrawerExtraRtdbPersist = async ({ state, newName, newGid, targetGid, newFurnace, newStatus }) => {
        if (state.uid && !state.isAlt && window.__testMockDb.users[state.uid]) {
          const u = window.__testMockDb.users[state.uid];
          if (state.origName && state.origName !== newName && window.__testMockDb.roster[state.origName]) {
            const oldR = window.__testMockDb.roster[state.origName];
            delete window.__testMockDb.roster[state.origName];
            window.__testMockDb.roster[newName] = { ...oldR, name: newName, furnaceLevel: newFurnace || oldR.furnaceLevel, membershipStatus: newStatus };
          }
          u.name = newName;
          u.chiefName = newName;
          if (newGid && String(state.origGid) !== '318843189') u.gameId = newGid;
          for (const rmGid of state.removedAltGids) {
            u.linkedGameIds = (u.linkedGameIds || []).filter(x => String(x) !== String(rmGid));
            if (u.altTokens) delete u.altTokens[rmGid];
            if (u.linkedAltsData) delete u.linkedAltsData[rmGid];
          }
          for (const a of state.draftAlts) {
            if (!a.isNewLink) continue;
            const aGid = String(a.gameId);
            if (!u.linkedGameIds.includes(aGid)) u.linkedGameIds.push(aGid);
            u.altTokens = u.altTokens || {};
            u.linkedAltsData = u.linkedAltsData || {};
            u.altTokens[aGid] = { nickname: a.name, gameId: aGid, savedAt: Date.now() };
            u.linkedAltsData[aGid] = { name: a.name, gameId: aGid, furnace: a.furnace || '30', membershipStatus: 'active', showInEvents: true };
          }
        } else if (state.isAlt && state.ownerUid && window.__testMockDb.users[state.ownerUid]) {
          const owner = window.__testMockDb.users[state.ownerUid];
          if (owner.linkedAltsData && owner.linkedAltsData[targetGid]) {
            owner.linkedAltsData[targetGid].name = newName;
            owner.linkedAltsData[targetGid].showInEvents = Boolean(state.draftShowInEvents);
          }
          if (owner.altTokens && owner.altTokens[targetGid]) {
            owner.altTokens[targetGid].nickname = newName;
          }
        }
      };

      window.executeBatchMemberDelete = async (membersList) => {
        window.__testMockDb.batchDeletes.push(clone(membersList));
        for (const m of membersList) {
          if (m.uid && !m.isAlt) {
            delete window.__testMockDb.users[m.uid];
          } else if (m.uid && m.isAlt && m.gameId && window.__testMockDb.users[m.uid]) {
            const ow = window.__testMockDb.users[m.uid];
            ow.linkedGameIds = (ow.linkedGameIds || []).filter(x => String(x) !== String(m.gameId));
            if (ow.altTokens) delete ow.altTokens[m.gameId];
            if (ow.linkedAltsData) delete ow.linkedAltsData[m.gameId];
          }
          if (m.name && window.__testMockDb.roster[m.name]) {
            delete window.__testMockDb.roster[m.name];
          }
        }
      };

      window.adminDeletePlayer = async (name, gid, uid) => {
        if (uid && window.__testMockDb.users[uid]) delete window.__testMockDb.users[uid];
        if (name && window.__testMockDb.roster[name]) delete window.__testMockDb.roster[name];
        window.fetchAdminAssignAltData = async () => ({
        users: clone(window.__testMockDb.users),
        usersAlts: {
          '736671945': { name: 'LilangryGerman', gameId: '736671945', furnace: 'FC2', membershipStatus: 'active' }
        }
      });

      window.persistAdminAssignAltPatch = async ({ targetMainUid, mainGid, altGid, altName, altFurnace, restoreActive, preservedShowInEvents, otherOwnerUids }) => {
        for (const uid of otherOwnerUids) {
          const u = window.__testMockDb.users[uid];
          if (!u) continue;
          u.linkedGameIds = window.normalizeLinkedGameIds(u.linkedGameIds).filter(id => id !== altGid);
          if (u.altTokens) delete u.altTokens[altGid];
          if (u.linkedAltsData) delete u.linkedAltsData[altGid];
          if (u.departedAlts) delete u.departedAlts[altGid];
        }
        const m = window.__testMockDb.users[targetMainUid];
        if (m) {
          const curLinks = window.normalizeLinkedGameIds(m.linkedGameIds);
          if (!curLinks.includes(altGid)) curLinks.push(altGid);
          m.linkedGameIds = curLinks;
          if (m.departedAlts) delete m.departedAlts[altGid];
          m.linkedAltsData = m.linkedAltsData || {};
          m.linkedAltsData[altGid] = {
            ...(m.linkedAltsData[altGid] || {}),
            name: altName,
            gameId: altGid,
            furnace: altFurnace || '30',
            membershipStatus: restoreActive ? 'active' : (m.linkedAltsData[altGid]?.membershipStatus || 'active'),
            showInEvents: Boolean(preservedShowInEvents)
          };
          m.altTokens = m.altTokens || {};
          m.altTokens[altGid] = {
            ...(m.altTokens[altGid] || {}),
            nickname: altName,
            game_id: altGid,
            showInEvents: Boolean(preservedShowInEvents)
          };
        }
      };

      window.executeAdminUnlinkAltDb = async ({ ownerUid, altGid }) => {
        const u = window.__testMockDb.users[ownerUid];
        if (!u) return;
        u.linkedGameIds = window.normalizeLinkedGameIds(u.linkedGameIds).filter(id => id !== altGid);
        if (u.altTokens) delete u.altTokens[altGid];
        if (u.linkedAltsData) delete u.linkedAltsData[altGid];
        if (u.departedAlts) delete u.departedAlts[altGid];
      };

      await window.views.admin('tab-users');
      };

      window.openMemberProfile = (gid, name) => {
        window.__testMockDb.profileOpens.push({ gid, name });
      };

      window.apiLookupPlayer = async (gid) => ({
        player: { gameId: gid, nickname: 'VerifiedScout', stove_lv_content: 'FC7' }
      });

      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        const origClipWrite = navigator.clipboard.writeText.bind(navigator.clipboard);
        navigator.clipboard.writeText = async (txt) => {
          window.__testMockDb.lastClipboardText = String(txt || '');
          return origClipWrite(txt);
        };
      }

      window.fetchAdminAssignAltData = async () => ({
        users: clone(window.__testMockDb.users),
        usersAlts: {
          '736671945': { name: 'LilangryGerman', gameId: '736671945', furnace: 'FC2', membershipStatus: 'active' }
        }
      });

      window.persistAdminAssignAltPatch = async ({ targetMainUid, mainGid, altGid, altName, altFurnace, restoreActive, preservedShowInEvents, otherOwnerUids }) => {
        for (const uid of otherOwnerUids) {
          const u = window.__testMockDb.users[uid];
          if (!u) continue;
          u.linkedGameIds = window.normalizeLinkedGameIds(u.linkedGameIds).filter(id => id !== altGid);
          if (u.altTokens) delete u.altTokens[altGid];
          if (u.linkedAltsData) delete u.linkedAltsData[altGid];
          if (u.departedAlts) delete u.departedAlts[altGid];
        }
        const m = window.__testMockDb.users[targetMainUid];
        if (m) {
          const curLinks = window.normalizeLinkedGameIds(m.linkedGameIds);
          if (!curLinks.includes(altGid)) curLinks.push(altGid);
          m.linkedGameIds = curLinks;
          if (m.departedAlts) delete m.departedAlts[altGid];
          m.linkedAltsData = m.linkedAltsData || {};
          m.linkedAltsData[altGid] = {
            ...(m.linkedAltsData[altGid] || {}),
            name: altName,
            gameId: altGid,
            furnace: altFurnace || '30',
            membershipStatus: restoreActive ? 'active' : (m.linkedAltsData[altGid]?.membershipStatus || 'active'),
            showInEvents: Boolean(preservedShowInEvents)
          };
          m.altTokens = m.altTokens || {};
          m.altTokens[altGid] = {
            ...(m.altTokens[altGid] || {}),
            nickname: altName,
            game_id: altGid,
            showInEvents: Boolean(preservedShowInEvents)
          };
        }
      };

      window.executeAdminUnlinkAltDb = async ({ ownerUid, altGid }) => {
        const u = window.__testMockDb.users[ownerUid];
        if (!u) return;
        u.linkedGameIds = window.normalizeLinkedGameIds(u.linkedGameIds).filter(id => id !== altGid);
        if (u.altTokens) delete u.altTokens[altGid];
        if (u.linkedAltsData) delete u.linkedAltsData[altGid];
        if (u.departedAlts) delete u.departedAlts[altGid];
      };

      await window.views.admin('tab-users');
    });

    await page.waitForSelector('#tab-users .udb-shell', { visible: true, timeout: 10000 });

    // ── 1. Verify Top Bloat Eliminated & Compact Header Present ──
    const headerCheck = await page.evaluate(() => ({
      noLegacyStaffCard: !document.getElementById('adminStaffListContainer'),
      totalBadge: document.getElementById('adminUserTotalBadge')?.textContent.trim(),
      subtitle: document.getElementById('adminUserSubtitleCounter')?.textContent.trim(),
      publicBadge: document.getElementById('adminPublicFilterStatusBadge')?.textContent.trim(),
      hasToolsBtn: Boolean(document.getElementById('adminUsersToolsBtn')),
      hasSettingsBtn: Boolean(document.getElementById('adminUsersSettingsBtn')),
      hasAddPlayer: Boolean(document.querySelector('button[onclick*="openAddPlayerModal"]')),
      hasAssignAlt: Boolean(document.querySelector('button[onclick*="openAdminAssignAltModal"]'))
    }));
    assert.strictEqual(headerCheck.noLegacyStaffCard, true, 'Legacy Staff card must not render');
    assert(headerCheck.totalBadge.includes('mains') && headerCheck.totalBadge.includes('alts'), `Unexpected total badge: ${headerCheck.totalBadge}`);
    assert(headerCheck.publicBadge === 'Public Filter: ON' || headerCheck.publicBadge === 'Public Filter: OFF', `Unexpected Public Filter badge: ${headerCheck.publicBadge}`);
    assert(headerCheck.hasToolsBtn && headerCheck.hasSettingsBtn && headerCheck.hasAddPlayer && headerCheck.hasAssignAlt, 'Header buttons missing');
    console.log('  ✅ Option A compact header & bloat removal verified');

    // ── 2. Verify Settings Popover & Live Global Filter Sync ──
    const expectedAfterToggle = headerCheck.publicBadge === 'Public Filter: ON' ? false : true;
    const expectedBadgeText = `Public Filter: ${expectedAfterToggle ? 'ON' : 'OFF'}`;
    const expectedChipText = expectedAfterToggle ? 'ON' : 'OFF';
    await page.click('#adminUsersSettingsBtn');
    const settingsOpen = await page.evaluate(() => document.getElementById('adminUsersSettingsPopover')?.matches(':popover-open'));
    assert.strictEqual(settingsOpen, true, 'Settings popover must open on click');
    await page.click('#adminPublicFilterToggle');
    await page.waitForFunction((exp) => document.getElementById('adminPublicFilterStatusBadge')?.textContent.trim() === exp, { timeout: 3000 }, expectedBadgeText);
    const filterState = await page.evaluate(() => ({
      dbVal: window.__testMockDb.rosterRegisteredOnly,
      chipText: document.getElementById('adminSettingsFilterStatusChip')?.textContent.trim()
    }));
    assert.strictEqual(filterState.dbVal, expectedAfterToggle, `toggleRosterFilter must persist ${expectedAfterToggle}`);
    assert.strictEqual(filterState.chipText, expectedChipText, `Settings status chip must sync to ${expectedChipText}`);
    await page.click('#adminUsersSettingsBtn'); // close settings popover
    console.log('  ✅ Settings popover & Global Filter live sync verified');

    // ── 3. Verify Tools Popover (Expand/Collapse Alts, Copy Unclaimed/Unsynced, Invite, Bulk Modal) ──
    await page.click('#adminUsersToolsBtn');
    const toolsOpen = await page.evaluate(() => document.getElementById('adminUsersToolsPopover')?.matches(':popover-open'));
    assert.strictEqual(toolsOpen, true, 'Tools popover must open');
    const expandBefore = await page.$eval('#toggleAllAltsText', el => el.textContent.trim());
    assert.strictEqual(expandBefore, 'Expand All Alts', 'Alts must start collapsed by default');
    await page.click('#toggleAllAltsCollapseBtn');
    const expandedCheck = await page.evaluate(() => ({
      textAfter: document.getElementById('toggleAllAltsText')?.textContent.trim(),
      visibleAlts: Array.from(document.querySelectorAll('.alt-character-row')).filter(r => r.style.display !== 'none').length,
      popoverClosed: !document.getElementById('adminUsersToolsPopover')?.matches(':popover-open')
    }));
    assert.strictEqual(expandedCheck.textAfter, 'Collapse All Alts', 'Toggle button text must flip to Collapse All Alts');
    assert.strictEqual(expandedCheck.visibleAlts, 2, '2 linked alts must expand and be visible');
    assert.strictEqual(expandedCheck.popoverClosed, true, 'Tools popover must auto-close on action click');

    // Verify Option A Indented Purple Tree Rail styling & zero overflow with expanded alts
    const altRailCheck = await page.evaluate(() => {
      const altRow = Array.from(document.querySelectorAll('.alt-character-row')).find(r => r.style.display !== 'none');
      if (!altRow) return { ok: false, reason: 'No visible alt row' };
      const cs = getComputedStyle(altRow);
      return {
        ok: true,
        marginLeft: parseFloat(cs.marginLeft),
        borderLeftWidth: cs.borderLeftWidth,
        overflow: document.documentElement.scrollWidth > window.innerWidth
      };
    });
    assert.strictEqual(altRailCheck.ok, true, 'Visible expanded alt row required for Option A tree rail check');
    assert(altRailCheck.marginLeft >= 18, `Expanded alt card must be indented >= 18px, got ${altRailCheck.marginLeft}px`);
    assert.strictEqual(altRailCheck.borderLeftWidth, '3px', `Expanded alt card must have 3px purple left border, got ${altRailCheck.borderLeftWidth}`);
    assert.strictEqual(altRailCheck.overflow, false, 'Expanded alt tree rail must not cause horizontal overflow');

    // Collapse back via per-row chevron on Dwarfdaddy (`▸` / `▾`)
    await page.click('#alt-toggle-btn-uid-dwarfdaddy');
    const chevronCollapsed = await page.evaluate(() => ({
      arrow: document.getElementById('alt-arrow-uid-dwarfdaddy')?.textContent.trim(),
      visibleAlts: Array.from(document.querySelectorAll('.alt-of-uid-dwarfdaddy')).filter(r => r.style.display !== 'none').length
    }));
    assert.strictEqual(chevronCollapsed.arrow, '▸', 'Row chevron must toggle to ▸');
    assert.strictEqual(chevronCollapsed.visibleAlts, 0, 'Dwarfdaddy alts must hide when collapsed');
    console.log('  ✅ Tools popover & per-row expandable Alt chevrons verified');

    // ── 4. Verify Option A 3-Tab Switch (Active | Inactive | All), Filter Popover, Zero-Scroll Edit, Search & Sort ──
    const defaultActiveRows = await page.evaluate(() =>
      Array.from(document.querySelectorAll('#adminUsersTbody tr.admin-user-row'))
        .filter(r => r.style.display !== 'none')
        .map(r => r.getAttribute('data-name-raw'))
    );
    assert(!defaultActiveRows.includes('SleepyBear'), 'Default Active tab must hide inactive SleepyBear');

    await page.click('.admin-user-filter-tab[data-tab="inactive"]');
    const inactiveRows = await page.evaluate(() =>
      Array.from(document.querySelectorAll('#adminUsersTbody tr.admin-user-row'))
        .filter(r => r.style.display !== 'none')
        .map(r => r.getAttribute('data-name-raw'))
    );
    assert(inactiveRows.includes('SleepyBear'), 'Inactive tab must include SleepyBear');

    await page.click('#udbFilterPopoverBtn');
    const popOpen = await page.evaluate(() => document.getElementById('udbFilterPopover')?.classList.contains('open'));
    assert.strictEqual(popOpen, true, '#udbFilterPopover must open when clicking #udbFilterPopoverBtn');
    await page.click('.admin-user-filter-tab[data-tab="staff"]');
    const staffTabGids = await page.evaluate(() =>
      Array.from(document.querySelectorAll('#adminUsersTbody tr.admin-user-row'))
        .filter(r => r.style.display !== 'none')
        .map(r => r.getAttribute('data-gid'))
    );
    assert(staffTabGids.includes('318843189') && staffTabGids.includes('203918442') && staffTabGids.length === 2, `Staff tab mismatch: ${JSON.stringify(staffTabGids)}`);
    const hasChipAfterStaff = await page.evaluate(() => document.getElementById('udbActiveFilterBar')?.classList.contains('has-chip'));
    assert.strictEqual(hasChipAfterStaff, true, '#udbActiveFilterBar must show active chip for secondary popover filter');

    await page.click('#udbFilterPopoverBtn');
    await page.click('.admin-user-filter-tab[data-tab="sleeping"]');
    const sleepingRows = await page.evaluate(() =>
      Array.from(document.querySelectorAll('#adminUsersTbody tr'))
        .filter(r => r.style.display !== 'none' && r.getAttribute('data-name-raw'))
        .map(r => r.getAttribute('data-name-raw'))
    );
    assert(sleepingRows.includes('SleepyBear'), 'Sleeping pill must show SleepyBear');

    await page.click('#udbFilterPopoverBtn');
    const lightFilterBtns = await page.evaluate(() => {
      return Array.from(document.querySelectorAll('.udb-seg-switch .admin-user-filter-tab, .udb-pop-pills .admin-user-filter-tab'))
        .filter(el => {
          const bg = getComputedStyle(el).backgroundColor;
          return bg === 'rgb(239, 239, 239)' || bg === 'rgb(255, 255, 255)';
        })
        .map(el => el.textContent.trim());
    });
    assert.deepStrictEqual(lightFilterBtns, [], `Filter tabs/pills must match dark purple theme (no white browser defaults): ${JSON.stringify(lightFilterBtns)}`);
    await page.click('.admin-user-filter-tab[data-tab="mains"]');

    // Verify full-screen mode & Back arrow (v3.4.60)
    const fullPageCheck = await page.evaluate(() => {
      const hub = document.getElementById('adminHubView');
      const hdr = document.getElementById('adminHubHeader');
      const nav = document.getElementById('adminTabNavWrap');
      const backBtn = document.getElementById('udbBackToAdminBtn');
      return {
        hasClass: Boolean(hub && hub.classList.contains('admin-hub-fullpage-users')),
        hdrHidden: hdr ? getComputedStyle(hdr).display === 'none' : false,
        navHidden: nav ? getComputedStyle(nav).display === 'none' : false,
        hasBackBtn: Boolean(backBtn)
      };
    });
    assert.deepStrictEqual(fullPageCheck, { hasClass: true, hdrHidden: true, navHidden: true, hasBackBtn: true }, 'Alliance Members must open in full-screen mode with Back button and hidden admin header/tabs');

    await page.click('#udbBackToAdminBtn');
    const exitedFullPage = await page.evaluate(() => {
      const hub = document.getElementById('adminHubView');
      const tools = document.getElementById('tab-tools');
      return Boolean(hub && !hub.classList.contains('admin-hub-fullpage-users') && tools && tools.style.display === 'block');
    });
    assert.strictEqual(exitedFullPage, true, 'Back button must exit full-page mode and return to Admin Daily Tools');
    await page.click('.admin-tab-btn[data-tab="tab-users"]');
    await page.waitForSelector('#adminUsersTable', { visible: true, timeout: 4000 });

    // Zero-side-scroll check on 375px mobile: More (⋯) button onscreen, NO row Edit button
    await page.setViewport({ width: 375, height: 812 });
    const zeroScrollEdit = await page.evaluate(() => {
      const tbl = document.getElementById('adminUsersTable');
      const visibleRow = Array.from(document.querySelectorAll('#adminUsersTbody tr.admin-user-row')).find(r => r.style.display !== 'none');
      const moreBtn = visibleRow ? visibleRow.querySelector('td:nth-child(6) button.udb-more-btn') : null;
      const rowEditBtn = visibleRow ? Array.from(visibleRow.querySelectorAll('td:nth-child(6) button')).find(b => b.textContent.includes('Edit')) : null;
      const dupLv = Array.from(document.querySelectorAll('#adminUsersTbody td:nth-child(3) button')).some(b => /Lv\s*(\d+).*Lv\s*\1/i.test(b.textContent || ''));
      return {
        tblScrollW: tbl ? tbl.scrollWidth : 0,
        tblClientW: tbl ? tbl.clientWidth : 0,
        moreRight: moreBtn ? Math.round(moreBtn.getBoundingClientRect().right) : 999,
        hasRowEditBtn: Boolean(rowEditBtn),
        dupLv
      };
    });
    assert(zeroScrollEdit.tblScrollW <= zeroScrollEdit.tblClientW + 1, `Alliance Members table must not scroll sideways at 375px: ${JSON.stringify(zeroScrollEdit)}`);
    assert(zeroScrollEdit.moreRight <= 375, `More (⋯) button must be visible onscreen at 375px without horizontal scroll: ${JSON.stringify(zeroScrollEdit)}`);
    assert.strictEqual(zeroScrollEdit.hasRowEditBtn, false, 'Standalone row Edit button must be removed (tap row to edit)');
    assert.strictEqual(zeroScrollEdit.dupLv, false, 'Non-FC furnace badge must not duplicate Lv text');
    await page.setViewport({ width: 1280, height: 900 });
    await page.type('#adminUserSearchInput', 'Shrimpdwarf');
    const altSearchMatch = await page.evaluate(() =>
      Array.from(document.querySelectorAll('#adminUsersTbody tr.admin-user-row'))
        .filter(r => r.style.display !== 'none')
        .map(r => r.getAttribute('data-name-raw'))
    );
    assert.deepStrictEqual(altSearchMatch, ['Dwarfdaddy', 'Shrimpdwarf'], 'Searching by alt name must surface both owner main row and matching alt sub-row');
    await page.$eval('#adminUserSearchInput', el => { el.value = ''; window.filterAdminUsersList(true); });

    // Sort by name A-Z and verify alt rows stay attached beneath their owner main row
    await page.select('#adminUserSortFilter', 'name_asc');
    await page.click('#alt-toggle-btn-uid-dwarfdaddy'); // expand Dwarfdaddy alts
    const attachedCheck = await page.evaluate(() => {
      const ddRow = document.querySelector('tr.admin-user-row[data-main-uid="uid-dwarfdaddy"]');
      const next1 = ddRow?.nextElementSibling;
      const next2 = next1?.nextElementSibling;
      return Boolean(next1?.classList.contains('alt-of-uid-dwarfdaddy') && next2?.classList.contains('alt-of-uid-dwarfdaddy'));
    });
    assert.strictEqual(attachedCheck, true, 'sortAdminUsersList must keep .alt-of-uid sub-rows directly attached beneath owner row');
    await page.select('#adminUserSortFilter', 'role_name');
    console.log('  ✅ Unified status/staff pills, alt-owner search, and alt-safe sorting verified');

    // ── 5. Verify Slide-Over Player Editor Drawer (Tap Row + R5 Protection + Save + Esc + Backdrop) ──
    // First test Root Admin 318843189 role protection by tapping the row card itself
    await page.click('tr.admin-user-row[data-gid="318843189"] .udb-avatar');
    await page.waitForSelector('#adminPlayerEditorDrawer[open]', { visible: true, timeout: 4000 });
    const rootProtCheck = await page.evaluate(() => ({
      isModal: document.getElementById('adminPlayerEditorDrawer')?.matches(':modal'),
      memberDisabled: document.querySelector('#udbEditRolePills [data-udb-role="Member"]')?.disabled,
      r4Disabled: document.querySelector('#udbEditRolePills [data-udb-role="R4"]')?.disabled,
      r5Active: document.querySelector('#udbEditRolePills [data-udb-role="R5"]')?.classList.contains('is-active')
    }));
    assert.deepStrictEqual(rootProtCheck, { isModal: true, memberDisabled: true, r4Disabled: true, r5Active: true }, 'Root Admin 318843189 must have Member/R4 role pills disabled');

    // Verify Managed Events & Roles editor appears for R5/R4 staff accounts (v3.4.66)
    const staffRolesVisible = await page.evaluate(() => {
      const wrap = document.getElementById('udbDrawerStaffRolesWrap');
      return Boolean(wrap && getComputedStyle(wrap).display !== 'none');
    });
    assert.strictEqual(staffRolesVisible, true, 'Managed Events & Roles editor must show for R5/R4 staff accounts');
    await page.click('#udbStaffRolesPresetPills .udb-staff-role-pill[data-staff-role="Bear Trap"]');
    await page.type('#udbStaffRoleCustomInput', 'Event Host');
    await page.click('#udbStaffRoleAddBtn');
    const draftedRoles = await page.evaluate(() => window._udbDrawerState.draftStaffRoles || []);
    assert(draftedRoles.includes('Bear Trap') && draftedRoles.includes('Event Host'), `Expected drafted staff roles to include Bear Trap and Event Host, got ${JSON.stringify(draftedRoles)}`);

    // Test Esc dismiss
    await page.keyboard.press('Escape');
    await page.waitForFunction(() => !document.getElementById('adminPlayerEditorDrawer')?.open, { timeout: 3000 });

    // Edit Dwarfdaddy (Chief Name -> DwarfKing, Furnace -> FC8, Status -> Sleeping, Role -> Member, Unlink DwarfFarm, Add MiniDwarf)
    await page.click('tr.admin-user-row[data-gid="203918442"] button[onclick*="openAdminPlayerEditorDrawer"]');
    await page.waitForSelector('#adminPlayerEditorDrawer[open]', { visible: true, timeout: 4000 });
    await page.waitForSelector('#udbDrawer_checklistDetails', { visible: true, timeout: 4000 });
    const drawerAttInit = await page.evaluate(() => ({
      chkOpen: document.getElementById('udbDrawer_checklistDetails')?.open,
      attOpen: document.getElementById('udbDrawer_attendanceDetails')?.open,
      chkTxt: document.getElementById('udbDrawer_checklistDetails')?.textContent || '',
      attTxt: document.getElementById('udbDrawer_attendanceDetails')?.textContent || ''
    }));
    assert.strictEqual(drawerAttInit.chkOpen, false, 'Staff drawer Events Checklist must start collapsed');
    assert.strictEqual(drawerAttInit.attOpen, false, 'Staff drawer Lifetime Attendance must start collapsed');
    assert(drawerAttInit.chkTxt.includes('Events Checklist'), 'Staff drawer must render Events Checklist summary');
    assert(drawerAttInit.attTxt.includes('Lifetime Attendance'), 'Staff drawer must render Lifetime Attendance summary');
    await page.click('#udbDrawer_checklistDetails > summary');
    await page.click('#udbDrawer_attendanceDetails > summary');
    const drawerAttExp = await page.evaluate(() => ({
      chkOpen: document.getElementById('udbDrawer_checklistDetails')?.open,
      attOpen: document.getElementById('udbDrawer_attendanceDetails')?.open,
      chkTxt: document.getElementById('udbDrawer_checklistDetails')?.textContent || '',
      attTxt: document.getElementById('udbDrawer_attendanceDetails')?.textContent || ''
    }));
    assert.strictEqual(drawerAttExp.chkOpen, true, 'Tapping Events Checklist summary must expand it');
    assert.strictEqual(drawerAttExp.attOpen, true, 'Tapping Lifetime Attendance summary must expand it');
    assert(drawerAttExp.chkTxt.includes('Polar Terrors') && drawerAttExp.chkTxt.includes('Bear Trap'), 'Expanded Checklist must list all 5 events');
    assert(drawerAttExp.chkTxt.includes('Waiting for next event'), 'Inactive events must show Waiting for next event');
    assert(drawerAttExp.attTxt.includes('Showdown') && drawerAttExp.attTxt.includes('Polar Terrors') && drawerAttExp.attTxt.includes('Bear Trap') && drawerAttExp.attTxt.includes('0 / 0'), 'Expanded Attendance must list all 5 Option A Done/Total event rows');
    const resetBtnExists = await page.evaluate(() => Boolean(document.getElementById('udbDrawer_resetAttendanceBtn')));
    assert.strictEqual(resetBtnExists, true, 'Staff drawer expanded Lifetime Attendance must show #udbDrawer_resetAttendanceBtn');

    const navAdminCheck = await page.evaluate(() => {
      const origUser = window.currentUser;
      const origIsAdmin = window.isAdminUser;
      try {
        window.isAdminUser = () => true;
        window.updateNavbarUserIndicator({ name: 'BrianDCox', gameId: '318843189', isAdmin: true });
        const adminVis = document.getElementById('navAdminMenuBtn')?.style.display;
        window.isAdminUser = () => false;
        window.updateNavbarUserIndicator({ name: 'RegularMember', gameId: '501002006', isAdmin: false });
        const nonAdminVis = document.getElementById('navAdminMenuBtn')?.style.display;
        return { adminVis, nonAdminVis };
      } finally {
        window.isAdminUser = origIsAdmin;
        window.updateNavbarUserIndicator(origUser);
      }
    });
    assert.strictEqual(navAdminCheck.adminVis, 'inline-flex', '#navAdminMenuBtn must be visible for R4/R5 admin');
    assert.strictEqual(navAdminCheck.nonAdminVis, 'none', '#navAdminMenuBtn must be hidden for non-admin');

    await page.$eval('#udbEditChiefName', el => { el.value = 'DwarfKing'; });
    await page.select('#udbEditFurnace', 'FC 8');
    await page.click('#udbEditStatusPills [data-udb-status="sleeping"]');
    await page.click('#udbEditRolePills [data-udb-role="Member"]');
    await page.click('#udbEditAltsChips [data-udb-remove-alt="900001002"]');
    await page.click('#udbToggleQuickLinkAltBtn');
    await page.type('#udbQuickLinkAltQuery', '900001003');
    await page.type('#udbQuickLinkAltName', 'MiniDwarf');
    await page.click('#udbConfirmQuickLinkAltBtn');

    // Audit overflow at 1280px, 768px, 375px while Slide-Over Drawer is open
    for (const vp of [{ width: 1280, height: 900 }, { width: 768, height: 1024 }, { width: 375, height: 812 }]) {
      await page.setViewport(vp);
      const ov = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      assert(ov <= 1, `Horizontal overflow with Slide-Over Drawer open at ${vp.width}px: ${ov}px`);
    }
    await page.setViewport({ width: 1280, height: 900 });

    await page.click('#udbEditorSaveBtn');
    await page.waitForFunction(() => {
      const dlg = document.getElementById('adminPlayerEditorDrawer');
      const row = document.querySelector('tr.admin-user-row[data-gid="203918442"]');
      return (!dlg || !dlg.open) && row && row.getAttribute('data-name-raw') === 'DwarfKing';
    }, { timeout: 6000 });

    const savedCheck = await page.evaluate(() => {
      const row = document.querySelector('tr.admin-user-row[data-gid="203918442"]');
      return {
        name: row?.getAttribute('data-name-raw'),
        status: row?.getAttribute('data-membership-status'),
        furnaceText: row?.cells[2]?.textContent.trim(),
        altNames: row?.getAttribute('data-alt-names'),
        roleWrite: window.__testMockDb.roleWrites[window.__testMockDb.roleWrites.length - 1]
      };
    });
    assert.strictEqual(savedCheck.name, 'DwarfKing', 'Updated chief name must render in table');
    assert.strictEqual(savedCheck.status, 'sleeping', 'Updated membership status must render in table');
    assert(savedCheck.furnaceText.includes('FC8'), `Updated furnace FC8 must render, got ${savedCheck.furnaceText}`);
    assert(savedCheck.altNames.includes('minidwarf') && !savedCheck.altNames.includes('dwarffarm'), `Expected MiniDwarf linked & DwarfFarm unlinked, got ${savedCheck.altNames}`);
    assert.strictEqual(savedCheck.roleWrite?.newRole, 'Member', 'Staff role change must persist');

    // Reopen drawer on AlphaScout and verify backdrop click dismissal at x=40, y=300
    await page.click('tr.admin-user-row[data-gid="501002006"] button[onclick*="openAdminPlayerEditorDrawer"]');
    await page.waitForSelector('#adminPlayerEditorDrawer[open]', { visible: true, timeout: 4000 });
    await page.mouse.click(40, 300);
    await page.waitForFunction(() => !document.getElementById('adminPlayerEditorDrawer')?.open, { timeout: 3000 });
    console.log('  ✅ Slide-Over Drawer (Edit, Role R5 guard, Linked Alts chips, Save, Esc, Backdrop dismiss) verified');

    // Verify Option A floating bottom nav dock is visible on desktop (1280px, floating pill <=640px) and full-width on smartphone (375px)
    await page.setViewport({ width: 1280, height: 900 });
    const desktopMbnCheck = await page.evaluate(() => {
      const el = document.getElementById('mobileBottomNav');
      return { display: getComputedStyle(el).display, width: Math.round(el.getBoundingClientRect().width) };
    });
    assert.strictEqual(desktopMbnCheck.display, 'grid', '#mobileBottomNav must be visible grid (floating pill dock) on 1280px desktop');
    assert(desktopMbnCheck.width <= 640, `Desktop floating bottom dock must be centered pill <=640px, got ${desktopMbnCheck.width}px`);

    await page.setViewport({ width: 375, height: 812 });
    const mobileMbnDisplay = await page.evaluate(() => getComputedStyle(document.getElementById('mobileBottomNav')).display);
    assert.strictEqual(mobileMbnDisplay, 'grid', '#mobileBottomNav must be visible grid on 375px smartphone');
    await page.click('#mbnEvents');
    const sheetOpen = await page.evaluate(() => document.getElementById('mobileEventsSheet')?.classList.contains('is-open'));
    assert.strictEqual(sheetOpen, true, 'Tapping #mbnEvents must open #mobileEventsSheet');
    const ovMobileNav = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    assert(ovMobileNav <= 1, `Horizontal overflow with mobile bottom nav & events sheet at 375px: ${ovMobileNav}px`);
    await page.click('#mobileEventsSheetBackdrop');
    const sheetClosed = await page.evaluate(() => !document.getElementById('mobileEventsSheet')?.classList.contains('is-open'));
    assert.strictEqual(sheetClosed, true, 'Tapping #mobileEventsSheetBackdrop must close #mobileEventsSheet');
    const mobileHeaderGearCheck = await page.evaluate(() => ({
      hamburgerDisplay: getComputedStyle(document.getElementById('mobileMenuBtn')).display,
      gearDisplay: getComputedStyle(document.getElementById('settingsBtn')).display
    }));
    assert.strictEqual(mobileHeaderGearCheck.hamburgerDisplay, 'none', '#mobileMenuBtn must be hidden on 375px smartphone');
    assert.strictEqual(mobileHeaderGearCheck.gearDisplay, 'flex', '#settingsBtn gear icon must be visible on 375px smartphone');
    await page.$eval('#settingsBtn', el => el.click());
    const sidebarOpened = await page.evaluate(() => document.getElementById('settingsSidebar')?.classList.contains('open'));
    assert.strictEqual(sidebarOpened, true, 'Tapping #settingsBtn gear on 375px smartphone must open #settingsSidebar');
    await page.$eval('#closeSidebar', el => el.click());
    await page.setViewport({ width: 1280, height: 900 });
    console.log('  ✅ Smartphone fixed bottom nav & Events quick sheet verified across 375px/1280px');

    // ── 6. Verify Clean 2-Item Row ⋯ More Popover & Sleeping via Edit Drawer ──
    await page.click('tr.admin-user-row[data-gid="501002006"] .udb-more-btn');
    const moreInfo = await page.evaluate(() => {
      const pop = document.getElementById('adminRowMorePopover');
      const items = pop ? Array.from(pop.querySelectorAll('button.udb-popover-item')).map(b => b.textContent.trim()) : [];
      return { open: Boolean(pop && pop.matches(':popover-open')), count: items.length, items };
    });
    assert.strictEqual(moreInfo.open, true, 'Row ⋯ More popover must open');
    assert.strictEqual(moreInfo.count, 2, `Row ⋯ More menu must have strictly 2 items (View Profile + Copy), got: ${JSON.stringify(moreInfo.items)}`);
    await page.click('#udbMoreCopySyncBtn');
    await page.waitForFunction(() => window.__testMockDb.lastClipboardText.includes('AlphaScout'), { timeout: 3000 });
    const clipTxt = await page.evaluate(() => window.__testMockDb.lastClipboardText);
    assert(clipTxt.includes('AlphaScout'), 'Row ⋯ Copy Sync Reminder must write AlphaScout sync reminder to clipboard');

    await page.evaluate(() => {
      window.__origViewsRoster = window.views.roster;
      window.views.roster = () => { window.__testMockDb.rosterViewOpened += 1; };
    });
    await page.click('tr.admin-user-row[data-gid="501002006"] .udb-more-btn');
    await page.click('#udbMoreViewProfileBtn');
    const rosterCount = await page.evaluate(() => {
      if (window.__origViewsRoster) window.views.roster = window.__origViewsRoster;
      return window.__testMockDb.rosterViewOpened;
    });
    assert.strictEqual(rosterCount, 1, 'More -> View Profile must invoke views.roster()');

    // Set AlphaScout to Sleeping via Edit Player Drawer (now single home for status changes)
    await page.click('tr.admin-user-row[data-gid="501002006"] .udb-avatar');
    await page.waitForSelector('#adminPlayerEditorDrawer[open]', { visible: true, timeout: 4000 });
    await page.click('#udbEditStatusPills [data-udb-status="sleeping"]');
    await page.click('#udbEditorSaveBtn');
    await page.waitForFunction(() => {
      const r = document.querySelector('tr.admin-user-row[data-gid="501002006"]');
      return r && r.getAttribute('data-membership-status') === 'sleeping';
    }, { timeout: 5000 });
    await page.click('.admin-user-filter-tab[data-tab="inactive"]');
    console.log('  ✅ Clean 2-item ⋯ More menu & Edit Drawer Sleep/Wake verified');

    // ── 7. Verify Sleek 1-Row Floating Bulk Action Bar (1 selected Edit + 2 selected Actions Menu, Delete, Clear) ──
    await page.click('.admin-user-filter-tab[data-tab="all"]');
    await page.evaluate(() => {
      const cb1 = document.querySelector('tr.admin-user-row[data-gid="203918442"] .admin-user-select-checkbox');
      cb1.checked = true;
      window.toggleSelectAdminUser(cb1);
    });
    const singleBulkCheck = await page.evaluate(() => {
      const editBtn = document.getElementById('adminBulkEditSingleBtn');
      const bar = document.getElementById('adminBulkFloatingToolbar');
      return {
        editVisible: editBtn ? getComputedStyle(editBtn).display !== 'none' : false,
        barHeight: bar ? Math.round(bar.getBoundingClientRect().height) : 999
      };
    });
    assert.strictEqual(singleBulkCheck.editVisible, true, '#adminBulkEditSingleBtn must appear when 1 row is selected');
    assert(singleBulkCheck.barHeight <= 64, `Sleek 1-row floating bulk bar must be <=64px tall, got ${singleBulkCheck.barHeight}px`);

    // Actually click #adminBulkEditSingleBtn and verify it opens #adminPlayerEditorDrawer (v3.4.61)
    await page.click('#adminBulkEditSingleBtn');
    await page.waitForSelector('#adminPlayerEditorDrawer[open]', { visible: true, timeout: 4000 });
    const bulkEditOpened = await page.evaluate(() => Boolean(document.getElementById('adminPlayerEditorDrawer')?.matches(':modal')));
    assert.strictEqual(bulkEditOpened, true, 'Bulk bar Edit button must open #adminPlayerEditorDrawer directly');
    await page.keyboard.press('Escape');
    await page.waitForFunction(() => !document.getElementById('adminPlayerEditorDrawer')?.open, { timeout: 3000 });

    await page.evaluate(() => {
      const cb2 = document.querySelector('tr.admin-user-row[data-gid="501002006"] .admin-user-select-checkbox');
      cb2.checked = true;
      window.toggleSelectAdminUser(cb2);
    });
    const bulkVisible = await page.evaluate(() => {
      const bar = document.getElementById('adminBulkFloatingToolbar');
      const editBtn = document.getElementById('adminBulkEditSingleBtn');
      return {
        isVisible: bar?.classList.contains('is-visible') && bar.style.display === 'flex',
        countText: document.getElementById('adminBulkSelectedCount')?.textContent.trim(),
        editHidden: editBtn ? getComputedStyle(editBtn).display === 'none' : false
      };
    });
    assert.strictEqual(bulkVisible.isVisible, true, 'Floating Bulk Bar must appear when rows selected');
    assert.strictEqual(bulkVisible.countText, '2 selected', 'Bulk Bar badge must read 2 selected');
    assert.strictEqual(bulkVisible.editHidden, true, '#adminBulkEditSingleBtn must hide when 2+ rows are selected');

    // Responsive check across 375px / 768px / 1280px with Bulk Bar active
    for (const vp of [{ width: 375, height: 812 }, { width: 768, height: 1024 }, { width: 1280, height: 900 }]) {
      await page.setViewport(vp);
      const res = await page.evaluate(() => ({
        overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        barRect: document.getElementById('adminBulkFloatingToolbar')?.getBoundingClientRect().toJSON(),
        winW: window.innerWidth
      }));
      assert(res.overflow <= 1, `Horizontal overflow at ${vp.width}px on tab-users: ${res.overflow}px`);
      assert(res.barRect.left >= 0 && res.barRect.right <= res.winW + 1, `Floating Bulk Bar clipped/overflowed at ${vp.width}px`);
    }
    await page.setViewport({ width: 1280, height: 900 });

    // Batch Set Active + Batch Copy Sync Reminder (inside ⚡ Actions ▾ menu)
    await page.evaluate(() => { window._lastCopiedBulkReminder = ''; });
    await page.click('#adminBulkActionsMenuBtn');
    await page.click('#adminBulkFloatingToolbar button[onclick*="executeTableBulkCopySyncReminder"]');
    await page.waitForFunction(() => Boolean(window._lastCopiedBulkReminder), { timeout: 3000 });
    const copiedBulkReminder = await page.evaluate(() => window._lastCopiedBulkReminder || '');
    assert(copiedBulkReminder.includes('DwarfKing') && copiedBulkReminder.includes('AlphaScout'), 'Bulk sync reminder must include selected chiefs');

    await page.click('#adminBulkActionsMenuBtn');
    await page.click('#adminBulkFloatingToolbar button[onclick*="executeTableBulkStatusChange(\'active\')"]');
    await page.waitForFunction(() => {
      const r1 = document.querySelector('tr.admin-user-row[data-gid="203918442"]');
      const r2 = document.querySelector('tr.admin-user-row[data-gid="501002006"]');
      return r1?.getAttribute('data-membership-status') === 'active' && r2?.getAttribute('data-membership-status') === 'active';
    }, { timeout: 6000 });

    // Select AlphaScout & batch Delete via Bulk Bar
    await page.evaluate(() => {
      const cb = document.querySelector('tr.admin-user-row[data-gid="501002006"] .admin-user-select-checkbox');
      cb.checked = true;
      window.toggleSelectAdminUser(cb);
    });
    await page.click('#adminBulkFloatingToolbar button[onclick*="executeTableBulkDelete"]');
    await page.waitForFunction(() => !document.querySelector('tr.admin-user-row[data-gid="501002006"]'), { timeout: 6000 });

    // Check Clear button hides Floating Bulk Bar cleanly
    await page.evaluate(() => {
      const cb = document.querySelector('tr.admin-user-row[data-gid="501002003"] .admin-user-select-checkbox');
      cb.checked = true;
      window.toggleSelectAdminUser(cb);
    });
    await page.click('#adminBulkFloatingToolbar button[onclick*="clearAdminUserSelection"]');
    const bulkHidden = await page.evaluate(() => {
      const bar = document.getElementById('adminBulkFloatingToolbar');
      return !bar?.classList.contains('is-visible') && bar.style.display === 'none';
    });
    assert.strictEqual(bulkHidden, true, 'Clear button must reset selection and hide Floating Bulk Bar');
    console.log('  ✅ Floating Bulk Action Bar (Batch Active, Copy Reminder, Delete, Clear) verified');

    // ── 8. Verify No Sticky Error Toast & + Add Player Modal Opens Cleanly ──
    const stickyToastTexts = await page.evaluate(() => Array.from(document.querySelectorAll('#toast-container .toast-msg.sticky')).map(e => e.textContent.trim()));
    assert.deepStrictEqual(stickyToastTexts, [], `Successful batch workflows must not leave sticky error toasts: ${JSON.stringify(stickyToastTexts)}`);
    await page.evaluate(() => {
      document.querySelectorAll('#toast-container .toast-msg:not(.sticky)').forEach(t => t.remove());
      const btn = document.querySelector('#tab-users button[onclick*="openAddPlayerModal"]');
      if (btn) btn.scrollIntoView({ block: 'center', behavior: 'instant' });
    });
    const addBtnHit = await page.evaluate(() => {
      const btn = document.querySelector('#tab-users button[onclick*="openAddPlayerModal"]');
      const r = btn.getBoundingClientRect();
      const topEl = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      return { btnExists: Boolean(btn), topTag: topEl?.tagName, topId: topEl?.id, topClass: topEl?.className, topStyle: topEl?.getAttribute('style')?.slice(0, 120), sameOrChild: Boolean(btn && topEl && (topEl === btn || btn.contains(topEl))), typeofFn: typeof window.openAddPlayerModal };
    });
    assert.strictEqual(addBtnHit.sameOrChild, true, `+ Add Player button obscured at center: ${JSON.stringify(addBtnHit)}`);
    await page.click('#tab-users button[onclick*="openAddPlayerModal"]');
    await page.waitForSelector('#addPlayerModal', { visible: true, timeout: 4000 });
    const addModalOpen = await page.evaluate(() => Boolean(document.getElementById('addPlayerModal')));
    assert.strictEqual(addModalOpen, true, '+ Add Player modal must open');
    await page.evaluate(() => document.getElementById('addPlayerModal')?.remove());
    console.log('  ✅ + Add Player modal launch verified');

    // ── 9. Verify Duplicate Alt Detection, Assign Alt Dedupe, Keep Here Only, & 1-Click Unlink ──
    await page.evaluate(async () => {
      const r5 = window.__testMockDb.users['uid-r5'];
      const dd = window.__testMockDb.users['uid-dwarfdaddy'];
      // Simulate Firebase sparse Object linkedGameIds + departedAlts + duplicate alt 736671945 across two mains
      r5.linkedGameIds = { '0': '736671945', '1': '318843189' }; // includes self-link guard check + alt
      r5.linkedAltsData = { '736671945': { name: 'LilangryGerman', gameId: '736671945', furnace: 'FC2', membershipStatus: 'active', showInEvents: true } };
      dd.linkedGameIds = { '0': '900001001', '1': '736671945' };
      dd.departedAlts = { '736671945': { name: 'LilangryGerman', membershipStatus: 'active' } };
      window.idToNameMap['736671945'] = 'LilangryGerman';
      window._adminAltsCollapseSeeded = false;
      await window.views.admin('tab-users');
    });

    const dupRenderCheck = await page.evaluate(() => {
      const dupBadges = document.querySelectorAll('.udb-duplicate-alt-badge');
      const keepBtns = document.querySelectorAll('.udb-keep-here-btn');
      const r5SelfAlt = document.querySelector('tr.alt-of-uid-r5[data-gid="318843189"]');
      return {
        dupBadgeCount: dupBadges.length,
        keepBtnCount: keepBtns.length,
        badgeText: dupBadges[0]?.textContent.trim() || '',
        hasSelfAltBug: Boolean(r5SelfAlt)
      };
    });
    assert.strictEqual(dupRenderCheck.hasSelfAltBug, false, 'Self-linked main gameId must never render as its own alt row');
    assert.strictEqual(dupRenderCheck.dupBadgeCount, 2, 'Both owners holding duplicate alt 736671945 must show Duplicate badge');
    assert.strictEqual(dupRenderCheck.keepBtnCount, 2, 'Both duplicate alt rows must show Keep Here Only button');
    assert(dupRenderCheck.badgeText.includes('Duplicate (2 mains)'), `Unexpected duplicate badge text: ${dupRenderCheck.badgeText}`);

    // Test openAdminAssignAltModal prefilled with ThaDwarf + 736671945 enables submit for dedupe
    await page.evaluate(async () => { await window.openAdminAssignAltModal('318843189', '736671945'); });
    await page.waitForSelector('#submitAdminAssignAltBtn', { visible: true, timeout: 4000 });
    const assignModalCheck = await page.evaluate(() => {
      const btn = document.getElementById('submitAdminAssignAltBtn');
      const banner = document.getElementById('adminAssignStatusBanner');
      return {
        disabled: btn?.disabled,
        btnText: btn?.textContent.trim(),
        bannerText: banner?.textContent.trim()
      };
    });
    assert.strictEqual(assignModalCheck.disabled, false, 'Assign Alt modal must enable submit when duplicate owners exist');
    assert(assignModalCheck.btnText.includes('Remove Duplicates'), `Expected dedupe button text, got: ${assignModalCheck.btnText}`);
    assert(assignModalCheck.bannerText.includes('Duplicate link detected'), `Expected duplicate warning banner, got: ${assignModalCheck.bannerText}`);
    await page.click('#closeAdminAssignAltModalBtn');

    // Expand ThaDwarf alts and click 🧹 Keep Here Only on 736671945
    await page.click('#alt-toggle-btn-uid-r5');
    await page.click('tr.alt-of-uid-r5[data-gid="736671945"] .udb-keep-here-btn');
    await page.waitForFunction(() => document.querySelectorAll('.udb-duplicate-alt-badge').length === 0, { timeout: 5000 });

    const afterDedupe = await page.evaluate(() => ({
      ddHasDup: window.userHasAltGid(window.__testMockDb.users['uid-dwarfdaddy'], '736671945'),
      r5HasAlt: window.userHasAltGid(window.__testMockDb.users['uid-r5'], '736671945'),
      r5ShowInEvents: window.__testMockDb.users['uid-r5'].linkedAltsData?.['736671945']?.showInEvents,
      remainingAltRowsForDup: document.querySelectorAll('tr.alt-character-row[data-gid="736671945"]').length
    }));
    assert.strictEqual(afterDedupe.ddHasDup, false, 'Keep Here Only must remove duplicate from Dwarfdaddy (incl. departedAlts & object linkedGameIds)');
    assert.strictEqual(afterDedupe.r5HasAlt, true, 'Keep Here Only must preserve alt on ThaDwarf');
    assert.strictEqual(afterDedupe.r5ShowInEvents, true, 'Keep Here Only must preserve showInEvents flag');
    assert.strictEqual(afterDedupe.remainingAltRowsForDup, 1, 'Only 1 alt row for 736671945 must remain');

    // Expand ThaDwarf alts if collapsed & test Edit Drawer -> 🔓 Unlink from ThaDwarf
    const r5NeedsExpand = await page.$eval('#alt-toggle-btn-uid-r5', b => b.getAttribute('aria-expanded') === 'false').catch(() => false);
    if (r5NeedsExpand) await page.click('#alt-toggle-btn-uid-r5');
    await page.click('tr.alt-of-uid-r5[data-gid="736671945"] .udb-avatar');
    await page.waitForSelector('#udbDrawerUnlinkAltBtn', { visible: true, timeout: 3000 });
    await page.click('#udbDrawerUnlinkAltBtn');
    await page.waitForFunction(() => !document.querySelector('tr.alt-of-uid-r5[data-gid="736671945"]'), { timeout: 5000 });
    const afterUnlinkR5 = await page.evaluate(() => window.userHasAltGid(window.__testMockDb.users['uid-r5'], '736671945'));
    assert.strictEqual(afterUnlinkR5, false, 'Edit Drawer -> Unlink must detach alt 736671945 from ThaDwarf');
    console.log('  ✅ Duplicate alt detection, Assign Alt dedupe, Keep Here Only, and Edit Drawer Unlink verified');

    // ── 10. Verify Unified Events + Leaderboards (A+B Hybrid + Boxed Headers + Mobile Rank Cards) ──
    const navUnifiedCheck = await page.evaluate(() => ({
      hasOldDesktopLeaderboardsDropdown: Boolean(document.querySelector('.navbar a.nav-link[data-target="leaderboards"]')),
      hasMobileBearTrapTile: Boolean(document.querySelector('#mobileEventsSheet button[onclick*="beartrap"]')),
      hasMobileLeaderboardsTile: Boolean(document.querySelector('#mobileEventsSheet button[onclick*="leaderboards"]'))
    }));
    assert.strictEqual(navUnifiedCheck.hasOldDesktopLeaderboardsDropdown, false, 'Old separate desktop Leaderboards dropdown must be removed');
    assert.strictEqual(navUnifiedCheck.hasMobileBearTrapTile, true, 'Mobile Events sheet must have Bear Trap tile');
    assert.strictEqual(navUnifiedCheck.hasMobileLeaderboardsTile, false, 'Old separate mobile Leaderboards tile must be removed');

    await page.setViewport({ width: 375, height: 812 });
    await page.evaluate(async () => {
      window.fetchLeaderboardsData = async () => ([
        { title: 'Bear Trap 1', headers: ['Rank', 'Chief', 'Wins'], rows: [[1, 'BrianDCox', 12]] },
        { title: 'Bear Trap 2', headers: ['Rank', 'Chief', 'Wins'], rows: [[1, 'Soulcrusher4217', 9]] },
        { title: 'All-Time Bear Trap', headers: ['Rank', 'Chief', 'Wins'], rows: [[1, 'BrianDCox', 21]] },
        { title: 'Current Bear Trap Donations', headers: ['Rank', 'Chief', 'Amount'], rows: [[1, 'Goku', 50]] },
        { title: 'All-Time Bear Trap Donations', headers: ['Rank', 'Chief', 'Amount'], rows: [[1, 'BrianDCox', 400]] }
      ]);
      window.fetchSheet = async () => ([]);
      window.fetchChampionshipMatchups = async () => ({ statusText: 'Contender', rounds: {} });
      window.fetchChampionshipData = async () => ({});
      window.fetchRoster = async () => ({});
      window.getChampionshipScheduleStatus = async () => ({ isOnCooldown: false, targetStartMs: 0 });
      window.isChampScheduleDoneCorrectly = () => true;
      await window.views.leaderboards('Bear');
    });

    await page.waitForSelector('#lbControlHeader #unifiedEventSelect', { visible: true, timeout: 5000 });
    const bearDefaultCheck = await page.evaluate(() => {
      const sel = document.getElementById('unifiedEventSelect');
      const cards = Array.from(document.querySelectorAll('.lb-board-card'));
      const visibleSubs = cards.filter(c => !c.classList.contains('lb-hidden')).map(c => c.getAttribute('data-lb-sub'));
      const visibleBoards = cards.filter(c => !c.classList.contains('lb-hidden')).map(c => c.getAttribute('data-bt-board'));
      const firstMobileList = document.querySelector('.lb-board-card:not(.lb-hidden) .lb-mobile-rank-list');
      const firstDesktopTable = document.querySelector('.lb-board-card:not(.lb-hidden) .lb-desktop-table-wrap');
      const badges = Array.from(document.querySelectorAll('.lb-board-card:not(.lb-hidden) .lb-section-badge')).map(b => b.textContent.trim());
      const winCards = cards.filter(c => c.getAttribute('data-lb-sub') === 'wins');
      return {
        selectedVal: sel?.value,
        allVisibleAreDonations: visibleSubs.length === 1 && visibleSubs[0] === 'donations',
        visibleBoards,
        allWinsHidden: winCards.length > 0 && winCards.every(c => c.classList.contains('lb-hidden')),
        mobileListVisible: firstMobileList ? getComputedStyle(firstMobileList).display !== 'none' : false,
        desktopTableHidden: firstDesktopTable ? getComputedStyle(firstDesktopTable).display === 'none' : false,
        badges,
        overflow375: document.documentElement.scrollWidth > window.innerWidth
      };
    });
    assert.strictEqual(bearDefaultCheck.selectedVal, 'beartrap', 'Unified select must show beartrap');
    assert.strictEqual(bearDefaultCheck.allVisibleAreDonations, true, `Spear Donations must be active by default: ${JSON.stringify(bearDefaultCheck)}`);
    assert.deepStrictEqual(bearDefaultCheck.visibleBoards, ['don_current'], `Only Current Cycle board must show initially: ${JSON.stringify(bearDefaultCheck)}`);
    assert.strictEqual(bearDefaultCheck.allWinsHidden, true, 'Traps wins cards must be hidden initially');
    assert.strictEqual(bearDefaultCheck.mobileListVisible, true, 'Mobile rank cards must be visible at 375px');
    assert.strictEqual(bearDefaultCheck.desktopTableHidden, true, 'Desktop table must be hidden at 375px');
    assert(bearDefaultCheck.badges.includes('LIVE'), `Default Spear Donations board must show LIVE badge: ${JSON.stringify(bearDefaultCheck.badges)}`);
    assert.strictEqual(bearDefaultCheck.overflow375, false, 'Bear Trap mobile (375px) must have 0 horizontal overflow');

    // Switch Spear Donations pill -> All-Time Spears
    await page.click('#btDonationsPills button[data-bt-board="don_alltime"]');
    const donAllCheck = await page.evaluate(() => ({
      visibleBoards: Array.from(document.querySelectorAll('.lb-board-card:not(.lb-hidden)')).map(c => c.getAttribute('data-bt-board')),
      badges: Array.from(document.querySelectorAll('.lb-board-card:not(.lb-hidden) .lb-section-badge')).map(b => b.textContent.trim())
    }));
    assert.deepStrictEqual(donAllCheck.visibleBoards, ['don_alltime'], `All-Time Spears pill must isolate don_alltime board: ${JSON.stringify(donAllCheck)}`);
    assert(donAllCheck.badges.includes('ALL-TIME'), `All-Time Spears board must show ALL-TIME badge: ${JSON.stringify(donAllCheck)}`);

    // Click Traps tab -> defaults to Trap 1, then test Trap 2 and All-Time pills
    await page.click('#lbSubPills button[data-lb-sub="wins"]');
    const bearTrapsCheck = await page.evaluate(() => {
      const cards = Array.from(document.querySelectorAll('.lb-board-card'));
      const visible = cards.filter(c => !c.classList.contains('lb-hidden'));
      const visibleSubs = visible.map(c => c.getAttribute('data-lb-sub'));
      const visibleBoards = visible.map(c => c.getAttribute('data-bt-board'));
      return {
        allVisibleAreWins: visibleSubs.length > 0 && visibleSubs.every(s => s === 'wins'),
        visibleBoards,
        trapsPillActive: document.querySelector('#lbSubPills button[data-lb-sub="wins"]')?.classList.contains('active')
      };
    });
    assert.strictEqual(bearTrapsCheck.allVisibleAreWins, true, 'Traps tab must show Bear Trap wins cards');
    assert.deepStrictEqual(bearTrapsCheck.visibleBoards, ['trap1'], `Traps tab must default to single trap1 board: ${JSON.stringify(bearTrapsCheck)}`);
    assert.strictEqual(bearTrapsCheck.trapsPillActive, true, 'Traps tab must have .active class');

    await page.click('#btWinsPills button[data-bt-board="trap2"]');
    assert.deepStrictEqual(await page.evaluate(() => Array.from(document.querySelectorAll('.lb-board-card:not(.lb-hidden)')).map(c => c.getAttribute('data-bt-board'))), ['trap2'], 'Trap 2 pill must show only trap2');
    await page.click('#btWinsPills button[data-bt-board="wins_alltime"]');
    assert.deepStrictEqual(await page.evaluate(() => Array.from(document.querySelectorAll('.lb-board-card:not(.lb-hidden)')).map(c => c.getAttribute('data-bt-board'))), ['wins_alltime'], 'All-Time pill must show only wins_alltime');
    assert.strictEqual(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth), false, 'Bear Trap Traps pills (375px) must have 0 horizontal overflow');

    // Switch Unified Event Dropdown to Showdown (Live Data -> Boxed Alliance Progress -> Expand Player Day 1-6 -> Leaderboard -> Goals)
    await page.select('#unifiedEventSelect', 'showdown');
    await page.waitForFunction(() => document.getElementById('unifiedEventSelect')?.value === 'showdown' && document.querySelector('#sdMobileAllianceProgress') && document.querySelector('#sdMobilePlayerCards'), { timeout: 5000 });
    const sdProgressCheck = await page.evaluate(() => {
      const wrap = document.getElementById('sdMobileAllianceProgress');
      return {
        visible: wrap ? getComputedStyle(wrap).display !== 'none' : false,
        totalBoxes: wrap ? wrap.querySelectorAll('.sd-progress-total-card').length : 0,
        hasVsCircle: (document.querySelector('#sdLiveMatchupCard .champ-match-vs-circle')?.textContent.trim() || '') === 'VS',
        hasStatusBadge: Boolean(document.querySelector('#sdLiveMatchupCard .champ-match-status-badge')),
        dayBoxes: wrap ? wrap.querySelectorAll('.sd-progress-day-card').length : 0,
        overflow375: document.documentElement.scrollWidth > window.innerWidth
      };
    });
    assert.strictEqual(sdProgressCheck.visible, true, '#sdMobileAllianceProgress must be visible at 375px');
    assert.strictEqual(sdProgressCheck.totalBoxes, 2, 'Showdown mobile Alliance Progress must show 2 Total boxes');
    assert.strictEqual(sdProgressCheck.hasVsCircle, true, 'Live Showdown must show Alliance Championship VS circle');
    assert.strictEqual(sdProgressCheck.hasStatusBadge, true, 'Live Showdown must show centered VS status badge');
    assert.strictEqual(sdProgressCheck.dayBoxes, 6, 'Showdown mobile Alliance Progress must show 6 Day boxes');
    assert.strictEqual(sdProgressCheck.overflow375, false, 'Showdown mobile Alliance Progress (375px) must have 0 horizontal overflow');
    const sdCardBefore = await page.evaluate(() => {
      const wrap = document.getElementById('sdMobilePlayerCards');
      const card = wrap?.querySelector('.sd-player-card');
      return {
        wrapVisible: wrap ? getComputedStyle(wrap).display !== 'none' : false,
        hasCards: Boolean(card),
        initiallyClosed: card ? !card.open : true
      };
    });
    assert.strictEqual(sdCardBefore.wrapVisible, true, '#sdMobilePlayerCards must be visible at 375px');
    if (sdCardBefore.hasCards) {
      assert.strictEqual(sdCardBefore.initiallyClosed, true, 'Showdown player cards must start collapsed');
      await page.$eval('#sdMobilePlayerCards .sd-player-summary', el => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
      await page.click('#sdMobilePlayerCards .sd-player-summary');
      const sdCardAfter = await page.evaluate(() => {
        const card = document.querySelector('#sdMobilePlayerCards .sd-player-card');
        return {
          isOpen: Boolean(card?.open),
          dayBoxCount: card ? card.querySelectorAll('.sd-day-box').length : 0,
          hasTotalBar: Boolean(card?.querySelector('.sd-player-total-bar')),
          overflow375: document.documentElement.scrollWidth > window.innerWidth
        };
      });
      assert.strictEqual(sdCardAfter.isOpen, true, 'Tapping Showdown player summary must expand Day 1-6 card');
      assert.strictEqual(sdCardAfter.dayBoxCount, 6, 'Expanded Showdown card must show all 6 Day boxes');
      assert.strictEqual(sdCardAfter.hasTotalBar, true, 'Expanded Showdown card must show Total Score bar');
      assert.strictEqual(sdCardAfter.overflow375, false, 'Expanded Showdown player card at 375px must have 0 horizontal overflow');
    } else {
      console.log('  ℹ️ Live showdown_live has 0 player rows right now; skipping live card expand (Vault .sd-player-card expand verified below)');
    }

    // Static guard: Showdown archivePayload must persist live Enemy scores & Daily Winners
    const mainJsSrcForArchive = fs.readFileSync(path.join(__dirname, '..', 'main.js'), 'utf8');
    assert(
      mainJsSrcForArchive.includes('enemyAlliance: { name: enemyName, eventDate: dateLabel, scores: savedEnemyScores }'),
      'archivePayload must save live savedEnemyScores instead of empty {}'
    );
    assert(
      mainJsSrcForArchive.includes('winners: savedWinners'),
      'archivePayload must save computed winners for Showdown archives'
    );

    assert(
      mainJsSrcForArchive.includes("document.getElementById('showdownArchiveVaultModal') || document.getElementById('sdArchiveVaultModal')"),
      'restoreSpecificShowdownArchive must close #showdownArchiveVaultModal'
    );

    // Verify Showdown Archive Vault mobile boxed cards ('all' + archived event) at 375px with 25 rows
    const vaultAllCheck = await page.evaluate(() => {
      const players = Array.from({ length: 25 }, (_, i) => ({
        name: i === 0 ? 'BrianDCox' : (i === 1 ? 'Goku' : `Chief_${i + 1}`),
        total: (25 - i) * 1000,
        d1: i === 0 ? 1200 : 200,
        d2: i === 1 ? 1500 : 200,
        d3: i === 0 ? 1600 : 200,
        d4: i === 1 ? 1400 : 200,
        d5: i === 0 ? 1100 : 200,
        d6: i === 0 ? 1800 : 200
      }));
      window._sdHistoryState = {
        historyObj: {
          '1770000000000': {
            date: 'Aug 1 – Aug 7, 2026',
            enemyAlliance: { name: '[TEST] Rivals', scores: { d1: 1000, d2: 2000, d3: 1500, d4: 500, d5: 800, d6: 1200 } },
            winners: {},
            players
          },
          '1785088929123': { date: 'Jun 1st – 7th 2026', enemyAlliance: { name: '[RED]Army', scores: {} }, players: [] },
          '1785088926123': { date: 'June 22 – June 28, 2026', enemyAlliance: { name: '([NYd] シトリン)', scores: {} }, players: [] },
          '1797627774925': { date: '12/7-12/13', enemyAlliance: { name: '[eBz]', scores: {} }, players: [] }
        },
        historyRows: [],
        livePlayers: [{ name: 'BrianDCox', horns: 1, wins: 2, total: 1000 }]
      };
      const host = document.createElement('div');
      host.id = '__vaultTestHost';
      host.style.cssText = 'position:fixed; inset:0; z-index:20000; background:var(--bg,#0f172a); overflow-y:auto; padding:16px;';
      host.innerHTML = window.buildVaultModalContent('all', false);
      document.body.appendChild(host);
      const mobileList = document.getElementById('sdVaultAllTimeMobile');
      const allTimeRows = mobileList ? Array.from(mobileList.querySelectorAll('.lb-mobile-rank-row')) : [];
      const minRowHeight = allTimeRows.length > 0 ? Math.min(...allTimeRows.map(r => r.getBoundingClientRect().height)) : 0;
      const desktopWrap = host.querySelector('.lb-desktop-table-wrap');
      const nativeSelectCount = host.querySelectorAll('select').length;
      const hasModeTabs = Boolean(host.querySelector('.sd-vault-mode-tabs'));
      const hasSelectorCard = Boolean(document.getElementById('sdVaultSelectorCard'));
      window.openShowdownVaultPickerSheet();
      const sheet = document.getElementById('sdVaultPickerSheetOverlay');
      const sheetRows = sheet ? Array.from(sheet.querySelectorAll('.sd-vault-sheet-row')).map(r => r.textContent.replace(/\s+/g, ' ').trim()) : [];
      const sheetOverflow = document.documentElement.scrollWidth > window.innerWidth;
      sheet?.remove();
      return {
        mobileVisible: mobileList ? getComputedStyle(mobileList).display !== 'none' : false,
        rankRows: allTimeRows.length,
        minRowHeight,
        desktopHidden: desktopWrap ? getComputedStyle(desktopWrap).display === 'none' : false,
        nativeSelectCount,
        hasModeTabs,
        hasSelectorCard,
        sheetOpened: Boolean(sheet),
        sheetRows,
        hasCalendarEmojiInSheet: sheetRows.some(t => t.includes('📅')),
        hasDoubleParenNyd: sheetRows.some(t => t.includes('([NYd]')),
        sheetOverflow,
        overflow375: document.documentElement.scrollWidth > window.innerWidth
      };
    });
    assert.strictEqual(vaultAllCheck.mobileVisible, true, '#sdVaultAllTimeMobile must be visible at 375px');
    assert(vaultAllCheck.rankRows >= 25, `Vault all-time mobile list must render 25 rank rows: ${JSON.stringify(vaultAllCheck)}`);
    assert(vaultAllCheck.minRowHeight >= 44, `Vault all-time mobile rows must not squish below 44px: ${JSON.stringify(vaultAllCheck)}`);
    assert.strictEqual(vaultAllCheck.desktopHidden, true, 'Vault all-time desktop table must be hidden at 375px');
    assert.strictEqual(vaultAllCheck.nativeSelectCount, 0, 'Vault must not use native <select> dropdown');
    assert.strictEqual(vaultAllCheck.hasModeTabs, true, 'Vault must show All-Time / By Event toggle tabs');
    assert.strictEqual(vaultAllCheck.hasSelectorCard, true, 'Vault must show #sdVaultSelectorCard');
    assert.strictEqual(vaultAllCheck.sheetOpened, true, 'openShowdownVaultPickerSheet must open Bottom Sheet overlay');
    assert.strictEqual(vaultAllCheck.hasCalendarEmojiInSheet, false, `Vault Bottom Sheet must not contain 📅 emoji: ${JSON.stringify(vaultAllCheck.sheetRows)}`);
    assert.strictEqual(vaultAllCheck.hasDoubleParenNyd, false, `Vault Bottom Sheet must strip outer parens on ([NYd] シトリン): ${JSON.stringify(vaultAllCheck.sheetRows)}`);
    assert.strictEqual(vaultAllCheck.sheetOverflow, false, 'Vault Bottom Sheet (375px) must have 0 horizontal overflow');
    const decIdx = vaultAllCheck.sheetRows.findIndex(t => t.includes('12/7-12/13'));
    const jun22Idx = vaultAllCheck.sheetRows.findIndex(t => t.includes('June 22'));
    const jun1Idx = vaultAllCheck.sheetRows.findIndex(t => t.includes('Jun 1st'));
    assert(decIdx > 0 && jun22Idx > decIdx && jun1Idx > jun22Idx, `Vault Bottom Sheet must sort chronologically newest-first: ${JSON.stringify(vaultAllCheck.sheetRows)}`);
    assert.strictEqual(vaultAllCheck.overflow375, false, 'Vault all-time mobile (375px) must have 0 horizontal overflow');

    const vaultCycleBefore = await page.evaluate(() => {
      const host = document.getElementById('__vaultTestHost');
      host.innerHTML = window.buildVaultModalContent('1770000000000', true);
      const hasRestore5Btn = host.innerText.includes('Restore All 5 Cycles');
      const totals = document.getElementById('sdVaultMobileTotals');
      const dayGrid = document.getElementById('sdVaultMobileDayGrid');
      const cards = Array.from(document.querySelectorAll('#sdVaultMobilePlayerCards .sd-player-card'));
      const minCardHeight = cards.length > 0 ? Math.min(...cards.map(c => c.getBoundingClientRect().height)) : 0;
      const clippedCount = cards.filter(c => c.scrollHeight > c.clientHeight + 2).length;
      return {
        hasRestore5Btn,
        totalBoxes: totals ? totals.querySelectorAll('.sd-progress-total-card').length : 0,
        hasVsCircle: (document.querySelector('#sdVaultMatchupCard .champ-match-vs-circle')?.textContent.trim() || '') === 'VS',
        hasStatusBadge: Boolean(document.querySelector('#sdVaultMatchupCard .champ-match-status-badge')),
        dayBoxes: dayGrid ? dayGrid.querySelectorAll('.sd-progress-day-card').length : 0,
        mvpCount: dayGrid ? dayGrid.querySelectorAll('.sd-pday-mvp').length : 0,
        cardCount: cards.length,
        minCardHeight,
        clippedCount,
        cardCollapsed: cards[0] ? !cards[0].open : false,
        overflow375: document.documentElement.scrollWidth > window.innerWidth
      };
    });
    assert.strictEqual(vaultCycleBefore.hasRestore5Btn, false, 'Vault Admin view must not render Restore All 5 Cycles button');
    assert.strictEqual(vaultCycleBefore.totalBoxes, 2, 'Vault mobile VS Totals must show 2 boxes');
    assert.strictEqual(vaultCycleBefore.hasVsCircle, true, 'Vault matchup card must show Alliance Championship VS circle');
    assert.strictEqual(vaultCycleBefore.hasStatusBadge, true, 'Vault matchup card must show centered status badge');
    assert.strictEqual(vaultCycleBefore.dayBoxes, 6, 'Vault mobile Daily Winners grid must show 6 boxes');
    assert.strictEqual(vaultCycleBefore.mvpCount, 6, `Vault mobile Daily Winners must auto-derive all 6 winners: ${JSON.stringify(vaultCycleBefore)}`);
    assert.strictEqual(vaultCycleBefore.cardCount, 25, 'Vault mobile must render all 25 player cards');
    assert(vaultCycleBefore.minCardHeight >= 44, `Vault mobile player cards must not squish below 44px: ${JSON.stringify(vaultCycleBefore)}`);
    assert.strictEqual(vaultCycleBefore.clippedCount, 0, `Vault mobile player cards must have zero vertical clipping: ${JSON.stringify(vaultCycleBefore)}`);
    assert.strictEqual(vaultCycleBefore.cardCollapsed, true, 'Vault player cards must start collapsed');
    assert.strictEqual(vaultCycleBefore.overflow375, false, 'Vault cycle mobile (375px) must have 0 horizontal overflow');

    await page.$eval('#sdVaultMobilePlayerCards .sd-player-summary', el => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
    await page.click('#sdVaultMobilePlayerCards .sd-player-summary');
    const vaultCycleAfter = await page.evaluate(() => {
      const card = document.querySelector('#sdVaultMobilePlayerCards .sd-player-card');
      const res = {
        isOpen: Boolean(card?.open),
        dayBoxCount: card ? card.querySelectorAll('.sd-day-box').length : 0,
        hasTotalBar: Boolean(card?.querySelector('.sd-player-total-bar')),
        overflow375: document.documentElement.scrollWidth > window.innerWidth
      };
      // Verify Edit Archive modal opens with all 6 Enemy score inputs pre-filled
      window.openEditShowdownArchiveModal('1770000000000', 'Aug 1 – Aug 7, 2026', '[TEST] Rivals');
      const editModal = document.getElementById('editShowdownArchiveModal');
      res.editModalOpened = Boolean(editModal);
      res.editEnemyD1 = document.getElementById('editSdArchD1')?.value || '';
      res.editEnemyD6 = document.getElementById('editSdArchD6')?.value || '';
      res.editInputCount = [1,2,3,4,5,6].filter(d => Boolean(document.getElementById('editSdArchD' + d))).length;
      editModal?.remove();
      document.getElementById('__vaultTestHost')?.remove();
      return res;
    });
    assert.strictEqual(vaultCycleAfter.isOpen, true, 'Tapping Vault player summary must expand Day 1-6 card');
    assert.strictEqual(vaultCycleAfter.dayBoxCount, 6, 'Expanded Vault card must show 6 Day boxes');
    assert.strictEqual(vaultCycleAfter.hasTotalBar, true, 'Expanded Vault card must show Total Score bar');
    assert.strictEqual(vaultCycleAfter.overflow375, false, 'Expanded Vault player card (375px) must have 0 horizontal overflow');
    assert.strictEqual(vaultCycleAfter.editModalOpened, true, 'openEditShowdownArchiveModal must render #editShowdownArchiveModal');
    assert.strictEqual(vaultCycleAfter.editInputCount, 6, 'Edit Archive modal must contain all 6 Enemy score inputs');
    assert.strictEqual(vaultCycleAfter.editEnemyD1, '1000', 'Edit Archive modal D1 input must be pre-filled');
    assert.strictEqual(vaultCycleAfter.editEnemyD6, '1200', 'Edit Archive modal D6 input must be pre-filled');

    await page.click('.ue-mode-tab[data-ue-tab="leaderboard"]');
    await page.waitForFunction(() => document.querySelector('#lbSubPills button[data-lb-sub="goals"]'), { timeout: 5000 });
    await page.click('#lbSubPills button[data-lb-sub="goals"]');
    const showdownGoalsCheck = await page.evaluate(() => ({
      visibleSubs: Array.from(document.querySelectorAll('.lb-board-card:not(.lb-hidden)')).map(c => c.getAttribute('data-lb-sub')),
      minCardWidth: Math.min(...Array.from(document.querySelectorAll('.lb-board-card:not(.lb-hidden)')).map(c => c.getBoundingClientRect().width)),
      overflow375: document.documentElement.scrollWidth > window.innerWidth
    }));
    assert.deepStrictEqual(showdownGoalsCheck.visibleSubs, ['goals'], `Showdown Event Goals must isolate goals card: ${JSON.stringify(showdownGoalsCheck)}`);
    assert(showdownGoalsCheck.minCardWidth >= 280, `Leaderboard cards must stack full-width on 375px mobile, got minCardWidth=${showdownGoalsCheck.minCardWidth}`);
    assert.strictEqual(showdownGoalsCheck.overflow375, false, 'Showdown mobile (375px) must have 0 horizontal overflow');

    // Switch Unified Event Dropdown to Alliance Championship (Live Data -> Leaderboard) & audit 768px + 1280px
    await page.select('#unifiedEventSelect', 'championship');
    await page.waitForFunction(() => document.getElementById('unifiedEventSelect')?.value === 'championship' && document.querySelector('.ue-mode-tab[data-ue-tab="leaderboard"]'), { timeout: 5000 });
    await page.click('.ue-mode-tab[data-ue-tab="leaderboard"]');
    await page.waitForFunction(() => document.querySelector('.lb-board-card[data-lb-sub="alltime"]') && document.getElementById('unifiedEventSelect')?.value === 'championship', { timeout: 5000 });
    await page.setViewport({ width: 768, height: 1024 });
    const overflow768 = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    assert.strictEqual(overflow768, false, 'Championship Leaderboard (768px) must have 0 horizontal overflow');
    await page.setViewport({ width: 1280, height: 800 });
    const overflow1280 = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    assert.strictEqual(overflow1280, false, 'Championship Leaderboard (1280px) must have 0 horizontal overflow');
    console.log('  ✅ Unified Events + Leaderboards (A+B Hybrid + Boxed Headers + Mobile Rank Cards + 375/768/1280px audit) verified');

    // ── 11. Verify Option C Avatar-First Native App Mobile Header (Signed-In, Guest & Desktop) ──
    await page.setViewport({ width: 375, height: 812 });
    const mobHeaderSignedIn = await page.evaluate(() => {
      window.updateNavbarUserIndicator(window.currentUser);
      const nav = document.querySelector('.navbar');
      const oldBrand = document.querySelector('.nav-brand');
      const newBrand = document.getElementById('mobileAppHeaderBrand');
      const signInBtn = document.getElementById('mobileHeaderSignInBtn');
      const adminBtn = document.getElementById('navAdminMenuBtn');
      const alertsBtn = document.getElementById('adminAlertsNavBtn');
      const settingsBtn = document.getElementById('settingsBtn');
      return {
        navHeight: nav ? Math.round(nav.getBoundingClientRect().height) : 0,
        oldBrandHidden: oldBrand ? getComputedStyle(oldBrand).display === 'none' : false,
        newBrandVisible: newBrand ? getComputedStyle(newBrand).display !== 'none' : false,
        titleText: document.getElementById('mobileHeaderTitle')?.textContent.trim() || '',
        signInHidden: signInBtn ? getComputedStyle(signInBtn).display === 'none' : false,
        adminVisible: adminBtn ? getComputedStyle(adminBtn).display !== 'none' : false,
        alertsVisible: alertsBtn ? getComputedStyle(alertsBtn).display !== 'none' : false,
        settingsVisible: settingsBtn ? getComputedStyle(settingsBtn).display !== 'none' : false,
        overflow375: document.documentElement.scrollWidth > window.innerWidth
      };
    });
    assert.strictEqual(mobHeaderSignedIn.oldBrandHidden, true, '.nav-brand must be hidden on 375px mobile');
    assert.strictEqual(mobHeaderSignedIn.newBrandVisible, true, '#mobileAppHeaderBrand must be visible on 375px mobile');
    assert(mobHeaderSignedIn.titleText.length > 0 && mobHeaderSignedIn.titleText !== 'WOS BDC', `Signed-in mobile header must show Chief name, got: ${mobHeaderSignedIn.titleText}`);
    assert.strictEqual(mobHeaderSignedIn.signInHidden, true, '#mobileHeaderSignInBtn must be hidden when signed in');
    assert.strictEqual(mobHeaderSignedIn.alertsVisible, true, '#adminAlertsNavBtn must be visible when signed in');
    assert.strictEqual(mobHeaderSignedIn.settingsVisible, true, '#settingsBtn must be visible on mobile');
    assert(mobHeaderSignedIn.navHeight <= 72, `Option C mobile header must be compact (<=72px), got ${mobHeaderSignedIn.navHeight}px`);
    assert.strictEqual(mobHeaderSignedIn.overflow375, false, 'Signed-in mobile header (375px) must have 0 horizontal overflow');

    const mobHeaderGuest = await page.evaluate(() => {
      window.updateNavbarUserIndicator(null);
      const signInBtn = document.getElementById('mobileHeaderSignInBtn');
      const alertsBtn = document.getElementById('adminAlertsNavBtn');
      const res = {
        titleText: document.getElementById('mobileHeaderTitle')?.textContent.trim() || '',
        signInVisible: signInBtn ? getComputedStyle(signInBtn).display !== 'none' : false,
        alertsHidden: alertsBtn ? getComputedStyle(alertsBtn).display === 'none' : false,
        overflow375: document.documentElement.scrollWidth > window.innerWidth
      };
      window.updateNavbarUserIndicator(window.currentUser);
      return res;
    });
    assert.strictEqual(mobHeaderGuest.titleText, 'WOS', 'Guest mobile header must show WOS');
    assert.strictEqual(mobHeaderGuest.signInVisible, true, '#mobileHeaderSignInBtn must be visible for guests on 375px');
    assert.strictEqual(mobHeaderGuest.alertsHidden, true, '#adminAlertsNavBtn must be hidden for guests on 375px');
    assert.strictEqual(mobHeaderGuest.overflow375, false, 'Guest mobile header (375px) must have 0 horizontal overflow');

    await page.setViewport({ width: 1280, height: 800 });
    const desktopHeaderCheck = await page.evaluate(() => {
      const appEl = document.getElementById('app');
      const lbDesk = document.querySelector('.lb-desktop-table-wrap');
      const lbCards = document.querySelector('.lb-mobile-rank-list');
      return {
        oldBrandHidden: getComputedStyle(document.querySelector('.nav-brand')).display === 'none',
        newBrandVisible: getComputedStyle(document.getElementById('mobileAppHeaderBrand')).display !== 'none',
        appMaxW: appEl ? Math.round(appEl.getBoundingClientRect().width) : 0,
        lbDeskHidden: lbDesk ? getComputedStyle(lbDesk).display === 'none' : true,
        lbCardsVisible: lbCards ? getComputedStyle(lbCards).display !== 'none' : true
      };
    });
    assert.strictEqual(desktopHeaderCheck.oldBrandHidden, true, 'Unified Option A must hide legacy .nav-brand at 1280px');
    assert.strictEqual(desktopHeaderCheck.newBrandVisible, true, 'Unified Option A must show #mobileAppHeaderBrand at 1280px');
    assert(desktopHeaderCheck.appMaxW <= 962, `Desktop #app shell must be centered <=960px, got ${desktopHeaderCheck.appMaxW}px`);
    assert.strictEqual(desktopHeaderCheck.lbDeskHidden, true, 'Legacy desktop leaderboard table must be hidden at 1280px');
    assert.strictEqual(desktopHeaderCheck.lbCardsVisible, true, 'Unified modern leaderboard cards must remain visible at 1280px');
    console.log('  ✅ Unified Option A App-Shell (Header, Floating Dock & Modern Cards) verified across 375px & 1280px');

    // ── 12. Verify Live Online/Views in Settings & Sign-Out Teardown Cleanup ──
    const v3435Check = await page.evaluate(() => {
      const strip = document.querySelector('#settingsSidebar .sidebar-header #sidebarLiveStatsStrip');
      const hasOnline = Boolean(document.getElementById('sidebar-online-counter'));
      const hasViews = Boolean(document.getElementById('sidebar-views-counter'));
      let unsubCalled = false;
      window._userRealtimeUnsub = () => { unsubCalled = true; };
      const hasTeardown = typeof window.teardownUserRealtimeSync === 'function';
      if (hasTeardown) window.teardownUserRealtimeSync();
      const hasNavOnline = Boolean(document.getElementById('online-counter'));
      const hasNavViews = Boolean(document.getElementById('views-counter'));
      return {
        hasStrip: Boolean(strip),
        hasOnline,
        hasViews,
        hasNavOnline,
        hasNavViews,
        hasTeardown,
        unsubCalled,
        unsubCleared: window._userRealtimeUnsub === null
      };
    });
    // v3.4.87 Redesign #3: duplicate drawer counters removed; navbar counters remain intact
    assert.strictEqual(v3435Check.hasStrip, false, `Duplicate #sidebarLiveStatsStrip should be removed in v3.4.87: ${JSON.stringify(v3435Check)}`);
    assert.strictEqual(v3435Check.hasNavOnline && v3435Check.hasNavViews, true, `Navbar live counters missing: ${JSON.stringify(v3435Check)}`);
    assert.strictEqual(v3435Check.hasTeardown && v3435Check.unsubCalled && v3435Check.unsubCleared, true, `teardownUserRealtimeSync failed: ${JSON.stringify(v3435Check)}`);
    console.log('  ✅ Redesign #3 duplicate drawer counters removed (navbar counters intact) & sign-out listener teardown verified');

    // ── 13. Verify Home Hybrid V1 (My Checklist + 4-Event Live Pulse + News) ──
    // Real live RTDB regression check (v3.4.63): even if Google display name ("Brian Cox") is passed,
    // fetchAccountAttendanceSnapshot must resolve chiefName ("BrianDCox") -> beartrap_donations/briandcox
    const liveBtCheck = await page.evaluate(async () => {
      window.currentUser = Object.assign({}, window.currentUser || {}, { gameId: '318843189', name: 'Brian Cox', chiefName: 'BrianDCox' });
      let liveAmount = 0;
      try {
        const r = await fetch('https://wos-dashboard-38d4c-default-rtdb.firebaseio.com/beartrap_donations/briandcox.json');
        const d = await r.json();
        liveAmount = Math.max(Number(d && d.current) || 0, Number(d && d.amount) || 0);
      } catch (e) {}
      const snap = await window.fetchAccountAttendanceSnapshot('318843189', 'Brian Cox');
      const bt = (snap && Array.isArray(snap.checklist)) ? snap.checklist.find(c => c.key === 'beartrap') : null;
      return { bt, liveAmount };
    });
    if (liveBtCheck && liveBtCheck.bt) {
      if (liveBtCheck.liveAmount > 0) {
        assert.strictEqual(liveBtCheck.bt.ok, true, `Expected Bear Trap Donations ok:true for BrianDCox (liveAmount=${liveBtCheck.liveAmount}), got ${JSON.stringify(liveBtCheck.bt)}`);
        assert(String(liveBtCheck.bt.badge || '').includes('🔱'), `Expected live spear badge for BrianDCox, got ${JSON.stringify(liveBtCheck.bt)}`);
      } else {
        assert.strictEqual(liveBtCheck.bt.state, 'missing', `Expected Bear Trap Donations missing when liveAmount=0, got ${JSON.stringify(liveBtCheck.bt)}`);
      }
    }

    await page.setViewport({ width: 375, height: 812 });
    await page.evaluate(async () => {
      window.fetchSheet = async () => ([]);
      window.fetchAccountAttendanceSnapshot = async () => ({
        checklist: [
          { key: 'showdown', icon: '🔥', label: 'Showdown', state: 'done', ok: true, badge: '✅ 0 Missed' },
          { key: 'championship', icon: '🏆', label: 'Championship', state: 'missing', ok: false, badge: '❌ Missing' },
          { key: 'mercenary', icon: '⚔️', label: 'Mercenary', state: 'done', ok: true, badge: '✅ Done' },
          { key: 'polar', icon: '🐻‍❄️', label: 'Polar Terrors', state: 'waiting', ok: false, badge: '⏳ Waiting for next event' },
          { key: 'beartrap', icon: '🐻', label: 'Bear Trap', state: 'waiting', ok: false, badge: '⏳ Waiting for next event' }
        ]
      });
      window.fetchMercenaryBossProgress = async () => ({ lv1: 15, lv2: 15, lv3: 13, lv4: 9, lv5: 7 });
      window.fetchChampionshipMatchups = async () => ({ rounds: { r1: { ourFlags: 28, enemyAlliance: { flags: 21 } } } });
      await window.views.home();
    });
    await page.waitForSelector('#homeMyChecklistBox', { visible: true, timeout: 5000 });
    const homeCheck = await page.evaluate(() => ({
      checklistTiles: document.querySelectorAll('#homeMyChecklistBox .home-check-tile').length,
      doneTiles: document.querySelectorAll('#homeMyChecklistBox .home-check-tile.is-done').length,
      missingTiles: document.querySelectorAll('#homeMyChecklistBox .home-check-tile.is-missing').length,
      checklistText: document.getElementById('homeMyChecklistBox')?.innerText || '',
      pulseCards: document.querySelectorAll('#homeLivePulseBox .home-pulse-card').length,
      pulseText: document.getElementById('homeLivePulseBox')?.innerText || '',
      hasChampPulse: (document.getElementById('homeLivePulseBox')?.innerText || '').includes('Championship'),
      hasNewsBox: Boolean(document.getElementById('homeNewsBox') && document.getElementById('newsContentContainer')),
      overflow375: document.documentElement.scrollWidth > window.innerWidth
    }));
    const hasLiveSdOnHome = homeCheck.pulseText.includes('Showdown');
    const expectedChecklistTiles = hasLiveSdOnHome ? 3 : 2;
    assert.strictEqual(homeCheck.checklistTiles, expectedChecklistTiles, `Home My Checklist must hide waiting Polar/Bear Trap (and idle Showdown when no live data): ${JSON.stringify(homeCheck)}`);
    assert.strictEqual(homeCheck.doneTiles, hasLiveSdOnHome ? 2 : 1, `Home Checklist must sync ok:true items as .is-done: ${JSON.stringify(homeCheck)}`);
    assert.strictEqual(homeCheck.missingTiles, 1, `Home Checklist must sync missing items as .is-missing: ${JSON.stringify(homeCheck)}`);
    assert(homeCheck.checklistText.includes('✅ Done'), `Home Checklist must display exact Account Hub badge text: ${JSON.stringify(homeCheck)}`);
    assert.strictEqual(homeCheck.hasChampPulse, true, 'Home Live Pulse must include active Alliance Championship card');
    assert(!homeCheck.pulseText.includes('Bear Trap Spears') || homeCheck.pulseCards >= 2, `Idle Bear Trap should be hidden unless live: ${JSON.stringify(homeCheck)}`);
    assert.strictEqual(homeCheck.hasNewsBox, true, 'Home must render #homeNewsBox and #newsContentContainer');
    assert.strictEqual(homeCheck.overflow375, false, 'Home Hybrid V1 (375px) must have 0 horizontal overflow');
    await page.setViewport({ width: 768, height: 1024 });
    assert.strictEqual(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth), false, 'Home Hybrid V1 (768px) overflow');
    await page.setViewport({ width: 1280, height: 800 });
    assert.strictEqual(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth), false, 'Home Hybrid V1 (1280px) overflow');
    console.log('  ✅ Home Hybrid V1 (Active-only Live Pulse + My Checklist + News + 375/768/1280px) verified');

    // ── 14. Verify Cleaned Showdown Admin Toolbar & 30s Smart BotHub Auto-Sync Status ──
    await page.setViewport({ width: 375, height: 812 });
    await page.evaluate(async () => {
      window.currentUser = Object.assign({}, window.currentUser || {}, { isAdmin: true, role: 'R5', chiefName: 'BrianDCox' });
      await window.views.showdownAdmin();
    });
    await page.waitForSelector('#sdBotHubAutoSyncStatus', { visible: true, timeout: 5000 });
    const sdAdminCheck = await page.evaluate(() => {
      const toolbar = document.querySelector('.sd-admin-toolbar');
      const toolbarText = toolbar ? toolbar.innerText : '';
      const menu = document.getElementById('sdAdminToolsMenu');
      const hiddenBeforeClick = menu ? getComputedStyle(menu).display === 'none' : false;
      document.getElementById('btnSdAdminToolsToggle')?.click();
      const openAfterClick = menu ? menu.classList.contains('is-open') && getComputedStyle(menu).display !== 'none' : false;
      const menuText = menu ? menu.innerText : '';
      window.closeSdAdminToolsMenu();
      const statusBefore = document.getElementById('sdBotHubAutoSyncStatus')?.textContent.trim() || '';
      window.scheduleAutoBotHubShowdownSync(5000);
      const statusPending = document.getElementById('sdBotHubAutoSyncStatus')?.textContent.trim() || '';
      const keepaliveBound = Boolean(window._sdBotHubKeepaliveBound && typeof window.flushAutoBotHubKeepalive === 'function');
      if (window._sdAutoBotHubTimer) { clearTimeout(window._sdAutoBotHubTimer); window._sdAutoBotHubTimer = null; }
      window._sdAutoBotHubPending = false;
      const dateBadgeText = document.getElementById('sdAdminHeaderDateBadge')?.textContent || '';
      const saveSdText = document.getElementById('btnManualSaveSd')?.textContent.trim() || '';
      const saveMetaText = document.getElementById('btnManualSaveMeta')?.textContent.trim() || '';
      const hasSaveLiveInd = Boolean(document.getElementById('sdSaveLiveIndicator'));
      const hasMetaLiveInd = Boolean(document.getElementById('sdMetaLiveIndicator'));
      const enemyDayCardCount = document.querySelectorAll('#sdEnemyDayGrid .sd-enemy-day-card').length;
      const enemyInputCount = [1, 2, 3, 4, 5, 6].filter(d => Boolean(document.querySelector(`#sdEnemyDayGrid #meta_es_${d}`))).length;
      return {
        hasMissedDays: toolbarText.includes('Missed Days'),
        hasSyncBtn: Boolean(document.getElementById('btnTriggerBotHubSdSync')),
        hasVault: toolbarText.includes('Vault'),
        hasCleanNames: toolbarText.includes('Clean Names'),
        hasRestore5: toolbarText.includes('Restore All 5 Cycles'),
        hasRestoreChoice: toolbarText.includes('Restore Choice'),
        hiddenBeforeClick,
        openAfterClick,
        menuHasPostHub: menuText.includes('Post Hub'),
        menuHasForceSync: menuText.includes('Force Sync BotHub'),
        menuHasReset: menuText.includes('Reset Event'),
        statusBefore,
        statusPending,
        keepaliveBound,
        badgeHasCalendarEmoji: dateBadgeText.includes('📅'),
        saveSdText,
        saveMetaText,
        hasSaveLiveInd,
        hasMetaLiveInd,
        enemyDayCardCount,
        enemyInputCount,
        overflow375: document.documentElement.scrollWidth > window.innerWidth
      };
    });
    assert.strictEqual(sdAdminCheck.hasMissedDays && sdAdminCheck.hasSyncBtn && sdAdminCheck.hasVault, true, `Showdown Admin toolbar missing core buttons: ${JSON.stringify(sdAdminCheck)}`);
    assert.strictEqual(sdAdminCheck.hasCleanNames || sdAdminCheck.hasRestore5 || sdAdminCheck.hasRestoreChoice, false, `Obsolete buttons must be removed from Showdown Admin toolbar: ${JSON.stringify(sdAdminCheck)}`);
    assert.strictEqual(sdAdminCheck.hiddenBeforeClick && sdAdminCheck.openAfterClick, true, `Tools popover must toggle cleanly: ${JSON.stringify(sdAdminCheck)}`);
    assert.strictEqual(sdAdminCheck.menuHasPostHub && sdAdminCheck.menuHasForceSync && sdAdminCheck.menuHasReset, true, `Tools popover must contain Post Hub, Force Sync BotHub, and Reset Event: ${JSON.stringify(sdAdminCheck)}`);
    assert(sdAdminCheck.statusPending.includes('Auto-Sync in 5s'), `scheduleAutoBotHubShowdownSync must update live status pill to 5s: ${JSON.stringify(sdAdminCheck)}`);
    assert.strictEqual(sdAdminCheck.keepaliveBound, true, `Keepalive close-flush listeners must be bound: ${JSON.stringify(sdAdminCheck)}`);
    assert.strictEqual(sdAdminCheck.badgeHasCalendarEmoji, false, `Showdown Admin date badge must not show 📅 emoji: ${JSON.stringify(sdAdminCheck)}`);
    assert.strictEqual(sdAdminCheck.saveSdText, 'SAVE', `Player save button must say SAVE: ${JSON.stringify(sdAdminCheck)}`);
    assert.strictEqual(sdAdminCheck.saveMetaText, 'SAVE', `Enemy save button must say SAVE: ${JSON.stringify(sdAdminCheck)}`);
    assert.strictEqual(sdAdminCheck.hasSaveLiveInd || sdAdminCheck.hasMetaLiveInd, false, `Real-time Firebase Sync spans must be removed: ${JSON.stringify(sdAdminCheck)}`);
    assert.strictEqual(sdAdminCheck.enemyDayCardCount, 6, `Enemy Alliance Settings must render 6 Day boxes: ${JSON.stringify(sdAdminCheck)}`);
    assert.strictEqual(sdAdminCheck.enemyInputCount, 6, `Enemy Alliance Settings must contain all 6 #meta_es inputs: ${JSON.stringify(sdAdminCheck)}`);
    assert.strictEqual(sdAdminCheck.overflow375, false, 'Showdown Admin (375px) must have 0 horizontal overflow');
    await page.setViewport({ width: 1280, height: 800 });
    assert.strictEqual(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth), false, 'Showdown Admin (1280px) overflow');
    console.log('  ✅ Showdown Admin 3-button toolbar, Tools menu, 5s Auto-Sync & keepalive close-flush verified');

    // Verify Frost Clan Command Center is strictly locked to Brian only (v3.4.76)
    const frostGuardCheck = await page.evaluate(() => ({
      ownerById: window.isFrostOwner({ gameId: '318843189', role: 'R5' }),
      ownerByEmail: window.isFrostOwner({ email: 'briandivacox@gmail.com' }),
      otherR5: window.isFrostOwner({ gameId: '999999999', role: 'R5', email: 'other@example.com' }),
      r4Officer: window.isFrostOwner({ gameId: '123456789', role: 'R4', email: 'r4@example.com' }),
      regularMember: window.isFrostOwner({ gameId: '555555555', role: 'R2', email: 'member@example.com' }),
      guest: window.isFrostOwner(null)
    }));
    assert.strictEqual(frostGuardCheck.ownerById, true, 'isFrostOwner must allow Brian by gameId');
    assert.strictEqual(frostGuardCheck.ownerByEmail, true, 'isFrostOwner must allow Brian by email');
    assert.strictEqual(frostGuardCheck.otherR5, false, 'isFrostOwner must block other R5 accounts');
    assert.strictEqual(frostGuardCheck.r4Officer, false, 'isFrostOwner must block R4 officers');
    assert.strictEqual(frostGuardCheck.regularMember, false, 'isFrostOwner must block regular members');
    assert.strictEqual(frostGuardCheck.guest, false, 'isFrostOwner must block guests');
    console.log('  ✅ Frost Clan owner-only lock verified (blocks R4/R5/members/guests)');

    assert.strictEqual(consoleErrors.length, 0, `Console errors detected: ${consoleErrors.join(' | ')}`);
    assert.strictEqual(pageErrors.length, 0, `Page errors detected: ${pageErrors.join(' | ')}`);
    assert.strictEqual(httpErrors.length, 0, `HTTP errors detected: ${httpErrors.join(' | ')}`);
    assert.strictEqual(failedRequests.length, 0, `Failed requests detected: ${failedRequests.join(' | ')}`);
    console.log('  ✅ Zero console errors, zero page errors, zero failed local requests, and zero horizontal overflow across 375px/768px/1280px!');
  } catch (err) {
    const appText = await page.evaluate(() => document.getElementById('app')?.innerText.slice(0, 400)).catch(() => '');
    console.error('Captured browser state:', { consoleErrors, pageErrors, appText });
    throw err;
  } finally {
    await browser.close();
    server.close();
  }
}

(async () => {
  try {
    runStaticVerification();
    await runHeadlessVerification();
    console.log('\n🎉 ALL OPTION A MASTER DIRECTORY HEADLESS TESTS PASSED!');
    process.exit(0);
  } catch (err) {
    console.error('❌ Test failed:', err);
    process.exit(1);
  }
})();
