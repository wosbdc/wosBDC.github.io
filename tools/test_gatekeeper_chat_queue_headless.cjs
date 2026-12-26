// tools/test_gatekeeper_chat_queue_headless.cjs
const http = require('http');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');

const PORT = 8139;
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

function runStaticVerification() {
  console.log('🧪 Static & Config Verification: GateKeeper Event Summary Chat Queue & Calendar Sync...');
  const mainJs = fs.readFileSync(path.join(ROOT_DIR, 'main.js'), 'utf8').replace(/\r\n/g, '\n');
  const rulesJson = fs.readFileSync(path.join(ROOT_DIR, 'database.rules.json'), 'utf8');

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
  console.log('  ✅ main.js parsed with zero syntax errors');

  const rulesObj = JSON.parse(rulesJson);
  assert(rulesObj.rules.gatekeeper_chat_queue, 'database.rules.json must define gatekeeper_chat_queue');
  assert(
    rulesObj.rules.gatekeeper_chat_queue['.write'].includes("auth.token.email === 'briandivacox@gmail.com'") &&
    rulesObj.rules.gatekeeper_chat_queue['.write'].includes("config/admins"),
    'gatekeeper_chat_queue write rule must restrict to verified R4/R5 admins'
  );
  assert(mainJs.includes('window.openSendToGateKeeperModal ='), 'main.js must define consolidated window.openSendToGateKeeperModal');
  assert(mainJs.includes('window.buildChampionshipEventSummaryText ='), 'main.js must define window.buildChampionshipEventSummaryText');
  assert(mainJs.includes('window.sendChampionshipSummaryToChat ='), 'main.js must define window.sendChampionshipSummaryToChat');
  assert(mainJs.includes('id="btnCopyChampEventSummary"'), 'Championship banner must keep clipboard 📋 Event Summary button');
  assert(mainJs.includes('id="btnSendChampSummaryChat"'), 'Championship banner must add 📢 Send to Chat button');
  assert(mainJs.includes('id="copyMissedListBtn"'), 'Showdown modal must keep clipboard 📋 Event Summary button');
  assert(mainJs.includes('id="sendShowdownSummaryChatBtn"'), 'Showdown modal must add 📢 Send to Chat button');
  assert(mainJs.includes('repeatDays: String(queueOp.repeatDays || 0)'), 'Schedule sync must forward repeatDays to Apps Script');
  assert(mainJs.includes('syncScheduleToCalendar'), 'Schedule save must trigger syncScheduleToCalendar');
  assert(mainJs.includes('window.buildChampRoundReportText ='), 'main.js must define window.buildChampRoundReportText');
  assert(mainJs.includes('window.buildChampFullReportText ='), 'main.js must define window.buildChampFullReportText');
  assert(mainJs.includes('window.sendChampRoundReportToChat ='), 'main.js must define window.sendChampRoundReportToChat');
  assert(mainJs.includes('window.sendChampFullReportToChat ='), 'main.js must define window.sendChampFullReportToChat');
  assert(mainJs.includes('id="adm_champ_r${i}_send_chat_btn"'), 'Admin Matchups round card must include Send to Chat button');
  assert(mainJs.includes('id="adm_champ_send_full_chat_btn"'), 'Admin Matchups bottom bar must include Send Full Report button');
  assert(mainJs.includes('id="pub_champ_r${rNum}_send_chat_btn"'), 'Public Matchups round card must include manager-gated Send to Chat button');
  assert(mainJs.includes('id="pub_champ_send_full_chat_btn"'), 'Public Matchups banner must include manager-gated Send Full Report button');
  assert(mainJs.includes('window.formatMercenaryBossUnlocksReport ='), 'main.js must define window.formatMercenaryBossUnlocksReport');
  assert(mainJs.includes('window.sendMercenaryRallyToChat ='), 'main.js must define window.sendMercenaryRallyToChat');
  assert(mainJs.includes('id="mercBroadcastTabBosses"') && mainJs.includes('id="mercBroadcastTabCallout"'), 'Mercenary Rally Report modal must include Boss Unlocks and Chief Callout tabs');
  assert(mainJs.includes('id="mercSendBroadcastChatBtn"'), 'Mercenary Rally Report modal must include #mercSendBroadcastChatBtn');
  assert(mainJs.includes('window.buildPolarTerrorsPostChunks ='), 'main.js must define window.buildPolarTerrorsPostChunks');
  assert(mainJs.includes('window.openPolarTerrorsPostPipeline ='), 'main.js must define window.openPolarTerrorsPostPipeline');
  assert(mainJs.includes('id="ptPostPipelineBtn"'), 'Polar Terrors view must include #ptPostPipelineBtn');
  assert(mainJs.includes('id="ptPipelineAltsToggle"') && mainJs.includes('id="ptPipelineBotsToggle"') && mainJs.includes('id="ptPipelineSendGkBtn"'), 'Polar Terrors pipeline modal must include Alts/Bots toggles and Send to GateKeeper button');
  console.log('  ✅ All static bindings & security rules verified!');
}

