# Task List: Bot Operations Radar & Fleet Health Fix (`v3.4.15`)

- [x] **1. Pre-Work Clean House & Backup**
  - [x] Clean house & create pre-v3.4.15 backup in `c:\Users\Brian\Documents\antigravity\wos-public-website_backups` (strictly `<= 2` backups, excluding `.git`, `node_modules`, `backups`, `dist`)
- [x] **2. Fix Bot Operations Radar & Fleet Health (`main.js`)**
  - [x] Update `window.getBotAutomationHealth(data)` with `isServerRunningNow` and guarded `inScheduledRest` / `isCooldownRest`
  - [x] Update `window.computeBotRadarCooldownState(data, health, cdInfo)` to prevent global cooldown overrides when bots are actively running
  - [x] Verify all callers (`getBotFleetSafetyHtml`, `getBotOperationsRadarHtml`, `updateBotOperationsRadarDom`, `_botRadarInterval`, bell/alert callers)
- [x] **3. Version Bump & App Store Changelog (`v3.4.15`)**
  - [x] Bump version to `3.4.15` in `package.json`, `version.json`, `public/version.json`, `public/sw.js`, `index.html`, and `main.js`
  - [x] Update `CHANGELOG.md` and `public/CHANGELOG.md` (`<= 10` words per bullet)
- [x] **4. Automated Verification & Build (`npm run build`)**
  - [x] Update `tools/test_bot_radar_headless.cjs` with `Daddydiva` + `Dwarfdaddy` active-over-hold and `COOLDOWN` `Parked (Rest)` assertions
  - [x] Run `npm run build` and verify 100% passing assertions, 0 console/page/HTTP errors, and 0 overflow at `375px`/`768px`/`1280px`
  - [x] Ensure all local servers and child processes are closed cleanly
- [x] **5. Commit, Deploy & Verify**
  - [x] Commit with `v3.4.15 : Prioritize active running bots over single-bot cooldown holds` and `Mini Summary:`
  - [x] Push `git push origin main` (and check Firebase Hosting config) and verify live deployment HTTP 200 (`v3.4.15`)
