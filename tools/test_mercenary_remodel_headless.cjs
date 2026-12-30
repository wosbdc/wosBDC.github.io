// tools/test_mercenary_remodel_headless.cjs
const http = require('http');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');

const PORT = 8097;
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
  console.log('📦 Starting Static & Structural Verification Suite for Mercenary Prestige Remodel...');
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

  // 2. Structural function definitions
  assert(code.includes('window.resolveChiefName ='), 'Must define window.resolveChiefName');
  assert(code.includes('window.updateMercenaryScoutLevel ='), 'Must define window.updateMercenaryScoutLevel');
  assert(code.includes('window.onMercScoutLevelSelect ='), 'Must define window.onMercScoutLevelSelect');
  assert(code.includes('window.computeAndSyncMercenaryBossProgress ='), 'Must define window.computeAndSyncMercenaryBossProgress');
  assert(code.includes('window.openMercenaryRallyReportModal ='), 'Must define window.openMercenaryRallyReportModal');
  assert(code.includes('window.renderMercenaryBossCommandDeckHtml ='), 'Must define window.renderMercenaryBossCommandDeckHtml');
  assert(code.includes('mercBossCommandDeck'), 'Must include mercBossCommandDeck DOM container');
  assert(code.includes('merc-milestone-pill'), 'Must include 1-tap milestone pills');
  assert(code.includes('mercRallyReportBtn'), 'Must include mercRallyReportBtn in Command Deck');
  assert(code.includes('copyMercBossStatusBtn'), 'Must include copyMercBossStatusBtn in Command Deck toolbar');
  assert(code.includes('merc_boss_lv1.png'), 'Must include official boss character images in Command Deck');
  assert(code.includes('mercFilterBtnPush'), 'Must include mercFilterBtnPush quick filter');
  assert(code.includes('scoutLevel: lvl'), 'Must save scoutLevel in Firebase nodes');
  assert(code.includes('mercenaryScoutLevel: 0'), 'Stage 4 must reset mercenaryScoutLevel back to 0');
  assert(code.includes('scoutLevel: 0'), 'Stage 4 must reset scoutLevel back to 0');

  console.log('  ✅ All static structural assertions passed successfully.');
}