async function runHeadlessVerification() {
  if (!puppeteer || !chromePath) {
    console.warn('⚠️ Puppeteer or Chrome not found. Skipping headless browser verification.');
    return;
  }
  console.log(`🚀 Launching Real Headless Chrome on http://localhost:${PORT}...`);

  const server = http.createServer((req, res) => {
    let reqPath = req.url.split('?')[0];
    if (reqPath === '/' || reqPath === '') reqPath = '/index.html';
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
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu']
  });

  const page = await browser.newPage();
  const consoleErrors = [];
  const pageErrors = [];
  const httpErrors = [];

  page.on('console', msg => {
    if (msg.type() === 'error') {
      const txt = msg.text();
      if (!txt.includes('favicon') && !txt.includes('Failed to load resource')) {
        consoleErrors.push(txt);
      }
    }
  });
  page.on('pageerror', err => pageErrors.push(err.message));
  page.on('response', res => {
    if (res.url().startsWith(`http://localhost:${PORT}`) && res.status() >= 400) {
      httpErrors.push(`${res.status()} ${res.url()}`);
    }
  });

  try {
    await page.setViewport({ width: 1280, height: 900 });
    await page.goto(`http://localhost:${PORT}/index.html`, { waitUntil: 'domcontentloaded', timeout: 15000 });
    await page.waitForFunction(() => typeof window.openSendToGateKeeperModal === 'function', { timeout: 10000 });

    const realAdminChecks = await page.evaluate(() => {
      window.systemAdmins = window.systemAdmins || {};
      window.currentUser = { gameId: '318843189' };
      const rootZeroArg = window.isAdminUser();
      const rootExplicit = window.isAdminUser(window.currentUser);
      const explicitNull = window.isAdminUser(null);

      window.currentUser = { gameId: '999999999' };
      const nonAdminZeroArg = window.isAdminUser();

      window.systemAdmins['555000111'] = 'R4';
      window.currentUser = { gameId: '555000111' };
      const r4ZeroArg = window.isAdminUser();
      delete window.systemAdmins['555000111'];

      window.currentUser = { uid: 'adm1', email: 'briandivacox@gmail.com', displayName: 'BrianDCox', gameId: '318843189', isAdmin: true };
      window.idToNameMap = { '318843189': 'BrianDCox' };
      window.isPlayerActiveMember = () => true;
      window.isSleepingMember = () => false;
      window.isBotAccount = () => false;
      window.cleanChiefName = n => n;
      window.flushAutoSaveSdEntry = () => {};
      return { rootZeroArg, rootExplicit, explicitNull, nonAdminZeroArg, r4ZeroArg };
    });
    assert.strictEqual(realAdminChecks.rootZeroArg, true, 'Real unmocked window.isAdminUser() must return true for R5 root admin');
    assert.strictEqual(realAdminChecks.rootExplicit, true, 'Real window.isAdminUser(user) must return true for R5 root admin');
    assert.strictEqual(realAdminChecks.explicitNull, false, 'Real window.isAdminUser(null) must stay strict false');
    assert.strictEqual(realAdminChecks.nonAdminZeroArg, false, 'Real window.isAdminUser() must return false for non-admin user');
    assert.strictEqual(realAdminChecks.r4ZeroArg, true, 'Real window.isAdminUser() must return true for R4 officer');

    await page.evaluate(() => {

      window._queuedPayloads = [];
      window._queueListeners = {};
      window._unsubCounts = {};
      window.saveFirebaseNodeWithFallback = async (nodePath, payload) => {
        window._queuedPayloads.push({ nodePath, payload });
        return true;
      };
      window.subscribeGateKeeperChatQueueItem = (queueId, cb) => {
        window._queueListeners[queueId] = cb;
        window._unsubCounts[queueId] = 0;
        return () => { window._unsubCounts[queueId] = (window._unsubCounts[queueId] || 0) + 1; };
      };
      window._sdSyncListeners = {};
      window._sdSyncUnsubCounts = {};
      window.subscribeShowdownSyncRequest = (reqId, cb) => {
        window._sdSyncListeners[reqId] = cb;
        window._sdSyncUnsubCounts[reqId] = 0;
        return () => { window._sdSyncUnsubCounts[reqId] = (window._sdSyncUnsubCounts[reqId] || 0) + 1; };
      };

      window.fetchChampionshipMatchups = async () => ({
        seasonName: 'Upcoming Season',
        ourState: '2089',
        seasonState: 'configured',
        rounds: {
          r1: { roundNum: 1, date: '12/1', enemyAlliance: { tag: 'FOE', name: 'Foe', state: '2090', flags: 0 }, ourScore: 0, ourFlags: 0 }
        }
      });
      window.fetchRoster = async () => ({
        p1: { gameId: '1001', name: 'Sentinel Frost', membershipStatus: 'active' },
        p2: { gameId: '1002', name: 'Favas', membershipStatus: 'active' },
        p3: { gameId: '1003', name: 'Sugardaddy', membershipStatus: 'active' }
      });
      window.fetchChampionshipData = async () => ({
        '1001': { gameId: '1001', name: 'Sentinel Frost', signedUp: true }
      });
    });

    // 1. Alliance Championship side-by-side buttons & native <dialog> E2E flow
    await page.evaluate(async () => { await views.championshipAdmin(); });
    await page.waitForSelector('#btnCopyChampEventSummary', { timeout: 5000 });
    await page.waitForSelector('#btnSendChampSummaryChat', { timeout: 5000 });

    const copyBtnText = await page.$eval('#btnCopyChampEventSummary', el => el.textContent.trim());
    const sendBtnText = await page.$eval('#btnSendChampSummaryChat', el => el.textContent.trim());
    assert(copyBtnText.includes('Event Summary'), `Expected Event Summary copy button, got "${copyBtnText}"`);
    assert(sendBtnText.includes('Send to Chat'), `Expected Send to Chat button, got "${sendBtnText}"`);

    await page.click('#btnSendChampSummaryChat');
    await page.waitForSelector('dialog#gkSendChatDialog[open]', { timeout: 3000 });

    const dlgChecks = await page.evaluate(() => {
      const dlg = document.getElementById('gkSendChatDialog');
      const h1 = document.getElementById('gkSendDialogTitle');
      const txt = document.getElementById('gkSendChatText')?.value || '';
      const tagAll = document.getElementById('gkSendTagAll')?.checked;
      return {
        tagName: dlg?.tagName,
        open: dlg?.open,
        hasRole: dlg?.hasAttribute('role'),
        hasAriaModal: dlg?.hasAttribute('aria-modal'),
        headingTag: h1?.tagName,
        txt,
        tagAll
      };
    });
    assert.strictEqual(dlgChecks.tagName, 'DIALOG');
    assert.strictEqual(dlgChecks.open, true);
    assert.strictEqual(dlgChecks.hasRole, false, 'Native modal <dialog> must NOT have redundant role="dialog"');
    assert.strictEqual(dlgChecks.hasAriaModal, false, 'Native modal <dialog> must NOT have redundant aria-modal');
    assert.strictEqual(dlgChecks.headingTag, 'H1');
    assert(dlgChecks.txt.includes('Event Summary') && dlgChecks.txt.includes('Favas'), 'Dialog textarea must contain Event Summary missing list');
    assert.strictEqual(dlgChecks.tagAll, true, '@All toggle must default to checked');

    // Submit & verify Firebase queue write + live status transition DOM mutations
    await page.click('#gkSendChatSubmitBtn');
    await page.waitForFunction(() => (document.getElementById('gkSendChatStatus')?.textContent || '').includes('Queued'), { timeout: 3000 });

    const lastPayload = await page.evaluate(() => window._queuedPayloads[window._queuedPayloads.length - 1]);
    assert(lastPayload.nodePath.startsWith('gatekeeper_chat_queue/gk_msg_'), 'Must write to gatekeeper_chat_queue/{id}');
    assert.strictEqual(lastPayload.payload.status, 'pending');
    assert.strictEqual(lastPayload.payload.tagAll, true);
    assert.strictEqual(lastPayload.payload.eventName, 'Alliance Championship');

    const qId = lastPayload.payload.id;
    await page.evaluate((id) => window._queueListeners[id]({ status: 'sending', chunks: 1 }), qId);
    const sendingMsg = await page.$eval('#gkSendChatStatus', el => el.textContent);
    assert(sendingMsg.includes('posting to Alliance Chat'), `Expected sending state text, got "${sendingMsg}"`);

    await page.evaluate((id) => window._queueListeners[id]({ status: 'sent', chunks: 2 }), qId);
    const sentMsg = await page.$eval('#gkSendChatStatus', el => el.textContent);
    assert(sentMsg.includes('Posted to Alliance Chat! (2 messages)'), `Expected sent state text, got "${sentMsg}"`);

    // Responsive horizontal overflow audit with dialog open (mobile 375, tablet 768, desktop 1280)
    for (const vp of [{ width: 375, height: 812 }, { width: 768, height: 1024 }, { width: 1280, height: 900 }]) {
      await page.setViewport(vp);
      const ov = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      assert(ov <= 1, `Horizontal overflow detected at ${vp.width}px: ${ov}px`);
    }
    await page.setViewport({ width: 1280, height: 900 });

    // Close dialog cleanly & verify listener cleanup
    await page.click('#gkSendChatCancelBtn');
    await page.waitForFunction(() => !document.getElementById('gkSendChatDialog'), { timeout: 2000 });
    const unsubCount = await page.evaluate((id) => window._unsubCounts[id] || 0, qId);
    assert(unsubCount >= 1, 'Closing dialog must unsubscribe queue listener');
    console.log('  ✅ Championship side-by-side buttons, <dialog> modal, queue lifecycle, and responsive audit passed!');

    // 2. Alliance Showdown Missed Days Report side-by-side buttons
    await page.evaluate(async () => {
      window.fetchShowdownData = async () => ({});
      await window.showMissedDaysReportModal();
    });
    await page.waitForSelector('#copyMissedListBtn', { timeout: 5000 });
    await page.waitForSelector('#sendShowdownSummaryChatBtn', { timeout: 5000 });

    await page.click('#sendShowdownSummaryChatBtn');
    await page.waitForSelector('dialog#gkSendChatDialog[open]', { timeout: 3000 });
    await page.click('#gkSendChatSubmitBtn');
    await page.waitForFunction(() => window._queuedPayloads.length >= 2, { timeout: 3000 });
    const sdPayload = await page.evaluate(() => window._queuedPayloads[window._queuedPayloads.length - 1]);
    assert.strictEqual(sdPayload.payload.eventName, 'Alliance Showdown');
    await page.click('#gkSendDialogCloseX');
    await page.waitForFunction(() => !document.getElementById('gkSendChatDialog'), { timeout: 2000 });
    await page.evaluate(() => document.getElementById('showdownMissedReportModal')?.remove());
    console.log('  ✅ Showdown Missed Days Report side-by-side Send to Chat flow passed!');

    // 3. Championship Matchups Round & Full Report fallback Send to Chat flow
    await page.evaluate(async () => {
      document.querySelectorAll('.modal-overlay, dialog').forEach(el => el.remove());
      window.isChampScheduleDoneCorrectly = () => true;
      window.getChampionshipScheduleStatus = async () => ({ isOnCooldown: false });
      window.getChampRoundReportData = (roundNum) => ({
        roundNum,
        ourFlags: roundNum === 1 ? 12 : 0,
        enemyFlags: roundNum === 1 ? 8 : 0,
        enemyName: roundNum === 1 ? '[AaA]AntekAntekAsing' : `Opponent ${roundNum}`,
        outcome: roundNum === 1 ? 'Victory' : 'Pending'
      });
      await views.championshipAdmin('matchups');
    });
    await page.waitForSelector('#adm_champ_r1_send_chat_btn', { timeout: 5000 });
    await page.waitForSelector('#adm_champ_send_full_chat_btn', { timeout: 5000 });

    await page.$eval('#adm_champ_r1_send_chat_btn', el => el.click());
    await page.waitForSelector('dialog#gkSendChatDialog[open]', { timeout: 3000 });
    const roundDlgChecks = await page.evaluate(() => ({
      txt: document.getElementById('gkSendChatText')?.value || '',
      tagAll: document.getElementById('gkSendTagAll')?.checked
    }));
    assert(roundDlgChecks.txt.includes('Alliance Championship Report'), 'Round modal must contain Alliance Championship Report');
    assert(roundDlgChecks.txt.includes('Round 1: Victory'), 'Round modal must contain Round 1 outcome');
    assert(roundDlgChecks.txt.includes('BDC: 12 flags Vs AaA : 8 flags'), 'Round modal must format flags and tag');
    assert.strictEqual(roundDlgChecks.tagAll, false, 'Championship round report @All toggle must default to unchecked');
    await page.click('#gkSendDialogCloseX');
    await page.waitForFunction(() => !document.getElementById('gkSendChatDialog'), { timeout: 2000 });

    await page.$eval('#adm_champ_send_full_chat_btn', el => el.click());
    await page.waitForSelector('dialog#gkSendChatDialog[open]', { timeout: 3000 });
    const fullDlgChecks = await page.evaluate(() => ({
      txt: document.getElementById('gkSendChatText')?.value || '',
      tagAll: document.getElementById('gkSendTagAll')?.checked
    }));
    assert(fullDlgChecks.txt.includes('Alliance Championship Report'), 'Full report modal must contain header');
    assert(fullDlgChecks.txt.includes('Round 1: Victory') && fullDlgChecks.txt.includes('Round 5: Pending'), 'Full report modal must contain Rounds 1 through 5');
    assert.strictEqual(fullDlgChecks.tagAll, false, 'Championship full report @All toggle must default to unchecked');
    await page.click('#gkSendChatCancelBtn');
    await page.waitForFunction(() => !document.getElementById('gkSendChatDialog'), { timeout: 2000 });
    console.log('  ✅ Championship Matchups Round & Full Report fallback Send to Chat flow passed!');

    // 4. Showdown Admin BotHub Sync Trigger & Discord Post Hub Send to Chat flow
    await page.evaluate(async () => {
      document.querySelectorAll('.modal-overlay, dialog, #showdownMissedReportModal, #showdownDiscordPostModal').forEach(el => el.remove());
      window.fetchMergedShowdown = async () => ({
        sdLiveData: {
          Guardian: { name: 'Guardian', d1: 4200000, d2: 0, d3: 0, d4: 0, d5: 0, d6: 0 },
          Alpha: { name: 'Alpha', d1: 2000000, d2: 0, d3: 0, d4: 0, d5: 0, d6: 0 }
        }
      });
      window._currentSdLiveData = {
        Guardian: { name: 'Guardian', d1: 4200000, d2: 0, d3: 0, d4: 0, d5: 0, d6: 0 },
        Alpha: { name: 'Alpha', d1: 2000000, d2: 0, d3: 0, d4: 0, d5: 0, d6: 0 }
      };
      await views.showdownAdmin();
    });
    await page.waitForSelector('#btnSdAdminToolsToggle', { visible: true, timeout: 5000 });
    await page.click('#btnSdAdminToolsToggle');
    await page.waitForSelector('#btnTriggerBotHubSdSync', { visible: true, timeout: 5000 });
    await page.evaluate(() => {
      document.querySelectorAll('.toast, #toast-container > *').forEach(el => el.remove());
      const b = document.getElementById('btnTriggerBotHubSdSync');
      if (b) b.scrollIntoView({ block: 'center', inline: 'center' });
    });
    await page.click('#btnTriggerBotHubSdSync');
    await page.waitForFunction(() => window._queuedPayloads.some(p => p.nodePath === 'showdown_meta/sync_request'), { timeout: 3000 });
    const syncReqPayload = await page.evaluate(() => [...window._queuedPayloads].reverse().find(p => p.nodePath === 'showdown_meta/sync_request'));
    assert.strictEqual(syncReqPayload.payload.status, 'pending');
    assert.strictEqual(syncReqPayload.payload.day, 1);

    const sdReqId = syncReqPayload.payload.requestId;
    await page.evaluate((id) => window._sdSyncListeners[id]({ requestId: id, status: 'done', message: 'Synced Day 1 on BDC-SERVER' }), sdReqId);
    const syncBtnDoneText = await page.$eval('#btnTriggerBotHubSdSync', el => el.textContent.trim());
    const sdUnsubCnt = await page.evaluate((id) => window._sdSyncUnsubCounts[id] || 0, sdReqId);
    assert(syncBtnDoneText.includes('BotHub Synced'), `Expected synced button label, got "${syncBtnDoneText}"`);
    assert(sdUnsubCnt >= 1, 'Showdown BotHub sync must unsubscribe listener upon done ack');

    await page.evaluate(() => window.openShowdownDiscordPostModal(1));
    await page.waitForSelector('#btnSendPost1Chat', { timeout: 5000 });
    await page.waitForSelector('#btnSendPost2Chat', { timeout: 5000 });
    await page.waitForSelector('#btnSendPost3Chat', { timeout: 5000 });
    await page.waitForSelector('#btnSendAllPostsChat', { timeout: 5000 });

    await page.click('#btnSendPost1Chat');
    await page.waitForSelector('dialog#gkSendChatDialog[open]', { timeout: 3000 });
    const p1DlgTxt = await page.$eval('#gkSendChatText', el => el.value);
    assert(p1DlgTxt.includes('Alliance Showdown Report') && p1DlgTxt.includes('Day 1 - Rise of the city') && p1DlgTxt.includes('Daily goal:') && !p1DlgTxt.includes('Won or Lost:') && !p1DlgTxt.includes('\nvs ') && !p1DlgTxt.includes('Inactive Chiefs'), 'Post 1 Send to Chat must populate Alliance Showdown Report metrics only');
    await page.click('#gkSendDialogCloseX');
    await page.waitForFunction(() => !document.getElementById('gkSendChatDialog'), { timeout: 2000 });

    await page.click('#btnSendPost2Chat');
    await page.waitForSelector('dialog#gkSendChatDialog[open]', { timeout: 3000 });
    const p2DlgTxt = await page.$eval('#gkSendChatText', el => el.value);
    assert(p2DlgTxt.includes('Inactive Chiefs') && !p2DlgTxt.includes('Showdown Leaderboard'), 'Post 2 Send to Chat must populate Inactive Chiefs list');
    await page.click('#gkSendChatCancelBtn');
    await page.waitForFunction(() => !document.getElementById('gkSendChatDialog'), { timeout: 2000 });

    await page.click('#btnSendPost3Chat');
    await page.waitForSelector('dialog#gkSendChatDialog[open]', { timeout: 3000 });
    const p3DlgTxt = await page.$eval('#gkSendChatText', el => el.value);
    assert(p3DlgTxt.includes('Showdown Leaderboard') && p3DlgTxt.includes('@Guardian') && p3DlgTxt.includes('https://tiny.cc/wosBDC'), 'Post 3 Send to Chat must populate Leaderboard text');
    await page.click('#gkSendChatCancelBtn');
    await page.waitForFunction(() => !document.getElementById('gkSendChatDialog'), { timeout: 2000 });

    const beforeQueueLen = await page.evaluate(() => window._queuedPayloads.filter(p => p.nodePath.startsWith('gatekeeper_chat_queue/')).length);
    await page.click('#btnSendAllPostsChat');
    await page.waitForSelector('dialog#gkSendChatDialog[open]', { timeout: 3000 });
    const multiMeta = await page.$eval('#gkSendChatMeta', el => el.textContent);
    assert(multiMeta.includes('3 separate WOS broadcasts') && multiMeta.includes('10s'), `Expected 10s multi-post meta note, got "${multiMeta}"`);
    await page.click('#gkSendChatSubmitBtn');
    await page.waitForFunction((prev) => window._queuedPayloads.filter(p => p.nodePath.startsWith('gatekeeper_chat_queue/')).length >= prev + 3, { timeout: 3000 }, beforeQueueLen);
    const sdBatchPayloads = await page.evaluate((prev) => window._queuedPayloads.filter(p => p.nodePath.startsWith('gatekeeper_chat_queue/')).slice(prev), beforeQueueLen);
    assert.strictEqual(sdBatchPayloads.length, 3, 'Send All 3 to Chat must enqueue 3 separate GateKeeper queue items');
    assert(sdBatchPayloads[0].payload.text.includes('Alliance Showdown Report') && sdBatchPayloads[0].payload.tagAll === true, 'Batch item 1 must be Report with @All=true');
    assert(sdBatchPayloads[1].payload.text.includes('Inactive Chiefs') && sdBatchPayloads[1].payload.tagAll === false, 'Batch item 2 must be Inactive Chiefs with @All=false');
    assert(sdBatchPayloads[2].payload.text.includes('Showdown Leaderboard') && sdBatchPayloads[2].payload.tagAll === false, 'Batch item 3 must be Leaderboard with @All=false');
    assert(sdBatchPayloads[0].payload.createdAt < sdBatchPayloads[1].payload.createdAt && sdBatchPayloads[1].payload.createdAt < sdBatchPayloads[2].payload.createdAt, 'Batch createdAt timestamps must preserve chronological 1->2->3 order');
    await page.click('#gkSendDialogCloseX');
    await page.waitForFunction(() => !document.getElementById('gkSendChatDialog'), { timeout: 2000 });

    for (const vp of [{ width: 375, height: 812 }, { width: 768, height: 1024 }, { width: 1280, height: 900 }]) {
      await page.setViewport(vp);
      const ov = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      assert(ov <= 1, `Horizontal overflow detected in Showdown Discord hub at ${vp.width}px: ${ov}px`);
    }
    await page.setViewport({ width: 1280, height: 900 });
    await page.evaluate(() => document.getElementById('showdownDiscordPostModal')?.remove());
    console.log('  ✅ Showdown Admin BotHub Sync & Discord Hub Send to Chat flows passed!');

    // Mercenary Prestige Live Rally Report -> 5-Boss Phaethon Unlocks (Emoji Option A) + Toggle + Send to Chat + R2 non-admin gate
    const exactBossFmt = await page.evaluate(() => window.formatMercenaryBossUnlocksReport({ lv1: 10, lv2: 10, lv3: 13, lv4: 9, lv5: 7 }));
    const expectedBossFmt = [
      '🎖️ [BDC] Phaethon Bosses:',
      '✅ 1 Theodore: UNLOCKED',
      '✅ 2 Zenobia: UNLOCKED',
      '⏳ 3 Helios: 13/15 (Lv10 Norm+)',
      '⏳ 4 Callisto: 9/15 (Lv15 Hard+)',
      '⏳ 5 Behemoth: 7/20 (Lv20 NM+)',
      '👉 Do highest Initiation Phase!'
    ].join('\n');
    assert.strictEqual(exactBossFmt, expectedBossFmt, `Exact 7-line Emoji Boss Unlocks format mismatch:\n${exactBossFmt}`);
    const worstCaseFmt = await page.evaluate(() => window.formatMercenaryBossUnlocksReport({ lv1: 0, lv2: 0, lv3: 0, lv4: 0, lv5: 0 }));
    const worstCaseCodepoints = Array.from(worstCaseFmt).length;
    assert(worstCaseCodepoints <= 210, `Worst-case Emoji Option A message exceeds 210 Unicode chars: ${worstCaseCodepoints}`);
    assert(worstCaseFmt.split('\n').every(l => Array.from(l).length <= 32), `Every Emoji Option A line must fit <= 32 Unicode chars:\n${worstCaseFmt}`);

    await page.evaluate(async () => {
      window.fetchMercenaryData = async () => ({
        '318843189': { scoutLevel: 15, signedUp: true },
        '345120987': { scoutLevel: 5, signedUp: true }
      });
      window.fetchMercenaryBossProgress = async () => ({ lv1: 10, lv2: 10, lv3: 13, lv4: 9, lv5: 7 });
      await window.openMercenaryRallyReportModal();
    });
    await page.waitForSelector('#mercSendBroadcastChatBtn', { timeout: 5000 });
    const defaultTaTxt = await page.$eval('#mercRallyBroadcastText', el => el.value);
    assert.strictEqual(defaultTaTxt, expectedBossFmt, `Default Mercenary Rally Report textarea must show 5-boss Unlocks breakdown, got:\n${defaultTaTxt}`);

    await page.click('#mercBroadcastTabCallout');
    const calloutTaTxt = await page.$eval('#mercRallyBroadcastText', el => el.value);
    assert(calloutTaTxt.includes('🎯 [BDC] Unlock') || calloutTaTxt.includes('All 5 Phaethon Bosses UNLOCKED'), `Chief Callout tab must switch textarea to compact callout text, got "${calloutTaTxt}"`);
    assert(!calloutTaTxt.includes('@'), `Chief Callout must NOT contain @ signs, got "${calloutTaTxt}"`);
    assert(Array.from(calloutTaTxt).length <= 200, `Chief Callout must fit in <= 200 Unicode chars for 1 WOS bubble, got ${Array.from(calloutTaTxt).length}`);

    const behemothChunks = await page.evaluate(() => {
      const behemoth = window.MERCENARY_BOSS_PUSH_DEFS.find(b => b.key === 'lv5');
      const sample19 = [
        { name: 'BABY SAURO', scoutLevel: 0 },
        { name: 'Baggio_2', scoutLevel: 0 },
        { name: 'Dwarf 2', scoutLevel: 15 },
        { name: 'Favas', scoutLevel: 0 },
        { name: 'Gates of hell', scoutLevel: 0 },
        { name: 'Ice Mouse', scoutLevel: 0 },
        { name: 'Kit Carson', scoutLevel: 0 },
        { name: 'Licker', scoutLevel: 0 },
        { name: 'LORD AMOS', scoutLevel: 0 },
        { name: 'lord319285336', scoutLevel: 2 },
        { name: 'lord320989720', scoutLevel: 0 },
        { name: 'lord406136255', scoutLevel: 0 },
        { name: 'lord743783306', scoutLevel: 0 },
        { name: 'Mini Aga', scoutLevel: 0 },
        { name: 'NOMI', scoutLevel: 0 },
        { name: 'Player16', scoutLevel: 0 },
        { name: 'Player17', scoutLevel: 0 },
        { name: 'Player18', scoutLevel: 0 },
        { name: 'Player19', scoutLevel: 0 }
      ];
      return {
        chunks: window.formatBossPushCalloutChunks(behemoth, 15, sample19, []),
        names: sample19.map(c => c.name)
      };
    });
    assert(Array.isArray(behemothChunks.chunks) && behemothChunks.chunks.length >= 2, '19-chief Behemoth callout must split cleanly into >= 2 bubbles');
    const joinedBehemoth = behemothChunks.chunks.join('\n');
    assert(!joinedBehemoth.includes('@'), 'Behemoth chunks must not contain @ signs');
    assert(!/\+\d+\s+more/.test(joinedBehemoth), 'Behemoth chunks must NOT truncate chiefs with +N more');
    behemothChunks.chunks.forEach((ch, idx) => {
      assert(Array.from(ch).length <= 195, `Bubble ${idx + 1} must be <= 195 Unicode chars, got ${Array.from(ch).length}: ${ch}`);
    });
    behemothChunks.names.forEach(n => {
      assert(joinedBehemoth.includes(n), `Every chief must be listed by name — missing ${n}`);
    });
    assert(behemothChunks.chunks[0].includes('Dwarf 2 (Lv15)'), 'Bubble 1 must prioritize closest chief Dwarf 2 (Lv15) first');
    assert(behemothChunks.chunks[behemothChunks.chunks.length - 1].includes("Let's unlock Behemoth!"), 'Final bubble must include full closing line');

    await page.click('#mercBroadcastTabBosses');
    const backToBossTaTxt = await page.$eval('#mercRallyBroadcastText', el => el.value);
    assert.strictEqual(backToBossTaTxt, expectedBossFmt, 'Boss Unlocks tab must restore 5-boss breakdown');

    const mercBeforeLen = await page.evaluate(() => window._queuedPayloads.filter(p => p.nodePath.startsWith('gatekeeper_chat_queue/')).length);
    await page.click('#mercSendBroadcastChatBtn');
    await page.waitForSelector('dialog#gkSendChatDialog[open]', { timeout: 3000 });
    const mercDlgTxt = await page.$eval('#gkSendChatText', el => el.value);
    assert.strictEqual(mercDlgTxt, expectedBossFmt, `Expected 5-boss Phaethon Unlocks in GateKeeper dialog, got "${mercDlgTxt}"`);
    await page.click('#gkSendChatSubmitBtn');
    await page.waitForFunction((prev) => window._queuedPayloads.filter(p => p.nodePath.startsWith('gatekeeper_chat_queue/')).length > prev, { timeout: 3000 }, mercBeforeLen);
    const mercQueued = await page.evaluate(() => window._queuedPayloads.filter(p => p.nodePath.startsWith('gatekeeper_chat_queue/')).pop());
    assert.strictEqual(mercQueued.payload.eventName, 'Mercenary Prestige', 'Queued payload eventName must be Mercenary Prestige');
    assert.strictEqual(mercQueued.payload.tagAll, true, 'Mercenary Rally Send to Chat must default to @All = true');
    await page.click('#gkSendDialogCloseX');
    await page.waitForFunction(() => !document.getElementById('gkSendChatDialog'), { timeout: 2000 });
    await page.evaluate(() => document.getElementById('mercRallyReportModal')?.remove());

    // Confirm non-admin R2 user does NOT see #mercSendBroadcastChatBtn
    const r2SeesMercChatBtn = await page.evaluate(async () => {
      const origUser = window.currentUser;
      const origIsAdmin = window.isAdminUser;
      const origGetLvl = window.getAdminLevel;
      try {
        window.currentUser = { uid: 'r2_uid', name: 'RegularMember', isAdmin: false, adminLevel: 'R2' };
        window.isAdminUser = () => false;
        window.getAdminLevel = () => 'R2';
        await window.openMercenaryRallyReportModal();
        return document.getElementById('mercSendBroadcastChatBtn') !== null;
      } finally {
        document.getElementById('mercRallyReportModal')?.remove();
        window.currentUser = origUser;
        window.isAdminUser = origIsAdmin;
        window.getAdminLevel = origGetLvl;
      }
    });
    assert.strictEqual(r2SeesMercChatBtn, false, 'Non-admin R2 member must NOT see #mercSendBroadcastChatBtn in Live Rally Report');
    console.log('  ✅ Mercenary Prestige Live Rally Report Send to Chat + R4/R5 manager gate passed!');

    // 6. Polar Terrors 2-Step Express Post Pipeline (Mains / Alts / Bots -> GateKeeper)
    await page.evaluate(() => {
      window.ptShowAlts = false;
      window.ptShowBots = false;
      const app = document.getElementById('app') || document.body;
      app.innerHTML = `
        <button id="ptPostPipelineBtn" type="button" onclick="window.openPolarTerrorsPostPipeline()">📢 Post Pipeline</button>
        <table><tbody>
          <tr class="pt-row" data-chief-display="Goku" data-default-visible="1" data-is-alt="0" data-is-bot="0" data-status="missing"><td>Goku</td></tr>
          <tr class="pt-row" data-chief-display="thadwarf" data-default-visible="1" data-is-alt="0" data-is-bot="0" data-status="done"><td>thadwarf</td></tr>
          <tr class="pt-row" data-chief-display="Dwarf 2" data-default-visible="1" data-is-alt="1" data-is-bot="0" data-status="missing"><td>Dwarf 2</td></tr>
          <tr class="pt-row" data-chief-display="Sugardaddy" data-default-visible="1" data-is-alt="0" data-is-bot="1" data-status="missing"><td>Sugardaddy</td></tr>
        </tbody></table>
      `;
    });
    await page.click('#ptPostPipelineBtn');
    await page.waitForSelector('#ptPostPipelineModal', { visible: true, timeout: 3000 });

    const s1Init = await page.$eval('#ptPipelineSummaryStrip', el => el.textContent.trim());
    assert(s1Init.includes('Mains') && s1Init.includes('1 Missing Chiefs'), `Expected Mains-only 1 Missing, got "${s1Init}"`);

    await page.click('#ptPipelineAltsToggle');
    const s1Alts = await page.$eval('#ptPipelineSummaryStrip', el => el.textContent.trim());
    assert(s1Alts.includes('Mains + Alts') && s1Alts.includes('2 Missing Chiefs'), `Expected Mains + Alts 2 Missing, got "${s1Alts}"`);

    await page.click('#ptPipelineBotsToggle');
    const s1Bots = await page.$eval('#ptPipelineSummaryStrip', el => el.textContent.trim());
    assert(s1Bots.includes('Mains + Alts + Bots') && s1Bots.includes('3 Missing Chiefs'), `Expected Mains + Alts + Bots 3 Missing, got "${s1Bots}"`);

    for (const vp of [{ width: 375, height: 812 }, { width: 768, height: 1024 }, { width: 1280, height: 900 }]) {
      await page.setViewport(vp);
      const ov = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      assert(ov <= 1, `Horizontal overflow in #ptPostPipelineModal at ${vp.width}px: ${ov}px`);
    }
    await page.setViewport({ width: 1280, height: 900 });

    await page.click('#ptPipelineNextBtn');
    const step2Txt = await page.$eval('#ptPipelinePreviewText', el => el.value);
    assert(step2Txt.includes('Goku') && step2Txt.includes('Dwarf 2') && step2Txt.includes('Sugardaddy'), `Step 2 preview must include Missing Main, Alt, and Bot: "${step2Txt}"`);
    assert(!step2Txt.includes('thadwarf'), 'Done chief thadwarf must NOT be listed in Missing Callout');

    await page.click('#ptPipelineBackBtn');
    await page.click('#ptPipeTypeSummary');
    await page.click('#ptPipelineNextBtn');
    const sumTxt = await page.$eval('#ptPipelinePreviewText', el => el.value);
    assert(sumTxt.includes('Polar Terrors Progress: 1/4'), `Summary mode must show 1/4 progress, got "${sumTxt}"`);

    await page.click('#ptPipelineSendGkBtn');
    await page.waitForSelector('dialog#gkSendChatDialog[open]', { timeout: 3000 });
    const gkPtTxt = await page.$eval('#gkSendChatText', el => el.value);
    assert.strictEqual(gkPtTxt, sumTxt, 'GateKeeper dialog must receive the exact Polar Terrors pipeline text');
    await page.click('#gkSendDialogCloseX');
    await page.waitForFunction(() => !document.getElementById('gkSendChatDialog'), { timeout: 2000 });
    console.log('  ✅ Polar Terrors 2-Step Express Post Pipeline (Mains/Alts/Bots -> GateKeeper) passed!');

    assert.strictEqual(consoleErrors.length, 0, `Console errors detected: ${consoleErrors.join(' | ')}`);
    assert.strictEqual(pageErrors.length, 0, `Page errors detected: ${pageErrors.join(' | ')}`);
    assert.strictEqual(httpErrors.length, 0, `Local HTTP errors detected: ${httpErrors.join(' | ')}`);
    console.log('  ✅ Zero console, page, or HTTP errors!');
  } finally {
    await browser.close();
    server.close();
  }
}

(async () => {
  try {
    runStaticVerification();
    await runHeadlessVerification();
    console.log('\n🎉 ALL GATEKEEPER CHAT QUEUE HEADLESS TESTS PASSED!');
    process.exit(0);
  } catch (err) {
    console.error('❌ Test failed:', err);
    process.exit(1);
  }
})();
