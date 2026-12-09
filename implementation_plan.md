# Implementation Plan: Bot Operations Radar & Fleet Health Priority Fix (`v3.4.15`)

## Problem Statement
Live Firebase `/bot_status.json` telemetry can simultaneously contain active farming signals (`status: "ACTIVE"`, `activeAccount: "Daddydiva"`, `totalBots: 1`, `serverOnline: true`, `gnbotsOnline: true`, `isExecutingTasks: true`) alongside background single-bot hold metadata (`isCooldownRunning: true`, `cooldownAccount: "Dwarfdaddy"`, `cooldownSecondsLeft: 1553`, `secondsLeft: 1553`, or individual `fleet[i]` items with `status: "COOLDOWN"`).

Currently in `main.js`:
1. `window.getBotAutomationHealth(data)` marks `inScheduledRest` and `isCooldownRest` as `true` whenever `data.isCooldownRunning` or `cdSecs > 0` is present, even when bots are actively open and farming.
2. `window.computeBotRadarCooldownState(data, health, cdInfo)` marks global `hasCooldown = true` whenever `fleetHasCooldown`, `data.isCooldownRunning`, or `totalSecs > 0` is true, overriding clean active farming status on the server-wide Radar card.

## Architecture & Changes

### 1. Pre-Work Clean House & Backup
- Verify `c:\Users\Brian\Documents\antigravity\wos-public-website_backups` and `backups/` retain strictly `<= 2` backups.
- Create pre-v3.4.15 backup archive in `wos-public-website_backups` excluding `.git`, `node_modules`, `backups`, and `dist`.

### 2. `main.js` — Prioritize Active Running Bots over Single-Bot Holds
- **`window.getBotAutomationHealth(data)`**:
  - Compute `hasActiveBotSignal = Boolean(!isBlackout && status !== 'COOLDOWN' && status !== 'OFFLINE' && (status === 'ACTIVE' || data.isExecutingTasks === true || (data.serverOnline === true && data.gnbotsOnline === true && Number(data.totalBots || 0) > 0)))`.
  - Compute `inScheduledRest = Boolean(!hasActiveBotSignal && data.bothubOnline !== false && status !== 'OFFLINE' && ts > 0 && (isBlackout || ((status === 'COOLDOWN' || Boolean(data.isCooldownRunning) || cdSecs > 0) && remCdSecs > 0)))`.
  - Compute `isStale = Boolean(ts > 0 && !inScheduledRest && (now - ts > 60000))` cleanly without circular TDZ dependency or letting active server heartbeats skip staleness checks.
  - Compute `isHubOnline = Boolean(data.bothubOnline !== false && !isStale && ts > 0)`.
  - Compute `isServerRunningNow = Boolean(isHubOnline && hasActiveBotSignal)`.
  - Enforce `isCooldownRest = Boolean(isHubOnline && !isBlackout && !isServerRunningNow && (status === 'COOLDOWN' || Boolean(data.isCooldownRunning && cdSecs > 0) || remCdSecs > 0))` so `isCooldownRest` is strictly `false` when bots are actively running.
  - Compute `isServerOnline = Boolean(isHubOnline && status !== 'OFFLINE' && (data.serverOnline === true || isServerRunningNow))`.
  - Expose `isServerRunningNow` on the returned health object.
- **`window.computeBotRadarCooldownState(data, health, cdInfo)`**:
  - Compute `isServerRunningNow` from `health.isServerRunningNow` or active execution signals (`!isOffline && !isBlackout && status !== 'COOLDOWN' && status !== 'OFFLINE' && (status === 'ACTIVE' || data.isExecutingTasks === true || (health.isServerOnline && data.gnbotsOnline === true && Number(data.totalBots || 0) > 0))`).
  - Suppress global radar `hasCooldown` (`return { hasCooldown: false, remainingSecs: 0, timerText: '' }`) whenever `isServerRunningNow` is true, so individual bot holds like `Dwarfdaddy` stay visible on their individual Fleet Radar card (`COOLDOWN` / `Safe to log in`) without marking the server-wide Radar card or Bot Server badge as `Cooldown` / `Parked (Rest)`.
- **Callers (`getBotFleetSafetyHtml`, `getBotOperationsRadarHtml`, `updateBotOperationsRadarDom`, `_botRadarInterval`)**:
  - Ensure `getBotFleetSafetyHtml` normalizes `(fleetItem.status || '').toUpperCase() === 'COOLDOWN'` so individual held fleet cards still render `⏳ COOLDOWN` + `✅ Safe to log in` while active runners render `⛔ DO NOT LOG IN`.
  - Ensure `hasActiveRunner` also honors `health.isServerRunningNow` alongside `data.isExecutingTasks === true || status === 'ACTIVE'`.

### 3. Versioning & Changelog (`v3.4.15`)
- Bump `3.4.14` -> `3.4.15` across `package.json`, `version.json`, `public/version.json`, `public/sw.js`, `index.html`, and `main.js`.
- Update `CHANGELOG.md` and `public/CHANGELOG.md` with App Store style bullets (`<= 10` words each).

### 4. Automated Headless Chrome Verification
- Update `tools/test_bot_radar_headless.cjs` to assert:
  - Active runner (`Daddydiva`, `totalBots: 1`, `serverOnline: true`, `gnbotsOnline: true`, `isExecutingTasks: true`) with background hold (`isCooldownRunning: true`, `cooldownAccount: "Dwarfdaddy"`, `cooldownSecondsLeft: 1553`) displays `🟢 Online` on Bot Server, `Daddydiva` (`● IN PROGRESS`), `.border-active`, hidden global cooldown compartment, and individual `Dwarfdaddy` fleet card in `COOLDOWN`.
  - Global cooldown (`status: "COOLDOWN"`, `serverOnline: false`, `gnbotsOnline: false`, `totalBots: 0`, `secondsLeft: 1800`) displays `⏸️ Parked (Rest)` and `00:30:00` countdown.
  - Zero console/page/HTTP errors and zero horizontal overflow across `375px`, `768px`, and `1280px`.
- Run `npm run build` (includes full static + headless Chrome suites + `vite build`).

### 5. Dual Deploy & Verify
- Check `git remote -v`, `firebase.json`, `.firebaserc`.
- Commit with `v3.4.15 : Prioritize active running bots over single-bot cooldown holds` and `Mini Summary:`.
- Push `git push origin main` and check Firebase Hosting configuration (`firebase.json` only configures RTDB rules; verify live GitHub Pages HTTP 200 & `v3.4.15`).