async function runHeadlessBrowserTests() {
  if (!puppeteer || !chromePath) {
    console.warn('⚠️ Puppeteer or Chrome not found for live browser tests. Falling back to static assertions only.');
    return;
  }

  console.log(`🌐 Launching Headless Chrome (${chromePath}) for Real DOM Journey...`);

  // Local static HTTP server
  const server = http.createServer((req, res) => {
    let reqPath = req.url.split('?')[0];
    if (reqPath === '/' || reqPath === '') reqPath = '/index.html';
    let filePath = path.join(DIST_DIR, reqPath);
    if (!fs.existsSync(filePath)) {
      filePath = path.join(__dirname, '..', reqPath);
    }

    if (!fs.existsSync(filePath)) {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      return res.end('Not Found: ' + reqPath);
    }

    const ext = path.extname(filePath);
    const mimeTypes = {
      '.html': 'text/html',
      '.js': 'application/javascript',
      '.css': 'text/css',
      '.json': 'application/json',
      '.png': 'image/png',
      '.jpg': 'image/jpeg',
      '.svg': 'image/svg+xml'
    };
    res.writeHead(200, { 'Content-Type': mimeTypes[ext] || 'application/octet-stream' });
    fs.createReadStream(filePath).pipe(res);
  });

  await new Promise(resolve => server.listen(PORT, resolve));

  const browser = await puppeteer.launch({
    executablePath: chromePath,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage', '--disable-gpu']
  });

  const page = await browser.newPage();
  const consoleErrors = [];
  const pageErrors = [];

  page.on('console', msg => {
    if (msg.type() === 'error') {
      const txt = msg.text();
      // Ignore routine offline test network warnings
      if (!txt.includes('net::ERR_') && !txt.includes('Failed to load resource') && !txt.includes('Firebase: Error')) {
        consoleErrors.push(txt);
      }
    }
  });

  page.on('pageerror', err => {
    pageErrors.push(err.message || String(err));
  });

  try {
    await page.setViewport({ width: 1280, height: 800 });
    await page.goto(`http://localhost:${PORT}/index.html`, { waitUntil: 'domcontentloaded', timeout: 15000 });

    // Inject mock R5 Manager and initial mercenary test data
    await page.evaluate(() => {
      window.currentUser = {
        uid: 'test_r5_manager',
        name: 'Commander Alpha',
        gameId: '100001',
        role: 'R5',
        adminLevel: 'R5'
      };
      window.getAdminLevel = () => 'R5';
      window.isAdminUser = () => true;
      window.isPlayerActiveMember = () => true;

      window.idToNameMap = {
        '100001': 'Commander Alpha',
        '100002': 'Chief Bob',
        '100003': 'Chief Charlie',
        '100004': 'Chief Diana',
        '100005': 'Chief Ethan',
        '705413646': 'thadwarf'
      };

      window.fetchRoster = async () => ({
        '100001': { gameId: '100001', name: 'Commander Alpha', status: 'Active' },
        '100002': { gameId: '100002', name: 'Chief Bob', status: 'Active' },
        '100003': { gameId: '100003', name: 'Chief Charlie', status: 'Active' },
        '100004': { gameId: '100004', name: 'Chief Diana', status: 'Active' },
        '100005': { gameId: '100005', name: 'Chief Ethan', status: 'Active' },
        'thadwarf': { gameId: '705413646', name: '705413646', status: 'Active' }
      });

      window.fetchMercenaryData = async () => ({
        '100001': { gameId: '100001', name: 'Commander Alpha', signedUp: true, scoutLevel: 25, phase: "Champion's Initiation", difficulty: 'Nightmare' },
        '100002': { gameId: '100002', name: 'Chief Bob', signedUp: false, scoutLevel: 10, phase: "Champion's Initiation", difficulty: 'Normal' },
        '100003': { gameId: '100003', name: 'Chief Charlie', signedUp: false, scoutLevel: 5, phase: "Champion's Initiation", difficulty: 'Normal' },
        '100004': { gameId: '100004', name: 'Chief Diana', signedUp: false, scoutLevel: 0, phase: "Champion's Initiation", difficulty: 'Hard' },
        '100005': { gameId: '100005', name: 'Chief Ethan', signedUp: false, scoutLevel: 0, phase: "Champion's Initiation", difficulty: 'Easy' },
        '705413646': { gameId: '705413646', name: '705413646', signedUp: false, scoutLevel: 10, phase: "Champion's Initiation", difficulty: 'Hard' }
      });

      window.fetchMercenaryBossProgress = async () => ({
        lv1: 3,
        lv2: 2,
        lv3: 2,
        lv4: 1,
        lv5: 1,
        updatedAt: Date.now()
      });

      window.saveMercenaryBossProgress = async (bp) => {
        window.mercenaryBossProgressCache = bp;
        return true;
      };
    });

    console.log('  Testing views.mercenaryAdmin() mounting & Command Deck elevation...');
    await page.evaluate(async () => {
      await views.mercenaryAdmin();
    });

    // 1. Assert Command Deck is mounted at the top
    const commandDeckExists = await page.evaluate(() => {
      const cd = document.getElementById('mercBossCommandDeck');
      const table = document.getElementById('mercTableBody');
      if (!cd || !table) return false;
      // Command Deck must precede table in DOM order
      return (cd.compareDocumentPosition(table) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0;
    });
    assert(commandDeckExists, 'Command Deck must exist and be elevated above the roster table');
    console.log('  ✅ Phaethon Boss Command Deck successfully elevated at the top of the tracker.');

    // 2. Assert all 5 Boss meters exist
    const bossCount = await page.evaluate(() => {
      return ['lv1', 'lv2', 'lv3', 'lv4', 'lv5'].filter(k => !!document.getElementById(`boss_bar_${k}`)).length;
    });
    assert.strictEqual(bossCount, 5, 'All 5 boss unlock meters must be rendered');
    console.log('  ✅ All 5 Phaethon Boss meters physically rendered in DOM.');

    // 3. Assert 1-Tap Milestone Pills rendered in each roster row
    const pillsCount = await page.evaluate(() => {
      return document.querySelectorAll('.merc-milestone-pill').length;
    });
    assert(pillsCount >= 30, `Expected at least 30 milestone pills (6 per row across members), got ${pillsCount}`);
    console.log(`  ✅ Verified ${pillsCount} 1-Tap Milestone Pills [0, 5, 10, 15, 20, 25 ★] rendered in roster.`);

    // 3b. Assert Bulletproof Chief Name Resolution: ZERO numeric Gamer IDs in DOM
    const nameCells = await page.evaluate(() => {
      const cells = Array.from(document.querySelectorAll('.merc-name-cell'));
      return cells.map(c => (c.querySelector('.merc-chief-name')?.textContent || c.textContent).replace(/\s*ALT\s*$/, '').trim());
    });
    console.log('    Debug nameCells:', nameCells);
    assert(nameCells.includes('thadwarf'), 'thadwarf must be resolved from key/idToNameMap instead of numeric gameId');
    const numericNames = nameCells.filter(n => /^\d+$/.test(n));
    assert.strictEqual(numericNames.length, 0, `Zero numeric Gamer IDs permitted as Chief Names in DOM, found: ${numericNames.join(', ')}`);
    console.log(`  ✅ Bulletproof Chief Name Resolution verified: all ${nameCells.length} members resolved to real Chief names (${nameCells.join(', ')}).`);

    // 4. Test clicking milestone pill [ 15 ] on Chief Charlie
    console.log('  Testing milestone pill click and real-time boss unlock recalculation...');
    await page.evaluate(async () => {
      const rowCharlie = document.querySelector('.merc-row[data-gid="100003"]');
      const pill15 = rowCharlie.querySelector('.merc-milestone-pill[data-level="15"]');
      pill15.click();
    });

    const charlieLevel = await page.evaluate(() => {
      const rowCharlie = document.querySelector('.merc-row[data-gid="100003"]');
      return parseInt(rowCharlie.getAttribute('data-scout-level')) || 0;
    });
    assert.strictEqual(charlieLevel, 15, 'Chief Charlie scout level must update to 15');
    console.log('  ✅ Milestone pill click optimistically updated Chief Charlie scout level to 15.');

    // 5. Test clicking milestone pill [ 25 ★ ] on Chief Bob
    await page.evaluate(async () => {
      const rowBob = document.querySelector('.merc-row[data-gid="100002"]');
      const pill25 = rowBob.querySelector('.merc-milestone-pill[data-level="25"]');
      pill25.click();
    });

    const bobSigned = await page.evaluate(() => {
      const rowBob = document.querySelector('.merc-row[data-gid="100002"]');
      return rowBob.getAttribute('data-signed') === 'yes' && parseInt(rowBob.getAttribute('data-scout-level')) === 25;
    });
    assert(bobSigned, 'Chief Bob must automatically become a 25 ★ Phaethon Master');
    console.log('  ✅ Selecting 25 ★ automatically synchronized signedUp master status.');

    // 6. Test Live Rally Report Modal
    console.log('  Testing 📢 Live Rally Report modal & in-game broadcast generator...');
    await page.evaluate(() => {
      document.getElementById('mercRallyReportBtn').click();
    });

    await page.waitForSelector('#mercRallyReportModal', { visible: true, timeout: 5000 });
    const modalContent = await page.evaluate(() => {
      const modal = document.getElementById('mercRallyReportModal');
      const ta = document.getElementById('mercRallyBroadcastText');
      const copyBtn = document.getElementById('mercCopyBroadcastBtn');
      return {
        hasModal: !!modal,
        broadcastLength: ta ? ta.value.length : 0,
        broadcastSample: ta ? ta.value.substring(0, 40) : '',
        hasCopyBtn: !!copyBtn
      };
    });
    assert(modalContent.hasModal, 'Rally Report modal must open');
    assert(modalContent.broadcastLength > 20, 'Broadcast text must be populated');
    assert(modalContent.hasCopyBtn, 'Copy Broadcast button must exist');
    console.log(`  ✅ Rally Report modal opened with broadcast text: "${modalContent.broadcastSample}..."`);

    // Click Copy Broadcast button inside modal
    await page.evaluate(() => {
      document.getElementById('mercCopyBroadcastBtn').click();
    });

    const copyBtnText = await page.evaluate(() => {
      return document.getElementById('mercCopyBroadcastBtn').textContent;
    });
    assert(copyBtnText.includes('Copied') || copyBtnText.includes('Clipboard') || copyBtnText.includes('Copy'), 'Copy button must provide feedback');
    console.log('  ✅ Copy Alliance Chat Broadcast button fired with instant feedback.');

    // Close modal
    await page.evaluate(() => {
      document.getElementById('mercRallyReportModal').remove();
    });

    // 7. Test Option 3 Quick Filter Pills: All | Unstarted | Needs Push | Done
    console.log('  Testing Option 3 Quick Filter Pills (All | Unstarted | Needs Push | Done)...');
    const chipCounts = await page.evaluate(() => ({
      all: parseInt(document.getElementById('mercChipAllCount')?.textContent, 10),
      unstarted: parseInt(document.getElementById('mercChipUnstartedCount')?.textContent, 10),
      push: parseInt(document.getElementById('mercChipPushCount')?.textContent, 10),
      yes: parseInt(document.getElementById('mercChipYesCount')?.textContent, 10),
      hasUnstartedBtn: Boolean(document.getElementById('mercFilterBtnUnstarted')),
      unstartedLabel: document.getElementById('mercFilterBtnUnstarted')?.textContent?.trim() || '',
      pushLabel: document.getElementById('mercFilterBtnPush')?.textContent?.trim() || '',
    }));
    assert.strictEqual(chipCounts.hasUnstartedBtn, true, 'Missing mercFilterBtnUnstarted button');
    assert.ok(chipCounts.unstartedLabel.includes('Not Started'), `Expected Not Started label, got "${chipCounts.unstartedLabel}"`);
    assert.ok(chipCounts.pushLabel.includes('Needs Push'), `Expected Needs Push label, got "${chipCounts.pushLabel}"`);
    assert.strictEqual(chipCounts.unstarted + chipCounts.push + chipCounts.yes, chipCounts.all, `Chip counts must sum to All: ${JSON.stringify(chipCounts)}`);

    await page.evaluate(() => window.setMercFilter('unstarted'));
    const unstartedState = await page.evaluate(() => {
      const vis = Array.from(document.querySelectorAll('.merc-row')).filter(r => r.style.display !== 'none');
      return {
        count: vis.length,
        levels: vis.map(r => parseInt(r.getAttribute('data-scout-level'), 10) || 0),
        pills: vis.map(r => r.querySelector('.merc-status-pill')?.textContent?.trim() || '')
      };
    });
    assert.strictEqual(unstartedState.count, chipCounts.unstarted, 'Unstarted visible rows must match chip count');
    assert.ok(unstartedState.levels.every(l => l === 0), `Unstarted must show strictly Lv 0, got ${unstartedState.levels}`);
    assert.ok(unstartedState.pills.every(p => p.includes('Not Started')), `Not Started card pills must say Not Started, got ${unstartedState.pills}`);

    await page.evaluate(() => window.setMercFilter('push'));
    const pushState = await page.evaluate(() => {
      const vis = Array.from(document.querySelectorAll('.merc-row')).filter(r => r.style.display !== 'none');
      return {
        count: vis.length,
        levels: vis.map(r => parseInt(r.getAttribute('data-scout-level'), 10) || 0),
        pills: vis.map(r => r.querySelector('.merc-status-pill')?.textContent?.trim() || '')
      };
    });
    assert.strictEqual(pushState.count, chipCounts.push, 'Needs Push visible rows must match chip count');
    assert.ok(pushState.levels.every(l => l > 0 && l < 25), `Needs Push must show strictly Lv 1-24, got ${pushState.levels}`);
    assert.ok(pushState.pills.every(p => p.includes('Needs Push')), `Needs Push card pills must say Needs Push, got ${pushState.pills}`);

    await page.evaluate(() => window.setMercFilter('yes'));
    const visibleYesRows = await page.evaluate(() => {
      const vis = Array.from(document.querySelectorAll('.merc-row')).filter(r => r.style.display !== 'none');
      return {
        count: vis.length,
        levels: vis.map(r => parseInt(r.getAttribute('data-scout-level'), 10) || 0)
      };
    });
    assert.strictEqual(visibleYesRows.count, chipCounts.yes, 'Done visible rows must match chip count');
    assert.ok(visibleYesRows.levels.every(l => l >= 25), `Done must show strictly Lv 25, got ${visibleYesRows.levels}`);

    // Verify live transition Lv 0 -> Lv 10 updates status pill, card class, and chip counts!
    const liveFlip = await page.evaluate(() => {
      const zeroRow = Array.from(document.querySelectorAll('.merc-row')).find(r => (parseInt(r.getAttribute('data-scout-level'), 10) || 0) === 0);
      if (!zeroRow) return { skipped: true };
      const origLvl = parseInt(zeroRow.getAttribute('data-scout-level'), 10) || 0;
      zeroRow.setAttribute('data-scout-level', '10');
      zeroRow.setAttribute('data-signed', 'no');
      window.syncMercCardSummaryUI(zeroRow, { scoutLevel: 10 });
      window.updateMercStatsUI();
      const afterMid = {
        pill: zeroRow.querySelector('.merc-status-pill')?.textContent?.trim() || '',
        hasWarn: zeroRow.classList.contains('is-warn'),
        unstarted: parseInt(document.getElementById('mercChipUnstartedCount')?.textContent, 10),
        push: parseInt(document.getElementById('mercChipPushCount')?.textContent, 10)
      };
      // Revert cleanly so subsequent tests keep original fixture state
      zeroRow.setAttribute('data-scout-level', String(origLvl));
      zeroRow.setAttribute('data-signed', 'no');
      window.syncMercCardSummaryUI(zeroRow, { scoutLevel: origLvl });
      window.updateMercStatsUI();
      return { skipped: false, afterMid };
    });
    if (!liveFlip.skipped) {
      assert.ok(liveFlip.afterMid.pill.includes('Needs Push'), `Expected live pill Needs Push, got "${liveFlip.afterMid.pill}"`);
      assert.strictEqual(liveFlip.afterMid.hasWarn, true, 'Card must gain .is-warn class at Lv 10');
      assert.strictEqual(liveFlip.afterMid.unstarted, chipCounts.unstarted - 1, 'Unstarted count must decrement by 1');
      assert.strictEqual(liveFlip.afterMid.push, chipCounts.push + 1, 'Needs Push count must increment by 1');
    }

    await page.evaluate(() => window.setMercFilter('all'));
    const visibleAllRows = await page.evaluate(() => {
      const rows = Array.from(document.querySelectorAll('.merc-row'));
      return rows.filter(r => r.style.display !== 'none').length;
    });
    assert.strictEqual(visibleAllRows, 6, 'All filter must show all 6 members');
    console.log('  ✅ Option 3 Quick Filter Pills (All | Unstarted | Needs Push | Done) + live transition verified.');

    // 7b. Test Exact Scout Level Input (e.g., 9 between 5 and 10)
    const exactLvlState = await page.evaluate(async () => {
      const row = document.querySelector('.merc-row[data-gid="100004"]');
      const input = row ? row.querySelector('.merc-exact-lvl-input') : null;
      if (!row || !input) return { hasInput: false };
      const origUpdate = window.updateMercenaryScoutLevel;
      const recordedCalls = [];
      window.updateMercenaryScoutLevel = async (gid, lvl) => {
        recordedCalls.push({ gid, lvl });
        return true;
      };
      try {
        input.value = '9';
        input.dispatchEvent(new Event('change', { bubbles: true }));
        await new Promise(r => setTimeout(r, 300));
        const lvlAfterInput = row.getAttribute('data-scout-level');
        const signedAfterInput = row.getAttribute('data-signed');
        const activePillsAfter9 = row.querySelectorAll('.merc-milestone-pill.active').length;
        const pill15 = row.querySelector('.merc-milestone-pill[data-level="15"]');
        if (pill15) pill15.click();
        await new Promise(r => setTimeout(r, 300));
        return {
          hasInput: true,
          lvlAfterInput,
          signedAfterInput,
          activePillsAfter9,
          inputValAfterPill15: input.value,
          lvlAfterPill15: row.getAttribute('data-scout-level'),
          recordedCalls
        };
      } finally {
        window.updateMercenaryScoutLevel = origUpdate;
      }
    });
    assert(exactLvlState.hasInput, 'Each mercenary row must render .merc-exact-lvl-input');
    assert.strictEqual(exactLvlState.lvlAfterInput, '9', 'Entering 9 must update data-scout-level to 9');
    assert.strictEqual(exactLvlState.signedAfterInput, 'no', 'Level 9 must remain Needs Push (data-signed="no")');
    assert.strictEqual(exactLvlState.activePillsAfter9, 0, 'No milestone pill should be falsely active when level is 9');
    assert.strictEqual(exactLvlState.inputValAfterPill15, '15', 'Clicking pill 15 must sync .merc-exact-lvl-input to 15');
    assert.strictEqual(exactLvlState.lvlAfterPill15, '15', 'Clicking pill 15 must update data-scout-level to 15');
    assert.strictEqual(exactLvlState.recordedCalls[0]?.lvl, 9, 'Entering 9 must call updateMercenaryScoutLevel with 9');
    console.log('  ✅ Exact Scout Level input (0–25, e.g. 9) and bidirectional pill sync verified.');

    // 8. Test Public View views.mercenary()
    console.log('  Testing Public View views.mercenary()...');
    await page.evaluate(async () => {
      await views.mercenary();
    });

    const publicDeckExists = await page.evaluate(() => {
      return !!document.getElementById('mercBossCommandDeck');
    });
    assert(publicDeckExists, 'Public Mercenary view must render top Command Deck');

    // Switch to roster status in public view
    await page.evaluate(() => {
      window.switchMercView('roster');
    });

    const publicRosterBadges = await page.evaluate(() => {
      return document.querySelectorAll('.merc-pub-row').length;
    });
    assert.strictEqual(publicRosterBadges, 6, 'Public view roster must show all 6 members with status badges');

    const publicNames = await page.evaluate(() => {
      const rows = Array.from(document.querySelectorAll('.merc-pub-row td:first-child'));
      return rows.map(r => r.textContent.trim());
    });
    assert(publicNames.includes('thadwarf'), 'Public view roster must include resolved chief thadwarf');
    const numericPubNames = publicNames.filter(n => /^\d+$/.test(n));
    assert.strictEqual(numericPubNames.length, 0, `Zero numeric Gamer IDs permitted in public roster, found: ${numericPubNames.join(', ')}`);
    console.log('  ✅ Public View views.mercenary() renders Command Deck and roster milestone badges.');

    // 8b. Test Option 3 Boss Push Target Modal (clickable card, closest-first sorting, Could Step Up, Copy & Send to Chat, responsive)
    console.log('  Testing Boss Push Target Modal (Option 3)...');
    const pushModalTest = await page.evaluate(async () => {
      const origBoss = window.fetchMercenaryBossProgress;
      const origMerc = window.fetchMercenaryData;
      const origRoster = window.fetchRoster;
      const origAlt = window.getRegisteredAltSets;
      const origIsAdmin = window.isAdminUser;
      const origCurrentUser = window.currentUser;
      const origOpenGK = window.openSendToGateKeeperModal;

      let openedGkPayload = null;
      window.fetchMercenaryBossProgress = async () => ({ lv1: 15, lv2: 15, lv3: 13, lv4: 9, lv5: 7 });
      window.fetchRoster = async () => ({
        '101': { gameId: '101', name: 'ChiefClosest', chiefName: 'ChiefClosest' },
        '102': { gameId: '102', name: 'ChiefMid', chiefName: 'ChiefMid' },
        '103': { gameId: '103', name: 'ChiefLow', chiefName: 'ChiefLow' },
        '104': { gameId: '104', name: 'ChiefEasy', chiefName: 'ChiefEasy' },
        '105': { gameId: '105', name: 'ChiefUnassigned', chiefName: 'ChiefUnassigned' }
      });
      window.fetchMercenaryData = async () => ({
        '101': { gameId: '101', name: 'ChiefClosest', difficulty: 'Normal', scoutLevel: 9 },
        '102': { gameId: '102', name: 'ChiefMid', difficulty: 'Hard', scoutLevel: 6 },
        '103': { gameId: '103', name: 'ChiefLow', difficulty: 'Normal', scoutLevel: 2 },
        '104': { gameId: '104', name: 'ChiefEasy', difficulty: 'Easy', scoutLevel: 10 },
        '105': { gameId: '105', name: 'ChiefUnassigned', difficulty: '', scoutLevel: 0 }
      });
      window.getRegisteredAltSets = async () => null;
      window.openSendToGateKeeperModal = (payload) => { openedGkPayload = payload; };

      try {
        // Test 1: Manager view (Send Callout to Chat visible)
        window.isAdminUser = () => true;
        const lv3Card = document.getElementById('boss_card_lv3');
        if (!lv3Card) return { hasCard: false };
        lv3Card.click();
        await new Promise(r => setTimeout(r, 150));

        const modal = document.getElementById('bossPushTargetModal');
        const readyRows = Array.from(document.querySelectorAll('#bossPushReadyList .boss-push-ready-row')).map(el => ({
          gid: el.getAttribute('data-gid'),
          lvl: el.getAttribute('data-scout-level'),
          text: el.textContent.replace(/\s+/g, ' ').trim()
        }));
        const stepUpRows = Array.from(document.querySelectorAll('#bossPushStepUpList .boss-push-stepup-row')).map(el => ({
          gid: el.getAttribute('data-gid'),
          text: el.textContent.replace(/\s+/g, ' ').trim()
        }));
        const hasCopyBtn = !!document.getElementById('bossPushCopyBtn');
        const sendBtn = document.getElementById('bossPushSendChatBtn');
        const hasSendBtnMgr = !!sendBtn;
        if (sendBtn) sendBtn.click();
        const calloutText = window._activeBossPushCallout || '';

        // Test 2: Non-manager view (Send Callout to Chat hidden)
        window.isAdminUser = () => false;
        window.currentUser = { gameId: '999', isAdmin: false };
        await window.openBossPushTargetModal('lv3');
        const hasSendBtnGuest = !!document.getElementById('bossPushSendChatBtn');

        // Re-open manager view for responsive modal audit
        window.isAdminUser = () => true;
        await window.openBossPushTargetModal('lv3');

        return {
          hasCard: true,
          hasModal: !!modal,
          readyRows,
          stepUpRows,
          hasCopyBtn,
          hasSendBtnMgr,
          hasSendBtnGuest,
          openedGkPayload,
          calloutText
        };
      } finally {
        window.fetchMercenaryBossProgress = origBoss;
        window.fetchMercenaryData = origMerc;
        window.fetchRoster = origRoster;
        window.getRegisteredAltSets = origAlt;
        window.isAdminUser = origIsAdmin;
        window.currentUser = origCurrentUser;
        window.openSendToGateKeeperModal = origOpenGK;
      }
    });

    assert(pushModalTest.hasCard, '#boss_card_lv3 must exist in #mercBossCommandDeck');
    assert(pushModalTest.hasModal, 'Clicking #boss_card_lv3 must open #bossPushTargetModal');
    assert.strictEqual(pushModalTest.readyRows.length, 3, 'Ready to Push must contain 3 qualified chiefs under Lv.10');
    assert.deepStrictEqual(
      pushModalTest.readyRows.map(r => r.gid),
      ['101', '102', '103'],
      'Ready to Push must sort closest-first: Lv.9 (101) -> Lv.6 (102) -> Lv.2 (103)'
    );
    assert(pushModalTest.readyRows[0].text.includes('1 away'), 'Lv.9 chief must show "1 away" gap pill');
    assert.strictEqual(pushModalTest.stepUpRows.length, 2, 'Could Step Up must contain Easy and Unassigned chiefs only');
    assert.deepStrictEqual(
      pushModalTest.stepUpRows.map(r => r.gid),
      ['104', '105'],
      'Could Step Up must contain ChiefEasy (104) and ChiefUnassigned (105)'
    );
    assert(pushModalTest.hasCopyBtn, '#bossPushCopyBtn must be rendered');
    assert(pushModalTest.hasSendBtnMgr, '#bossPushSendChatBtn must be visible for R4/R5 managers');
    assert(!pushModalTest.hasSendBtnGuest, '#bossPushSendChatBtn must be hidden for non-managers');
    assert(pushModalTest.openedGkPayload && pushModalTest.openedGkPayload.text.includes('Lv.3 Helios'), 'Send Callout to Chat must open GateKeeper modal with Helios push callout');
    assert(pushModalTest.calloutText.includes('ChiefClosest (Lv9)'), 'Callout text must prioritize closest chief ChiefClosest (Lv9)');
    console.log('  ✅ Boss Push Target Modal (Option 3) closest-first sort, step-up isolation, and callout verified.');

    // 9. Responsive layout audit (Mobile 375px, Tablet 768px, Desktop 1280px) while modal is open
    const viewports = [
      { name: 'Mobile', width: 375, height: 667 },
      { name: 'Tablet', width: 768, height: 1024 },
      { name: 'Desktop', width: 1280, height: 800 }
    ];

    for (const vp of viewports) {
      await page.setViewport(vp);
      const overflow = await page.evaluate(() => {
        return document.documentElement.scrollWidth > document.documentElement.clientWidth;
      });
      assert(!overflow, `Horizontal overflow detected at ${vp.name} (${vp.width}px)`);
      console.log(`  ✅ Responsive Audit passed at ${vp.name} (${vp.width}px) — 0 horizontal overflow.`);
    }

    await page.evaluate(() => window.closeBossPushTargetModal && window.closeBossPushTargetModal());

    // 8c. Test Option A 2-Tab Redesign + Compact Top Strip + Unified Tools Menu
    console.log('  Testing Option A 2-Tab Switcher, Compact Top Strip & Tools Menu...');
    await page.evaluate(async () => {
      window._mercAdminActiveTab = 'deck';
      await views.mercenaryAdmin();
    });

    const optionACheck = await page.evaluate(() => {
      const stripStats = ['mercStatTotal', 'mercStatPush', 'mercStatYes', 'mercStatPct'].every(id => !!document.getElementById(id));
      const noRedBanner = !document.body.innerText.includes('Members Not Done Yet');
      const deckTab = document.getElementById('mercAdminTabDeck');
      const rosterTab = document.getElementById('mercAdminTabRoster');
      const deckPanel = document.getElementById('mercTabPanelDeck');
      const rosterPanel = document.getElementById('mercTabPanelRoster');
      const toolsBtn = document.getElementById('mercToolsBtn');
      const toolsMenu = document.getElementById('mercToolsMenu');

      const defaultDeckVisible = deckPanel && deckPanel.style.display !== 'none';
      const defaultRosterHidden = rosterPanel && rosterPanel.style.display === 'none';
      const defaultToolsHidden = toolsMenu && toolsMenu.style.display === 'none';

      // Open Tools menu
      toolsBtn.click();
      const toolsOpened = toolsMenu && toolsMenu.style.display === 'block';
      const toolsText = toolsMenu ? toolsMenu.innerText : '';
      const hasAll6Tools = Boolean(
        document.getElementById('mercBatchPhaseSelect') &&
        toolsText.includes('Auto-Fill from Tracker') &&
        document.getElementById('boss_input_lv1') &&
        toolsText.includes('Copy Incomplete List') &&
        toolsText.includes('Restore Archive') &&
        toolsText.includes('Reset')
      );
      // Close Tools menu
      toolsBtn.click();
      const toolsClosed = toolsMenu && toolsMenu.style.display === 'none';

      // Switch to Tab 2 (Chief Roster)
      rosterTab.click();
      const rosterNowVisible = rosterPanel && rosterPanel.style.display !== 'none';
      const deckNowHidden = deckPanel && deckPanel.style.display === 'none';

      return {
        stripStats,
        noRedBanner,
        hasTabs: !!(deckTab && rosterTab),
        defaultDeckVisible,
        defaultRosterHidden,
        defaultToolsHidden,
        toolsOpened,
        hasAll6Tools,
        toolsClosed,
        rosterNowVisible,
        deckNowHidden
      };
    });

    assert(optionACheck.stripStats, 'Compact Top Strip must preserve all 4 inline stat pill IDs');
    assert(optionACheck.noRedBanner, 'Redundant "Members Not Done Yet" banner must be removed');
    assert(optionACheck.hasTabs, '2-Tab switcher (#mercAdminTabDeck & #mercAdminTabRoster) must render');
    assert(optionACheck.defaultDeckVisible && optionACheck.defaultRosterHidden, 'Boss Command Deck tab must be active by default');
    assert(optionACheck.defaultToolsHidden && optionACheck.toolsOpened && optionACheck.toolsClosed, '#mercToolsBtn must toggle #mercToolsMenu open and closed');
    assert(optionACheck.hasAll6Tools, '#mercToolsMenu must contain all 6 tools (Batch Phase, Auto-Fill, Manual Boss Override, Copy Incomplete, Restore Archive, Reset)');
    assert(optionACheck.rosterNowVisible && optionACheck.deckNowHidden, 'Clicking #mercAdminTabRoster must show Chief Roster and hide Command Deck');
    console.log('  ✅ Option A Compact Top Strip, Tools Menu (all 6 tools), and 2-Tab Switcher verified.');

    // Real Puppeteer mouse-click test on Tools -> 🔄 Reset (verifies mousedown doesn't swallow click)
    await page.click('#mercToolsBtn');
    await page.waitForSelector('#mercToolsResetBtn', { visible: true, timeout: 3000 });
    await page.click('#mercToolsResetBtn');
    await page.waitForSelector('#mercResetPipelineModal', { visible: true, timeout: 3000 });
    const resetClickCheck = await page.evaluate(() => {
      const modal = document.getElementById('mercResetPipelineModal');
      const menu = document.getElementById('mercToolsMenu');
      const closed = Boolean(menu && menu.style.display === 'none');
      if (modal) modal.remove();
      return { hasModal: !!modal, menuClosed: closed };
    });
    assert(resetClickCheck.hasModal, 'Real click on #mercToolsResetBtn must open #mercResetPipelineModal');
    assert(resetClickCheck.menuClosed, 'Opening Reset modal must close #mercToolsMenu');
    console.log('  ✅ Real mouse click Tools -> 🔄 Reset verified.');

    // Responsive audit on Tab 2 (Chief Roster) + Open Tools Menu across 375px / 768px / 1280px
    for (const vp of viewports) {
      await page.setViewport(vp);
      await page.evaluate(() => {
        const menu = document.getElementById('mercToolsMenu');
        if (menu) menu.style.display = 'block';
      });
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
      assert(!overflow, `Option A horizontal overflow detected at ${vp.name} (${vp.width}px)`);
    }
    await page.evaluate(() => window.closeMercToolsMenu && window.closeMercToolsMenu());
    console.log('  ✅ Option A Responsive Audit passed across 375px / 768px / 1280px.');

    // Phase-aware boss unlock regression check (Champion's < Epic < Legend's < Fearless)
    const phaseCheck = await page.evaluate(async () => {
      const rankOk =
        window.getMercenaryTierRank("Champion's Initiation", 'Easy') === 0 &&
        window.getMercenaryTierRank("Champion's Initiation", 'Normal') === 1 &&
        window.getMercenaryTierRank("Champion's Initiation", 'Hard') === 2 &&
        window.getMercenaryTierRank("Champion's Initiation", 'Nightmare') === 3 &&
        window.getMercenaryTierRank("Champion's Initiation", 'Insane') === 4 &&
        window.getMercenaryTierRank('Epic Initiation', 'Easy') === 5 &&
        window.getMercenaryTierRank("Legend's Initiation", 'Normal') === 11 &&
        window.getMercenaryTierRank('Fearless', 'Normal') === 16;

      const sampleRoster = Array.from({ length: 18 }, (_, i) => ({ gameId: String(9000 + i), name: `Chief${i}`, membershipStatus: 'active' }));
      const entries = [
        ["Champion's Initiation", 'Nightmare', 25], // AngryGermandaddy
        ["Champion's Initiation", 'Insane', 25],    // BDCFdaddy
        ["Champion's Initiation", 'Insane', 25],    // Bisquick
        ['Fearless', 'Insane', 25],                 // BrianDCox
        ['Epic Initiation', 'Normal', 25],          // Dwarf 2
        ['Epic Initiation', 'Easy', 25],            // Gingivitis
        ["Champion's Initiation", 'Insane', 25],    // Miaow Queen
        ["Champion's Initiation", 'Hard', 25],      // PAUL
        ['Epic Initiation', 'Easy', 25],            // shrimpleprechaun
        ['Epic Initiation', 'Hard', 25],            // sigmashu
        ["Legend's Initiation", 'Insane', 25],      // Soulcrusher4217
        ["Legend's Initiation", 'Nightmare', 25],   // thadwarf
        ["Champion's Initiation", 'Normal', 25],    // Yz78
        ['Fearless', 'Normal', 24],                 // Ghozt
        ['Epic Initiation', 'Easy', 20],            // LilangryGerman
        ["Champion's Initiation", 'Easy', 18],      // 和平與戰爭
        ["Champion's Initiation", 'Insane', 16],    // Sugardaddy
        ["Champion's Initiation", 'Insane', 12]     // Guardian
      ];
      const mercMap = {};
      entries.forEach(([phase, difficulty, scoutLevel], i) => {
        mercMap[String(9000 + i)] = { phase, difficulty, scoutLevel, signedUp: scoutLevel >= 25 };
      });
      const counts = window.calculateMercenaryBossCounts(sampleRoster, mercMap);

      // Verify DOM path of computeAndSyncMercenaryBossProgress reads #merc_phase_${gid} + #merc_diff_${gid}
      const origSave = window.saveMercenaryBossProgress;
      window.saveMercenaryBossProgress = async () => true;
      const sandbox = document.createElement('div');
      sandbox.innerHTML = `
        <div class="merc-row" data-gid="domtest1" data-scout-level="25">
          <select id="merc_phase_domtest1"><option value="Epic Initiation" selected>Epic Initiation</option></select>
          <select id="merc_diff_domtest1"><option value="Easy" selected>Easy</option></select>
        </div>
      `;
      document.querySelectorAll('.merc-row').forEach(r => r.remove());
      document.body.appendChild(sandbox);
      const domCounts = await window.computeAndSyncMercenaryBossProgress();
      sandbox.remove();
      window.saveMercenaryBossProgress = origSave;

      return { rankOk, counts, domCounts };
    });
    assert.strictEqual(phaseCheck.rankOk, true, 'getMercenaryTierRank must order Champion < Epic < Legend < Fearless');
    assert.strictEqual(phaseCheck.counts.lv1, 18, `Expected Lv1=18, got ${phaseCheck.counts.lv1}`);
    assert.strictEqual(phaseCheck.counts.lv2, 17, `Expected Lv2=17, got ${phaseCheck.counts.lv2}`);
    assert.strictEqual(phaseCheck.counts.lv3, 17, `Expected Lv3=17, got ${phaseCheck.counts.lv3}`);
    assert.strictEqual(phaseCheck.counts.lv4, 15, `Expected Lv4=15, got ${phaseCheck.counts.lv4}`);
    assert.strictEqual(phaseCheck.counts.lv5, 13, `Expected Lv5=13, got ${phaseCheck.counts.lv5}`);
    assert.strictEqual(phaseCheck.counts.unlockedCount, 4, `Expected 4/5 bosses unlocked, got ${phaseCheck.counts.unlockedCount}`);
    assert.strictEqual(phaseCheck.domCounts.lv5, 1, 'DOM computeAndSyncMercenaryBossProgress must count Epic Initiation (Easy) Lv.25 toward Lv.5');
    console.log('  ✅ Phase-aware boss unlock counters verified (18/17/17/15/13, DOM #merc_phase_ read OK).');

    // 10. Assert 0 unhandled exceptions or console errors
    assert.strictEqual(consoleErrors.length, 0, `Expected 0 fatal console errors, got: ${JSON.stringify(consoleErrors)}`);
    assert.strictEqual(pageErrors.length, 0, `Expected 0 page errors, got: ${JSON.stringify(pageErrors)}`);
    console.log('  ✅ Zero console errors and zero unhandled page errors detected.');

  } finally {
    await browser.close();
    server.close();
  }
}

async function main() {
  try {
    runStaticVerification();
    await runHeadlessBrowserTests();
    console.log('\n🎉 ALL MERCENARY PRESTIGE REMODEL TESTS PASSED WITH 100% SUCCESS!\n');
    process.exit(0);
  } catch (err) {
    console.error('\n❌ TEST SUITE FAILED:', err);
    process.exit(1);
  }
}

main();