# Task List: Global Auto-Sleep Bandwidth Shield (`v3.4.0`)

- [x] **1. Clean House & Pre-Change Backup**
  - [x] Delete `backups/wos_website_backup_pre_v3.3.184.tar.gz` and create `backups/wos_website_backup_pre_v3.4.0.tar.gz` (excluding `.git`, `node_modules`, `dist`, `backups`) keeping strictly 2 backups
- [x] **2. Implement Auto-Sleep Bandwidth Shield (`src/firebase.js`, `main.js`, `style.css`)**
  - [x] Guard `window._wosPresenceHeartbeatInterval` in `src/firebase.js` with `!window.__WOS_AUTO_SLEEP__`
  - [x] Implement exemption (`?kiosk=1`, `?keepalive=1`), 60s hidden-tab sleep (`visibilitychange`, `pagehide`), 15-min visible-tab idle sleep (throttled `>= 2s` activity tracking), `enterSleep(reason)`, `wake(reason)`, and `window.__WOS_SLEEP_SHIELD__` in `main.js`
  - [x] Guard all background `setInterval` polls (`checkAppVersion`, `checkDeploymentStatus`, timers, tickers) while `window.__WOS_AUTO_SLEEP__` is `true`
  - [x] Implement `#autoSleepBanner` sleek dark-glass UI in `main.js` & `style.css` with zero mobile overflow
  - [x] Implement 10s anti-thrash wake sync + `checkAppVersion()` preserving 60s anti-loop reload guard
- [x] **3. Version Bump & App Store Changelog (`v3.4.0`)**
  - [x] Bump version to `3.4.0` in `package.json`, `version.json`, `public/version.json`, `public/sw.js`, `index.html`, and `main.js`
  - [x] Update `CHANGELOG.md` and `public/CHANGELOG.md` with App Store style entries (<= 10 words/bullet)
- [x] **4. Automated Testing & Build Verification**
  - [x] Create `tools/test_auto_sleep_shield_headless.cjs` covering `enterSleep('idle')`, `#autoSleepBanner`, polling pause, user click wake, `?kiosk=1` & `?keepalive=1` exemption, 0 console/page/404/500 errors, and 0 horizontal overflow across 375px/768px/1280px
  - [x] Add `tools/test_auto_sleep_shield_headless.cjs` to `package.json` `build` script and run `npm run build`
- [x] **5. Git Commit, Push, Deploy & Process Cleanup**
  - [x] Commit with `v3.4.0 : ...` and `Mini Summary:` and push to `origin/main` (GitHub Pages)
  - [x] Verified `firebase.json` only configures RTDB rules (GitHub Pages is the configured live hosting target via `.github/workflows/deploy.yml`)
  - [x] Verify no lingering background processes and announce Ready for Testing
