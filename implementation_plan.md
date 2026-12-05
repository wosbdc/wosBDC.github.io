# Implementation Plan: Global Auto-Sleep Bandwidth Shield (`v3.4.0`)

## Problem Statement
Unattended visitor browsers keep Firebase RTDB WebSockets open and run periodic background intervals (`version.json` checks, presence heartbeats, GitHub status checks, and live countdown tickers), consuming continuous database bandwidth and battery. Meanwhile, kiosk displays (`?kiosk=1`) or explicit keep-alive tabs (`?keepalive=1`) must remain permanently awake.

## Architecture & Implementation Details

### 1. Exemption & State Management (`main.js`)
- Define `window.__WOS_AUTO_SLEEP__ = false` at startup.
- Implement `isExempt()` checking `window.location.search` for `kiosk=1` or `keepalive=1` (via `URLSearchParams` and regex boundary check).
- Expose `window.__WOS_SLEEP_SHIELD__ = { enterSleep, wake, isSleeping, isExempt }`.
- Unify with existing `window.handleFirebaseVisibilityChange`, `window.getFirebaseBandwidthGuardState`, and `window._fbVisibilityPauseDelayMs` (updated default `60000`ms = 60s grace) so existing Phase 7 tests in `tools/test_bot_radar_headless.cjs` pass seamlessly.

### 2. Hidden-Tab (60s Grace) & Visible-Tab Idle (15 min) Triggers (`main.js`)
- **Hidden-Tab Auto-Sleep**: Listen to `visibilitychange` and `pagehide`. When hidden (and not exempt), start a `60,000ms` timer (`window._fbVisibilityPauseDelayMs`); if still hidden when it fires, call `enterSleep('hidden')`.
- **Visible-Tab Idle Sleep**: Listen to `pointerdown`, `keydown`, `scroll`, `touchstart`, and `mousemove` (activity timer reset throttled `>= 2000ms`). If visible and untouched for `15 minutes` (`900,000ms`, configurable via `window._wosIdleSleepDelayMs`), call `enterSleep('idle')`.
- **On `enterSleep(reason)`**:
  - Refuse if `isExempt()` returns `true`.
  - Set `sleeping = true` and `window.__WOS_AUTO_SLEEP__ = true`.
  - Sever Firebase RTDB connection cleanly via `goOffline(db)` and sync `window._fbVisibilityState`.
  - Short-circuit all background `setInterval` loops while `window.__WOS_AUTO_SLEEP__` is `true`:
    - `src/firebase.js`: `_wosPresenceHeartbeatInterval` (45s heartbeat).
    - `main.js`: `checkAppVersion` (30s `version.json` poll), `checkDeploymentStatus` (60s dev poll), `updateNewMemberBadge`, `_botRadarInterval`, `maintenanceCountdownInterval`, `_champCooldownInterval`, `_shieldTickerInterval`, `_autoJoinTickerInterval`, `_bellCountdownInterval`, `_eventReminderTickerInterval`, `_homeCountdownInterval`, `_scheduleCountdownTimer`, `updateGlobalTimers`, FC badge scanner, and `pollInterval`.
  - Render/show `#autoSleepBanner` (sleek dark-glass bottom banner, responsive across 375px/768px/1280px):
    `'💤 Live updates paused to save bandwidth — tap or move mouse to resume'`.

### 3. Instant Seamless Wake (`main.js`)
- On `visibilitychange` back to `'visible'`, `pageshow` when visible, OR any user interaction (`pointerdown`, `click`, `keydown`, `scroll`, `touchstart`, `mousemove`) while `sleeping === true`:
  - Set `sleeping = false` and `window.__WOS_AUTO_SLEEP__ = false`.
  - Hide/remove `#autoSleepBanner`.
  - Reconnect Firebase RTDB via `goOnline(db)` and sync `window._fbVisibilityState`.
  - Trigger cooldown-guarded fresh sync (`>= 10s` anti-thrash cooldown) refreshing schedule/badge/id-map caches and calling `checkAppVersion()` (preserving 60s `wos_last_auto_reload_ts` anti-loop reload guard).

### 4. Styling (`style.css`)
- Add responsive dark-glass styling for `#autoSleepBanner` ensuring `max-width: calc(100vw - 24px)`, clean wrapping on 375px mobile, high contrast, and zero horizontal overflow.

### 5. Verification, Versioning & Deployment
- Clean house in `backups/`: remove `wos_website_backup_pre_v3.3.184.tar.gz`, create `wos_website_backup_pre_v3.4.0.tar.gz` (retaining strictly 2 backups).
- Bump version cleanly under `.99` rollover cap to `3.4.0` in `package.json`, `version.json`, `public/version.json`, `public/sw.js`, `index.html`, `main.js`, `CHANGELOG.md`, and `public/CHANGELOG.md`.
- Add headless Chrome test suite `tools/test_auto_sleep_shield_headless.cjs` and wire into `package.json` `build` script.
- Run full `npm run build` (all unit + headless Chrome suites), verify 0 console/page/404/500 errors and 0 horizontal overflow across 375px, 768px, 1280px.
- Commit and push to `origin/main` (GitHub Pages) and check Firebase Hosting configuration.
