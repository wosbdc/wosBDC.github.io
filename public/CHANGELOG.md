# CHANGELOG

## [3.5.1] - 2026-12-31
- Backfilled 12/7-12/13 Showdown attendance for active chiefs.
- Skipped post-event recruits with joined date fairness guard.
- Added idempotent delta sync ledger preventing double-counting.
- Added Sync Attendance button and badge in Showdown Admin.

## [3.5.0] - 2026-12-30
- Added Done/Total ratios and percentages to Lifetime Attendance.
- Replaced false green zeros with muted Not tracked labels.
- Added compact attendance percentage pills on Alliance Members.
- Updated all event resets to track done counts.

## [3.4.99] - 2026-12-30
- Fixed Schedule showing January events as live early.
- Preferred full ISO dates with year when parsing events.
- Added nearest-year rollover handling for month-day dates.

## [3.4.98] - 2026-12-30
- Renamed Mercenary Admin Unstarted label to Not Started.

## [3.4.97] - 2026-12-29
- Locked 1st-of-Day award to GateKeeper and R5 only.
- Blocked R4 checkbox toggles from stealing 1st place.
- Fixed Polar Terror undo wiping player streak dates.
- Added 1st-of-Day lock bar and R5 override modal.

## [3.4.96] - 2026-12-28
- Split Missing chip into Unstarted and Needs Push filters.
- Matched chief card borders and pills to each state.
- Added amber warning theme styles for dark and light.
- Tightened mobile chip padding for clean single-row layout.
- Updated Unstarted and Needs Push counts during live edits.

## [3.4.95] - 2026-12-28
- Forced stale tabs onto fixed Mercenary boss counter.

## [3.4.94] - 2026-12-28
- Fixed Mercenary boss counter for higher event phases.
- Synced Boss Push targets with phase difficulty tiers.

## [3.4.93] - 2026-12-27
- Added Reg. Mail Scan timer to Championship post schedule.
- Shows live scanned signup count badge from Firebase.
- Added responsive 2-column mobile and 3-column desktop grid.
- Noted Round 1 automatic missed attendance tally on hover.

## [3.4.92] - 2026-12-27
- Fixed Lv.1 and Lv.2 boss unlock targets to 10.
- Unified all five boss definitions in one shared source.
- Added live boss count recalculation on Mercenary page loads.
- Updated boss unlocked badges live during milestone edits.
- Filtered banned, left, and sleeping members from all events.
- Hardened active member lookup by game ID and name.

## [3.4.91] - 2026-12-26
- Added live GateKeeper auto-post status cards to Mercenary admin.
- Added live Pre-BT rules countdown card to Bear Trap.
- Added officer Pause, Resume, and Post Now remote controls.
- Added editable timer and custom message settings modal.
- Locked GateKeeper status and command database nodes to admins.
- Matched Polar Terror styling across dark and light themes.

## [3.4.90] - 2026-12-26
- Removed all legacy database secrets from client code.
- Locked Discord alerts and user records to verified admins.
- Anchored root admin rules to verified email claims.
- Fixed support ticket XSS using delegated click handlers.
- Escaped error messages and blocked protocol-relative URLs.
- Hardened backend Apps Script with strict token checks.
- Locked proxy CORS origins and upgraded key randomness.

## [3.4.89] - 2026-12-26
- Unified all five Event Admins onto compact Polar-style cards.
- Fixed Bear Trap switcher link and added missing bar.
- Replaced clipped Mercenary table with tap-to-expand milestone cards.
- Slimmed Bear Trap and Championship headers for instant scrolling.
- Moved Furnace badge inline on Alliance Members cards.
- Added full Midnight, Light, and Ombre theme surface support.

## [3.4.88] - 2026-12-26
- Remodeled Admin Hub buttons into Cyber-Frosted Minimalist Tiles.
- Added subtle glowing top accents matching dark theme.
- Added crisp light-mode overrides for all admin tiles.
- Preserved responsive 3-column desktop and 2-column mobile grid.

## [3.4.87] - 2026-12-25
- Streamlined Admin Menu from eight tabs to five hubs.
- Merged Settings directly into the responsive System tab.
- Added two-tab Settings drawer for App and Clocks.
- Added sticky five-event switcher bar across Event Admin.
- Compacted daemon and sync panels into one-line rows.
- Unclipped mobile install banner above bottom navigation bar.
- Balanced Guest Hero Sign In and Create buttons.
- Removed Frost tab from Account Hub navigation bar.
- Compressed app icons by ninety-three percent for faster loads.
- Hardened URL escaping and split Vite vendor bundles.

## [3.4.86] - 2026-12-24
- Consolidated Event Scheduler into two clean tabs.
- Added Bulk Add Holidays modal with custom date lines.
- Added Clean Outdated confirmation checklist for stale events.
- Changed Sign-Ups to purple to eliminate calendar green clash.
- Showed all five calendar dots and holiday end badges.

## [3.4.85] - 2026-12-23
- ⏰ Added Alliance Championship schedule timer in Admin
- 📋 Tracks Monday-Tuesday signup kickoff and last-call posts
- ⚔️ Tracks Wednesday-Friday battle reports with live opponents

## [3.4.84] - 2026-12-23
- 🎂 Added optional Birthday field to Account Hub Profile
- 🛡️ Added Birthday editor to R4/R5 Edit Player drawer
- 🎉 Connected member birthdays to alliance birthday celebrations

## [3.4.83] - 2026-12-23
- 🌿 Indented expanded alt cards with purple tree rail
- 🔢 Fixed alt count badge to exclude banned alts
- 🛡️ Displayed R4 badge on officer alt rows
- 🚫 Collapsed banned alts inside Edit Player drawer

## [3.4.82] - 2026-12-23
- 🚫 Hid 14 banned alts and cleaned gift code bot
- 👑 Made Leadership page auto-driven by live admins
- 🔗 Linked Leadership cards and Chief Profiles both ways
- 🛡️ Fixed custom role saves, added Canyon and Foundry

## [3.4.81] - 2026-12-21
- ⏰ Added compact PT post schedule countdown bar

## [3.4.80] - 2026-12-21
- 🐻 Added pill switcher for Bear Trap and Spear boards

## [3.4.79] - 2026-12-21
- 🐻 Fixed smashed Bear Trap leaderboard cards on phones

## [3.4.78] - 2026-12-21
- 📅 Changed active tenure pill from 10m to 10mo

## [3.4.77] - 2026-12-21
- ✨ Upgraded bottom nav to floating glowing pill dock

## [3.4.76] - 2026-12-21
- 🔒 Locked Frost Clan Command Center to owner only

## [3.4.75] - 2026-12-20
- 💎 Moved FC badge onto its own row

## [3.4.74] - 2026-12-20
- 🛡️ Saving schedule events keeps server updates safe
- 📋 Sign-ups and holidays show across all 8 days

## [3.4.73] - 2026-12-20
- 🎨 Unified card and button colors across all Schedule views
- 🎁 Matched green Rewards pills across Today, Strip, and Timeline

## [3.4.72] - 2026-12-20
- 📆 Added Day Strip calendar view for phones and tablets
- 📋 Added compact Timeline calendar view switcher
- 🛠️ Server updates now appear directly on calendar days
- 🧹 Cleaned Schedule header buttons into Reminders, Edit, and menu

## [3.4.71] - 2026-12-20
- 🔔 Server updates now show directly in Bell Alerts
- ✕ Added individual dismiss buttons and live badge counts

## [3.4.70] - 2026-12-20
- ⚡ Slashed Firebase bandwidth by caching avatars and roster
- 🛡️ Restricted live bot and activity streams to staff

## [3.4.69] - 2026-12-19
- 🛠️ Added timed Server Updates category to Schedule & Editor
- 🔔 Wired Server Updates to Bell Alerts and Home warnings

## [3.4.68] - 2026-12-19
- 🏆 Redesigned Polar Terror Leaderboard into compact Option A cards
- ❌ Added live Missed Days pills to Polar Terror Leaderboard

## [3.4.67] - 2026-12-19
- 💎 Fixed Fire Crystal icons not showing until clicked

## [3.4.66] - 2026-12-19
- 🛡️ Edit staff Managed Events & Roles in Edit drawer
- ⚡ Syncs officer role badges straight to Staff page

## [3.4.65] - 2026-12-19
- 🎯 Turned Polar Terrors stat pills into 1-tap filter buttons
- 🧹 Removed Filter box and moved Alts/Bots into menu

## [3.4.64] - 2026-12-19
- 🧹 Trimmed row menu to View Profile and Copy Link
- 🛠️ Moved ID Wizard and avatar tools into Edit drawer

## [3.4.63] - 2026-12-19
- 🐻 Used Chief Name first for Bear Trap checklist spears

## [3.4.62] - 2026-12-19
- 🐻 Fixed Bear Trap Donations checklist matching live spears

## [3.4.61] - 2026-12-19
- ✏️ Fixed Edit button inside the floating selection bar
- 🎨 Matched filter tabs and popover to dark purple theme

## [3.4.60] - 2026-12-19
- 📱 Made Alliance Members a full-screen page with Back arrow
- 👆 Tap any member card to edit without row clutter
- 🔥 Fixed duplicate furnace level labels on non-FC players

## [3.4.59] - 2026-12-19
- 🏷️ Synced header version label automatically with live builds
- 🔧 Fixed automated deployment test for Active members tab

## [3.4.58] - 2026-12-19
- 🧹 Replaced 10 member pills with Active, Inactive, All tabs
- 🎛️ Moved secondary filters and Sleep action into menus
- 📱 Redesigned rows and bulk bar for zero-scroll mobile

## [3.4.57] - 2026-12-18
- 🐻 Added live Bear Hunt fight attendance and damage card
- 🏆 Displayed Trap 1 and Trap 2 battle summaries

## [3.4.56] - 2026-12-18
- 🐻 Renamed Bear Trap checklist item to Bear Trap Donations

## [3.4.55] - 2026-12-18
- ⏳ Fixed Showdown checklist showing waiting when inactive
- 🔍 Checked live Showdown scores instead of stale flags
- 🐻 Tracked Bear Trap spear donations continuously between resets

## [3.4.54] - 2026-12-18
- 🎨 Unified Phone, Tablet, and Desktop into App-Shell
- 🧭 Added floating glass bottom dock on desktop screens
- 📱 Replaced legacy desktop tables with unified modern cards

## [3.4.53] - 2026-12-18
- 📱 Fixed missing tablet navigation up to 1024px screens
- 🔥 Logged Showdown missed days on Reset Event
- 🏷️ Renamed attendance label to Showdown Days Missed
- 🧹 Reset all lifetime attendance records to zero

## [3.4.52] - 2026-12-18
- 🏆 Auto-synced Polar Terrors completions to live leaderboard
- 🥇 Tracked daily First-of-the-Day winner, streaks, and totals
- ⚡ Added one-tap Sync Today to Leaderboard button

## [3.4.51] - 2026-12-18
- 🏆 Added live Polar Terror Leaderboard card and view
- 🥇 Highlighted top medals, streaks, and First-of-the-Day badge
- 🐻‍❄️ Added Polar Terrors empty state and responsive cards
- 📱 Remodeled Polar Terrors Tracker for ultra-compact mobile layout
- 🎛️ Added compact filter popover, tools menu, and chips
- 📋 Showed lifetime Polar Terrors misses from attendance records

## [3.4.50] - 2026-12-18
- ✅ Synced Home Event Checklist statuses with Account Hub

## [3.4.49] - 2026-12-18
- ⚔️ Added Alliance Championship VS card to Live Showdown
- 🎨 Fixed win/loss green and red score colors everywhere

## [3.4.48] - 2026-12-18
- 📱 Redesigned Enemy Alliance Settings into 2x3 mobile Day boxes

## [3.4.47] - 2026-12-18
- 🧹 Removed obsolete Restore All 5 Cycles button from Vault

## [3.4.46] - 2026-12-18
- 💾 Centered Showdown SAVE buttons and removed extra sync text
- ⚔️ Updated Showdown Vault header to Alliance Championship VS layout

## [3.4.45] - 2026-12-18
- ⚡ Sped up Showdown BotHub auto-sync to 5 seconds
- 💾 Green Save buttons and tab close now auto-sync BotHub
- 🧹 Simplified Showdown Admin toolbar to 3 clean buttons

## [3.4.44] - 2026-12-18
- 🧹 Cleaned Showdown Admin toolbar into 3 buttons plus Tools
- 🤖 Added 30-second smart auto-sync to WOS Bot Hub
- ✅ Added live BotHub sync status indicator in Showdown

## [3.4.43] - 2026-12-18
- 📱 Redesigned Showdown Vault picker with mobile Bottom Sheet
- ⚔️ Added All-Time and By Event quick toggle bar
- ✨ Cleaned archive labels with Victory and Defeat badges

## [3.4.42] - 2026-12-18
- 📜 Sorted Showdown Vault archives newest to oldest by date
- 🧹 Removed calendar emoji from Showdown Vault dropdown
- ↩️ Fixed Restore to Live closing the Vault modal

## [3.4.41] - 2026-12-18
- 📱 Fixed squished player cards in Showdown Archive Vault
- 💾 Showdown archiving now saves Enemy Day 1–6 scores
- 🏆 Auto-display Daily Winners and edit Enemy scores in Vault

## [3.4.40] - 2026-12-18
- ⚔️ **Showdown**: Added mobile boxed Alliance Progress cards.
- 🏆 **Showdown Vault**: Added mobile boxed score cards.
- ✅ **Checklist**: Hides waiting events, shows only active.

## [3.4.39] - 2026-12-18
- ⚡ **Live Pulse**: Hides waiting events, shows only active.

## [3.4.38] - 2026-12-18
- 🏠 **Home Page**: Added Checklist and 4-Event Live Pulse.
- ❄️ **Guest Header**: Simplified title to WOS.

## [3.4.37] - 2026-12-18
- ✨ **Settings**: Added clean space above Online/Views line.

## [3.4.36] - 2026-12-18
- 👁️ **Settings**: Moved Online/Views text right under heading.

## [3.4.35] - 2026-12-18
- 🔐 **Sign Out**: Fixed header staying signed in.
- 👁️ **Settings**: Added live Online and Views pills.

## [3.4.34] - 2026-12-18
- 📱 **Mobile Header**: Added avatar-first single-row app bar.
- 🔑 **Guest View**: Shows WOS BDC and Sign In button.

## [3.4.33] - 2026-12-18
- 🔥 **Showdown Mobile**: Added expandable Day 1-6 score boxes.
- 🛡️ **Account Hub**: Removed Primary card and Make Primary.

## [3.4.32] - 2026-12-18
- 🏆 **Unified Events**: Merged leaderboards into event pages.
- 📱 **Mobile Ranks**: Added boxed cards without sideways scroll.
- 🔱 **Bear Trap**: Split Spear Donations and Traps tabs.

## [3.4.31] - 2026-12-18
- 🏆 **Leaderboards**: Added event dropdown and instant sub-pills.
- 📱 **Mobile**: Displays one event leaderboard at once.

## [3.4.30] - 2026-12-18
- ⚙️ **Mobile Header**: Replaced hamburger with Settings gear icon.

## [3.4.29] - 2026-12-18
- 📱 **Mobile Navbar**: Added fixed bottom app tab bar.
- 🏆 **Quick Events**: Added 1-tap Events & Ranks mobile sheet.

## [3.4.28] - 2026-12-18
- 🛡️ **Navbar Admin**: Moved Admin Menu to top navbar.
- 📱 **Account Hub**: Compact mobile tabs, removed duplicate banner.

## [3.4.27] - 2026-12-18
- ⏳ **Events Checklist**: Inactive events show Waiting status.
- 🔄 **Attendance Reset**: Added 1-click Lifetime Attendance reset button.

## [3.4.26] - 2026-12-18
- 📊 **Account Hub**: Added expandable Checklist & Lifetime Attendance.
- 🛡️ **Staff Drawer**: Added attendance bars in Edit Player.

## [3.4.25] - 2026-12-17
- 🐻‍❄️ **Polar Terrors**: Added 2-step GateKeeper Post Pipeline.
- 📢 **Audience Toggles**: Auto-pull Missing Mains, Alts, Bots.

## [3.4.24] - 2026-12-17
- 💤 **Paused Banner**: Simplified live feed paused message.

## [3.4.23] - 2026-12-17
- 💤 **Auto-Sleep**: Disabled mousemove wake against mouse jigglers.
- 🖱️ **Paused Banner**: Updated resume prompt to tap/click.

## [3.4.22] - 2026-12-16
- 🎭 **Show Alts / Bots**: Split Polar Terrors toggles.
- 🤖 **Labels**: Sugardaddy tagged bot, Dwarf 2 alt.

## [3.4.21] - 2026-12-16
- 👥 **Polar Terrors**: Strict Mains-only view when OFF.

## [3.4.20] - 2026-12-16
- 🎭 **Polar Terrors**: Added Show Alts roster toggle.

## [3.4.19] - 2026-12-13
- 🤖 **Farm Bots**: Excluded BDC bots by default.

## [3.4.18] - 2026-12-13
- 🐛 **Save Fix**: Fixed Game ID save crash.

## [3.4.17] - 2026-12-13
- 🤖 **Bots Toggle**: Toggle bots in Showdown Missed Days.
- 🔄 **Summary Sync**: Sync missed days to Member Summary.

## [3.4.16] - 2026-12-10
- 🔢 **Enemy Score Commas**: Added comma formatting to enemy scores.

## [3.4.15] - 2026-12-09
- 🟢 **Active Priority**: Running bots prevent false server cooldowns.
- ⏳ **Bot Holds**: Held bots show on fleet cards only.

## [3.4.14] - 2026-12-08
- 🧹 **Alt Dedupe**: Fixed Assign Alt removing duplicate alt owners.
- ⚠️ **Duplicate Badges**: Flagged cross-account duplicate alts with 1-click fix.
- 🔓 **1-Click Unlink**: Added quick alt unlink to row menu.

## [3.4.13] - 2026-12-08
- 👥 **Unified Directory**: Merged members and staff cleanly.
- ✏️ **Player Drawer**: Edit stats, status, roles, and alts.
- ⚡ **Bulk Bar**: Batch update status, alts, reminders, deletes.
- ⚙️ **Header Menus**: Grouped global filter and utilities cleanly.

## [3.4.12] - 2026-12-08
- ⚔️ **Clean Showdown**: Removed alt owner labels from Showdown.

## [3.4.11] - 2026-12-08
- 🔄 **MP Reset Fix**: Fixed Reset button click inside Tools menu.

## [3.4.10] - 2026-12-07
- ⏱️ **10s Chat Delay**: Increased staggered multi-post delay to 10 seconds.

## [3.4.9] - 2026-12-07
- 📢 **Full Chief Callout**: Lists every chief across staggered chat bubbles.

## [3.4.8] - 2026-12-07
- 📢 **Compact Callout**: Fits full MP chief callout in one bubble.
- 🎯 **Closest First**: Removed @ signs and prioritized closest chiefs.

## [3.4.7] - 2026-12-06
- ⚡ **Quick-Enable Alts**: Enable hidden alts right from event search.
- 🔄 **Auto-Enable**: Entering alt event data enables them automatically.

## [3.4.6] - 2026-12-06
- 🎖️ **2-Tab Tracker**: Split Boss Command Deck and Chief Roster.
- ⚙️ **Compact Strip**: Inline stats and unified Tools menu.

## [3.4.5] - 2026-12-06
- 🟢 **Sleep Wake Fix**: Active chiefs stay visible in events.

## [3.4.4] - 2026-12-06
- 🎯 **Boss Push Targets**: Click boss cards for closest accounts.
- 📢 **1-Click Callout**: Push scout levels or send to chat.

## [3.4.3] - 2026-12-06
- 🎖️ **Emoji Bosses**: Added emojis to compact Phaethon Bosses report.

## [3.4.2] - 2026-12-06
- 🎖️ **Compact Boss Report**: Fitted Phaethon Unlocks into one chat bubble.

## [3.4.1] - 2026-12-06
- 🎖️ **Boss Unlocks**: Added 5-boss summary to Rally Report.
- 📢 **Report Toggle**: Added Boss Unlocks and Chief Callout switch.

## [3.4.0] - 2026-12-05
- 💤 **Auto-Sleep**: Pauses Firebase and polls on idle tabs.
- ⚡ **Instant Wake**: Tap or move mouse to resume.
- 🖥️ **Kiosk Exempt**: Keep `?kiosk=1` and `?keepalive=1` tabs always live.

## [3.3.187] - 2026-12-05
- 📢 **Mercenary Chat**: Added Send to Chat in Live Rally Report.

## [3.3.186] - 2026-12-03
- 📅 **Bulk Calendar Sync**: Added 1-click full-database Google Calendar sync button.
- 🛡️ **Shields Up Match**: Included before-castle Shields Up in calendar allowlist.

## [3.3.185] - 2026-12-03
- 📅 **Google Calendar Allowlist**: Added 16-event sync allowlist with toggle.
- 🐻 **Bear Trap Fix**: Eliminated duplicate recurring Google Calendar series.

## [3.3.184] - 2026-12-03
- 📅 **Smart Calendar**: Expired events auto-open calendar on current month.

## [3.3.183] - 2026-12-02
- 🏰 **Auto Shield Dates**: Castle Battle auto-syncs both Shields Up dates.

## [3.3.182] - 2026-12-02
- ⏱️ **Broadcast Delay**: Staggered multi-post WOS chat queue by 5 seconds.

## [3.3.181] - 2026-12-02
- 📝 **Showdown Posts**: Split into three compact WOS-safe posts.

## [3.3.180] - 2026-12-02
- 🛡️ **Admin Check Fix**: Fixed officer guard blocking Showdown sync.
- 🏆 **Compact Showdown**: Shortened DAY WINS column headers to WINS.

## [3.3.179] - 2026-12-02
- 🤖 **BotHub Sync**: Trigger remote Showdown sync in Admin.
- 📢 **Showdown Chat**: Send Daily Update and Top 4 to chat.

## [3.3.178] - 2026-12-02
- 🎺 **Compact Showdown**: Shortened Total Horns labels to Horns.

## [3.3.177] - 2026-12-02
- ⏸️ **Hidden-Tab Guard**: Pauses Firebase connections after 30s in background.
- 🧹 **Listener Cleanup**: Removed duplicate avatar and leaked trap listeners.

## [3.3.176] - 2026-12-02
- ⚡ **Bandwidth Fix**: Cached alert reads and stopped heartbeat badge re-fetches.

## [3.3.175] - 2026-12-01
- 📢 **Matchups Chat**: Queue round or full reports to chat.
- 🛡️ **Manager Controls**: Gate public chat dispatch to R4/R5 admins.

## [3.3.174] - 2026-12-01
- 🔗 **Apps Script Sync**: Pointed web API endpoint to live deployment.

## [3.3.173] - 2026-12-01
- 📢 **Send to Chat**: Post summaries straight to Alliance Chat.
- 📅 **Calendar Sync**: Fixed UTC drift and recurring events.

## [3.3.172] - 2026-11-27
- ✏️ **Vault Round Editor**: Edit Rounds 1–5 inside Championship Archive Vault.
- 🏆 **Vault Record Fix**: Calculate flag-only win/loss totals accurately.

## [3.3.171] - 2026-11-20
- 🚀 **Loop Fix**: Stopped presence listener from endlessly deleting expired entries.
- 🔄 **Auto-Reload**: Added automatic reload for stale background tabs.

## [3.3.170] - 2026-11-17
- 🟢 **Live Visitor Counter**: Pruned stale ghost entries from online count.

## [3.3.169] - 2026-11-17
- 🚀 **Bandwidth Fix**: Removed eager global Firebase listeners draining database quota.
- 🟢 **Live Visitor Counter**: Pruned stale ghost entries from online count.

## [3.3.168] - 2026-11-17
- ⏳ **Cooldown Timer**: Restored countdown clock alongside active bots.
- 🗓️ **All-Day Labels**: Replaced 00:00 ranges with All Day.

## [3.3.167] - 2026-11-16
- 🛡️ **Exact Bot Matching**: Stopped ShrimpLeprechaun and Shrimpdwarf from sharing active status.

## [3.3.166] - 2026-11-16
- 🤖 **Live Fleet Sync**: Bot Radar shows only active BotHub accounts.
- 🟢 **Idle Accuracy**: Fixed false active warnings during idle standby.

## [3.3.165] - 2026-11-16
- ⚔️ **Exact Scout Level**: Enter any 0–25 level directly in Mercenary Tracker.

## [3.3.164] - 2026-11-13
- 🤖 **Auto-Expanding Bot Radar**: Automatically displays new bot accounts added in BotHub.

## [3.3.163] - 2026-11-12
- 🧹 **Zero Card Clutter**: Removed inline times from Calendar View cards.
- 🔍 **Event Details Popup**: Click any calendar event for times and reminders.

## [3.3.162] - 2026-11-12
- ✨ **Clean Calendar Cards**: Formatted Calendar View events into crisp 2-line rows.

## [3.3.161] - 2026-11-12
- ⚔️ **Showdown Themes**: Schedule and Home automatically show Day 1–6 themes.

## [3.3.160] - 2026-11-12
- 📅 **Calendar Sync**: Calendar View now reads website schedule database first.
- 🕒 **Timezone Fix**: Fixed 1-day UTC date shift on Calendar View events.

## [3.3.159] - 2026-11-12
- 🔁 **Recurring Events**: Added 2d, 7d, 14d, 28d, and custom repeat.
- 🐻 **Bear Trap Cycle**: Set once to auto-reschedule every 48 hours.
- 📅 **8-Day Expansion**: Recurring events automatically populate upcoming schedule days.

## [3.3.158] - 2026-11-10
- 🧹 **Clean Signups**: Removed duplicate Step 2 Schedule button from Signups.

## [3.3.157] - 2026-11-10
- 📅 **Schedule Sync**: Auto-Fill now pulls dates from website schedule database.
- 🎯 **Active Window**: Automatically selects active season dates over expired entries.

## [3.3.156] - 2026-11-10
- 🏆 **3-Step Setup**: Flows cleanly from Signups to Schedule to Matchups.
- 🔓 **Schedule Open**: Removed broken cooldown lockout from Step 2 Schedule.
- ✅ **Preserved Signups**: Saving Step 2 Schedule keeps Step 1 signups intact.

## [3.3.155] - 2026-11-10
- ⚙️ **Gear Menu**: Moved Sync, Primary, Edit, Unlink into top-right menu.
- 📐 **Slimmer Cards**: Removed bottom button row for cleaner 2-row cards.

## [3.3.154] - 2026-11-10
- ✨ **Blended Pill**: Moved alt events toggle under Auto Redeem pill.
- 📐 **Compact Cards**: Removed extra toggle row for zero height bloat.

## [3.3.153] - 2026-11-10
- 📅 **Alt Toggle**: Added switch to include alts across events.
- 👥 **Admin Control**: One-click alt event toggle inside Admin Users.
- 🙈 **Clean Default**: Inactive alts stay hidden until toggled ON.
- 🔄 **All Events**: Synced Showdown, Championship, Mercenary, Polar, and Bear Trap.

## [3.3.152] - 2026-11-10
- 🟢 **Green Safe Cards**: Bot fleet boxes remain green Safe to Login during cooldown.
- ✅ **Clear Summary**: Fleet summary cleanly displays 0 Occupied and All Safe.

## [3.3.151] - 2026-11-09
- ⏳ **Live Cooldown Radar**: Restored live Bot Radar cooldown display when GnBots rests.
- ⏸️ **Parked Rest Status**: Shows amber Parked status instead of false offline alerts.
- 🧹 **Clean Header**: Removed redundant extra offline banner below Bot Radar header.
- ✅ **Fleet Safety Sync**: Preserves safe-to-login fleet indicators throughout managed cooldown timers.

## [3.3.150] - 2026-11-04
- 🔒 **Admin Only Hub**: Restricted Showdown Discord Post Hub strictly to Admin Menu.
- 🚫 **Public View Cleaned**: Removed Discord post buttons from public member showdown view.
- 🛡️ **Access Guard**: Added admin authentication gate to Discord Post Hub launcher.

## [3.3.149] - 2026-11-04
- ⚔️ **Enemy Alliance Line**: Separated enemy alliance onto its own line in post.
- 📋 **Cleaner Discord Layout**: Cleaner daily battle summary layout for Discord sharing.

## [3.3.148] - 2026-11-04
- 💬 **Discord Post Hub**: Added Showdown Daily Discord Post Hub with 1-click copying.
- 🎯 **Daily Battle Titles**: Supports official battle titles and dynamic enemy alliance.
- ☑️ **Post Tracking**: Integrated persistent checkbox tracking for posted daily announcements.
- 🔄 **Reset Bug Fixed**: Fixed Showdown reset bug to prevent false missed reports.

## [3.3.147] - 2026-10-31
- 💬 **Reply Button**: Replaced bulky table reply text with 1-click button.
- 📱 **Mobile Modal**: Added mobile-friendly popup for viewing leadership ticket responses.
- 📏 **Compact Rows**: Table rows stay ultra-slim across smartphone and desktop.
- ✏️ **Fast Editing**: Edit reply note directly from resolution modal popup.

## [3.3.146] - 2026-10-31
- 🎫 **Table Layout Fixed**: Fixed Admin Tickets table column width and layout.
- 📐 **Column Guard**: Protected Title & Details column from narrow tube collapse.
- 💬 **Clean Reply Card**: Leadership reply notes now render in wide legible cards.
- 🔝 **Top Alignment**: Aligned all row controls and dropdowns to the top.

## [3.3.145] - 2026-10-30
- 🔒 **Private Tickets**: Members only see their own submitted support tickets.
- 👑 **Admin Ticket Desk**: Master ticket directory restricted behind Admin Menu.
- ✍️ **Hardcoded Replies**: Leadership replies permanently stamp staff name and rank.
- ➕ **Direct Submission**: Fast ticket launcher added directly to sidebar settings.
- 🔔 **Alert Privacy**: Notification bell only alerts members on own tickets.

## [3.3.144] - 2026-10-30
- 🔄 **Signups Reset**: Full and Signups reset wipes all members to NO.
- 🧹 **Dual-Key Sweep**: Cleared both numeric ID and chief name keys.
- ☁️ **Ghost Purge**: Automatic Firebase sweep eliminates all lingering signup flags.
- 📊 **Sheets Sync**: Fixed tab name check and added sync triggers.

## [3.3.143] - 2026-10-28
- 📋 **Signups Tab 1**: Reordered Signups to Tab 1 for immediate check-in.
- 📅 **Schedule Tab 2**: Reordered Season Schedule and Cooldown countdown to Tab 2.
- ⚔️ **Matchups Tab 3**: Reordered tournament Matchups editor to Step 3.
- 🚀 **Streamlined Flow**: Natural tournament lifecycle progression from signups to scoring.

## [3.3.142] - 2026-10-27
- 🛡️ **Cooldown Fixed**: Eliminated false mid-week cooldown during active tournament.
- 🛠️ **Setup Kept Open**: Step 1 Setup remains accessible throughout tournament week.
- ⚔️ **Matchup Entry**: Leadership can configure tournament opponents at any time.

## [3.3.141] - 2026-10-27
- 📋 **Signups Unlocked**: Unlocked Championship Signups tab for immediate member check-in.
- 🔒 **Matchups Gated**: Gated Matchups tab until 5-round schedule is saved.
- 💾 **Setup Action**: Updated setup button to unlock Matchups upon saving.
- ⚠️ **Guide Alert**: Added alert popup guiding admins to complete schedule.

## [3.3.140] - 2026-10-24
- 🛡️ **Chief Protection**: Protected primary chiefs from receiving false ALT badges.
- 😴 **Bulk Toolbar**: Added Set Sleeping button to floating bulk toolbar.
- 📝 **Bulk Reason**: Added Sleeping option to Bulk Status Reason modal.
- 📋 **Preset Filter**: Added All Sleeping filter preset to Member Manager.
- ⚡ **Target Status**: Added Sleeping target radio choice to Member Manager.

## [3.3.139] - 2026-10-24
- 😴 **Sleeping Status**: Added hiatus status for temporarily inactive players.
- 📊 **Event Exclusion**: Sleeping members excluded from active event rosters.
- 🛡️ **Status Modal**: Choose Sleeping / On Break with custom reasons.
- ⏰ **Quick Wake Up**: 1-tap button to instantly reactivate returning players.
- 👥 **Member Directory**: Added Sleeping tab filter and lavender badges.

## [3.3.138] - 2026-10-24
- 🎖️ **Boss Artwork**: Integrated official boss images into elevated Command Deck.
- ⚡ **Single Source**: Consolidated Phaethon Boss deck to the top.
- 📋 **Fast Copy**: Added 1-tap Copy Boss Status to header.
- 📱 **Clean Layout**: Removed duplicate bottom captain section from views.

## [3.3.137] - 2026-10-24
- 📱 **Mercenary Pagination**: Added smartphone pagination to Mercenary Prestige Tracker.
- 🚀 **CI Deployment Fix**: Resolved GitHub Actions headless test runner issue.
- ⚔️ **Showdown Alignment**: Excluded secondary alts from required roster.
- ⭐ **Mains Only Filter**: Added 1-tap switcher for mains versus active alts.
- ✕ **Search Clear**: Added instant 1-tap clear button to player search.
- 📱 **Admin Pagination**: Added smartphone pagination to eliminate long directory scrolling.

## [3.3.136] - 2026-10-24
- ⚔️ **Showdown Alignment**: Excluded secondary alts from required roster.
- ⭐ **Mains Only Filter**: Added 1-tap switcher for mains versus active alts.
- 🤖 **Bot Exclusion**: Filtered out automated utility bots from mercenary events.
- ✕ **Search Clear**: Added instant 1-tap clear button to player search.
- 📱 **Admin Pagination**: Added smartphone pagination to eliminate long directory scrolling.
- ⭐ **Default View**: Admin directory defaults to Mains for clean browsing.

## [3.3.135] - 2026-10-24
- 🛡️ **Admin Users**: Restored real Chief names across member directory.
- 👥 **Unclaimed Roster**: Resolved in-game names for all roster members.
- 👑 **Staff Roles**: Fixed Chief name resolution for alliance staff.
- 🔗 **Alt Accounts**: Real Chief names now display for alts.
- 🔄 **Smart Refresh**: Live database refresh synchronizes all member identities.

## [3.3.134] - 2026-10-24
- 🛡️ **Name Resolver**: Enforced bulletproof Chief Name resolution across roster.
- 🚫 **Zero Gamer IDs**: Numeric IDs never masquerade as Chief Names.
- ⚔️ **Mercenary Tracker**: Restored real Chief in-game names in tracker.
- 📢 **Rally Report**: Real Chief names populate in-game chat broadcasts.
- 🧹 **Database Healing**: Repaired corrupted numeric names in Firebase roster.

## [3.3.133] - 2026-10-24
- ⚔️ **Command Deck**: Elevated 5 Phaethon Boss meters to the top.
- 🎯 **Milestone Pills**: Added 1-tap scout level pills for members.
- ⚡ **Auto Calculation**: Boss unlock meters calculate automatically from roster.
- 📢 **Live Rally Report**: Added real-time boss gaps and member callouts.
- 📋 **Chat Broadcast**: 1-click formatted Alliance Chat rally broadcast generator.
- 🔍 **Quick Filters**: Filter roster by All, Needs Push, or Completed.
- ⚙️ **Manual Override**: Preserved collapsible leadership manual +/- boss override.

## [3.3.132] - 2026-10-24
- 🔒 **Override Button Removed**: Removed early override button from cooldown card.
- ⏳ **Strict Event Gating**: Season Setup remains locked until tournament begins.
- 🚫 **Bypass Prevention**: Blocked unauthorized early setup navigation during cooldown.
- 🎯 **Automatic Unlock**: Step 1 unlocks automatically when event officially opens.

## [3.3.131] - 2026-10-24
- 🎮 **In-Game Timer Format**: Added exact cumulative hours countdown matching game client.
- ⏱️ **Total Hours Display**: Displays combined hours alongside 4-box day counter.
- 🗓️ **Tournament Dates**: Aligned championship duration to 6-day cycle (Oct 26-31).
- ⚡ **Live Ticker**: Real-time ticker dynamically updates in-game hours every second.

## [3.3.130] - 2026-10-23
- 🎫 **Support Ticket Desk**: Replaced bug tracker with alliance support desk.
- 🆘 **Account Help**: Added character verification and account assistance tickets.
- 🚨 **Urgency Priority**: Set urgent, high, or normal ticket priorities.
- 🐞 **Bug Reports**: Report website or gameplay glitches with ease.
- 💡 **Feature Suggestions**: Submit and upvote community ideas for developers.
- ❓ **General Questions**: Ask questions directly to alliance leadership.
- ✨ **Resolution Workflow**: Leadership status pipeline with custom reply notes.

## [3.3.129] - 2026-10-23
- ⚔️ **Multi-Day Events**: Fixed multi-day event end-times and active status.
- 🔥 **Live Event Restoration**: Restored Brothers in Arms into active Hero Spotlight.
- 🕒 **Accurate Countdown**: Time remaining accurately counts down across multi-day spans.
- 📅 **Detailed End Timestamps**: Shows clear day and local time event ends.

## [3.3.128] - 2026-10-23
- 🔒 **Locked Daily Rewards**: Daily rewards locked to full day 00:00-24:00 UTC.
- ⏱️ **Locked Event Times**: Timed events lock to sheet times by default.
- 🔓 **Unlock Toggle**: Tap unlock to customize hours and lock back anytime.
- 💾 **Seamless Sync**: Date updates preserve locked times without manual entry.

## [3.3.127] - 2026-10-23
- 🕒 **24:00 UTC Support**: Allows scheduling 24:00 midnight end times in Scheduler.
- 🌐 **Game Time Clarity**: Added clear UTC reset guidance and local PDT previews.
- ⚔️ **24-Hour Durations**: Correctly computes full-day events from 00:00 to 24:00 UTC.

## [3.3.126] - 2026-10-23
- 🔥 **Hero Spotlight**: Current active events pop with glowing live hero banner.
- ⏰ **Clean Separation**: Upcoming events and completed events separated into distinct sections.
- ⏱️ **Live Ticking Timer**: Monospace digital countdown updates every second in real time.
- ✨ **High Contrast**: Elevated cards provide clear hierarchy across the entire schedule.

## [3.3.125] - 2026-10-23
- 💾 **Instant Scheduler Save**: Fixed saving and syncing button hang.
- 🛡️ **Safe Firebase Keys**: Sanitized daily reward keys for clean sync.
- ⚡ **Fast Sync Fallback**: Added timeout recovery and REST sync fallback.

## [3.3.124] - 2026-10-23
- 📅 **Popup Calendar**: Start and end dates open interactive calendars.
- 🕒 **24-Hour Times**: Full 24-hour UTC time input and picker.
- ⚡ **Quick Presets**: One-tap 24-hour UTC slots with PDT preview.

## [3.3.123] - 2026-10-23
- ⏳ **Cooldown Gate**: Hides Championship setup until scheduled event starts.
- 📅 **Schedule Sync**: Pulls next tournament start directly from Schedule.
- 🛠️ **Early Override**: Lets admins unlock Season Setup early anytime.

## [3.3.122] - 2026-10-22
- 📱 **Compact Mobile Boxes**: Smaller two-row bot cards fit smartphone screens without scrolling.
- ⚡ **Slim Server Bars**: Single-line Bot Hub and Server status pills on mobile.
- 🎯 **Tighter Radar Deck**: Reduced padding across active account and cooldown headers.

## [3.3.121] - 2026-10-22
- 🤖 **Modern Fleet Grid**: Sleek two-column bot cards with glowing status dots.
- 🔴 **Active Now Badge**: Red corner ribbon highlights active accounts right away.
- 🎯 **Unified Status Box**: Single top status box prevents duplicate cooldown banners.

## [3.3.120] - 2026-10-21
- 🗓️ **Rewards Editor**: Full event and reward scheduler synced with Sheets.
- 🔍 **Smart Filters**: Filter by category, status, or live search instantly.
- ➕ **Add & Delete**: Create new events or delete outdated rows easily.
- ⚡ **Quick Dates**: One-tap Today, +1d, +2d, and +6d date shortcuts.

## [3.3.119] - 2026-10-21
- 🛡️ **Data Sanitizer**: Filtered out raw spreadsheet numbers and personal calculations.
- 🎁 **Daily Rewards**: Displays only genuine daily reward events for today.
- 📅 **Upcoming Events**: Restored full list of upcoming weekly alliance events.
- 🔄 **Live Sync**: Synced clean schedule data directly to Firebase RTDB.

## [3.3.118] - 2026-10-21
- 📅 **Today View**: Restored live events, countdown badges, and daily rewards.
- 📊 **Date Parsing**: Seamlessly parses ISO timestamps from Google Sheets formulas.
- 🕒 **Timezone Fix**: Prevents date drift across all player timezones globally.
- 🎁 **Daily Rewards**: Added daily reward events section to today view.
- ⚡ **Direct Sync**: Force-refreshes weekly grid directly from Google Sheets tabs.

## [3.3.117] - 2026-10-21
- 🏷️ **Tag Box**: Removed redundant Tag box from Championship Setup.
- ⚔️ **Unified Opponents**: Combined Tag and Name into single input field.
- ⚡ **Zero Double Entry**: Seamless data flow between Setup and Matchups.
- 🤖 **Auto Tagging**: Auto-extracts bracketed tags when saving schedule.

## [3.3.116] - 2026-10-21
- 📱 **Mobile Header**: Compact header with balanced quick action buttons.
- 📑 **Segmented Tabs**: 3-column navigation designed for mobile phone screens.
- 📊 **Google Sheets**: Live date sync with exact tournament range.
- ⚔️ **Opponent Cards**: Streamlined 2-row layout optimized for mobile screens.
- 💾 **Primary Actions**: Full-width save button with balanced utilities below.

## [3.3.115] - 2026-10-21
- 📅 **Season Date**: Centralized tournament date on Season Date title.
- 🧹 **Round Dates**: Removed redundant date boxes from all round cards.
- 📦 **Tip Box**: Removed cluttered tip box for a cleaner layout.
- ⚡ **Unified Actions**: Placed auto-fill and calendar link beside date input.

## [3.3.114] - 2026-10-21
- 📊 **Sheet Dates**: Auto-fill tournament dates directly from Google Sheets.
- 📅 **Season Date**: Auto-populates formatted Season Date range with one click.
- ⚔️ **5-Day Rounds**: Auto-fills all five battle round dates automatically.
- ⚡ **Inline Button**: Added quick auto-fill button directly beside date input.
- ✨ **Visual Pulse**: Inputs glow green when dates are loaded successfully.

## [3.3.113] - 2026-10-21
- 📅 **Season Date**: Clear label and empty default date input.
- 🏷️ **Blank Opponents**: Cleared placeholder opponent alliance tags and names.
- 🔒 **Locked Rounds**: Fixed Round 1 through Round 5 badges.
- 🚫 **Tab Lockdown**: Hid Signups and Edit tabs until configured.
- ⚠️ **Setup Alert**: Added popup alert guiding managers to setup tab.

## [3.3.112] - 2026-10-21
- 🔒 **Setup Lock**: Gated signups until tournament is configured in Step 1.
- 🔍 **Search Desk**: Streamlined check-in desk with real-time chief lookup.
- 🧹 **Clean Layout**: Removed bulky 50-person tiles for faster mobile viewing.
- 📅 **Date Auto-Fill**: Added 1-click tournament date auto-fill from schedule.
- 🗓️ **Google Calendar**: Added direct link to the official alliance calendar.
- 👁️ **Roster Toggle**: Collapsible table view keeps check-in lean and tidy.

## [3.3.111] - 2026-10-21
- 🛠️ **Step Setup**: Added 5-day tournament opponent pre-setup wizard.
- 🔒 **Data Protection**: Automatically resets attendance to prevent checking stale records.
- 📱 **Mobile Check-In**: Instant 1-tap tile grid shrinks as members respond.
- 🔍 **Chief Typeahead**: Quick search bar finds members and checks in instantly.
- 🏆 **Round 5 Prompt**: Prompts to archive season when Round 5 finishes.
- 📋 **Event Summary**: One-click summary button copies attendance and missing chiefs.

## [3.3.110] - 2026-10-20
- 🔄 **Reset Pipeline**: Added multi-stage archival and reset pipeline modal.
- 🎯 **Scope Options**: Choose full reset, signups only, or matchups only.
- 🧪 **Safe Simulation**: Added simulation demo mode to preview without modifying data.
- 🔘 **Unified Buttons**: Standardized all Championship reset buttons across views.
- 🛡️ **Quota Guard**: Blocked raw video payloads to protect database bandwidth.

## [3.3.108] - 2026-10-16
- 📋 **Event Summary**: Renamed missed list copy button to Event Summary.
- ⚡ **Visual State**: Added instant confirmation feedback when copying event summary.

## [3.3.107] - 2026-10-16
- 📋 **Day Copy**: Added individual day copy buttons to missed report.
- ⚡ **Instant Feedback**: Shows quick confirmation when copying daily missed lists.
- 👥 **Team Alignment**: Makes holding chiefs accountable on specific days effortless.

## [3.3.106] - 2026-10-16
- 👑 **Lord Accounts**: Restored lord player accounts to active alliance roster.
- ⚔️ **Event Tracking**: Auto-enrolls participating alts across all alliance events.
- 🌾 **Parked Alts**: Exempts inactive farm alts from event missed penalties.
- 🤖 **Bot Filter**: Keeps only pure backend service bots cleanly isolated.

## [3.3.105] - 2026-10-15
- 🤖 **Bot Filter**: Excluded bots and automated service accounts from missed report.
- 👥 **Alt Filter**: Excluded secondary alts with zero showdown participation.
- ⚡ **Live Sync**: Added instant auto-save flush and real-time refresh button.
- ⚔️ **Dual Views**: Added toggle between active participants and all mains.

## [3.3.104] - 2026-10-14
- 🔧 **Build Fix**: Fixed automated build failure in test runner.
- 🔄 **Version Sync**: Synchronized dashboard versions across all project files.

## [3.3.103] - 2026-10-14
- ⚠️ **Update Alert**: Shows prominent Waiting on Update alert for active round.
- ⏩ **Alert Advance**: Entering flags automatically shifts the alert forward.
- 🛡️ **Scout Protection**: Pre-scouted opponents never falsely register as draw.
- ⏳ **Upcoming Label**: Unplayed rounds cleanly marked as upcoming matches.

## [3.3.102] - 2026-10-14
- 🔒 **Round Locking**: Protects entered Championship battle data from accidental edits.
- 🔓 **One-Click Unlock**: Easily unlock any round when changes are needed.
- 🧭 **Round Guide**: Added tournament progress stepper tracking all 5 rounds.
- ⚡ **Update Guidance**: Highlights next active round needing battle score updates.
- 🎯 **Focus Mode**: Jump directly or filter to the active round.

## [3.3.101] - 2026-10-14
- 🔗 **Shortcut URL**: Defaulted invite link to shortcut https://tiny.cc/wosBDC.
- 💾 **Link Persistence**: Automatically saves and remembers custom portal URLs.
- ↺ **Reset Button**: Added one-click reset to restore shortcut URL.

## [3.3.100] - 2026-10-14
- 📢 **Button Relocation**: Moved Share Member Invite next to Copy Unsynced.
- 👥 **Roster Controls**: Grouped all member outreach buttons in database toolbar.
- ✨ **Clean Toolbar**: Reserved top admin toolbar for core account tools.

## [3.3.99] - 2026-10-14
- 📢 **Invite Hub**: Added member invite tool to Admin Menu.
- 🎮 **Discord Format**: Pre-formatted announcement with key portal features.
- ✉️ **Game Mail**: Cleanly formatted template for in-game mail.
- 📌 **Chat Pin**: Short two-line reminder for pinned alliance chat.
- 🔗 **Dynamic Links**: Automatically updates portal link across all templates.
- 📋 **Instant Copy**: One-click clipboard copy with live status confirmation.

## [3.3.98] - 2026-10-14
- 🏆 **Championship Fix**: Resolved archival crash caused by missing Game IDs.
- 🛡️ **Key Sanitation**: Automatically strips empty and invalid database keys.
- 🐻 **Event Protection**: Safeguarded Bear Trap, Polar Terrors, and Mercenary archival.
- 🔄 **Safe Reset**: Guaranteed zero crashes during post-event status resets.

## [3.3.97] - 2026-10-11
- 🤖 **Bot Amounts**: Displays exact donation points for bot donations.
- 📝 **Activity Details**: Shows complete donation points in Personal Battle Log.
- 👥 **Batch Integrity**: Preserves individual member points in multi-player logs.
- ✨ **Clean Logs**: Eliminates ambiguous batch labels on single donations.

## [3.3.96] - 2026-10-10
- ➖ **Negative Donations**: Cleanly formats deduction logs with proper minus signs.
- 🎨 **Danger Badges**: Renders negative donation amounts in styled red badges.
- 📝 **Audit Trail**: Accurately labels deducted points across all activity feeds.
- 👥 **Batched Summaries**: Fixes multi-member deduction totals and member breakdowns.
- ✨ **Clean Formatting**: Eliminates ugly +- signs across all admin modals.

## [3.3.95] - 2026-10-09
- ↩️ **Donation Reversal**: Revert donations directly in Admin Logs.
- 👤 **Row-Level Controls**: Dedicated revert buttons next to affected chiefs.
- 🗑️ **Batch Reversal**: Revert entire donation batches with one click.
- 📝 **Audit Trail**: Automatically logs reversals and tags original records.
- 🏷️ **Reverted Badges**: Displays clean reverted tags across all logs.

## [3.3.94] - 2026-10-06
- ⛔ **Hold Detected**: Catches code 101031017 rolling security holds instantly.
- ⏳ **Live Countdown**: Displays hours, minutes, and seconds until hold clears.
- 🔒 **Button Locked**: Prevents resending codes while under security hold.
- 📬 **Mailbox Access**: Keeps verification input open for previous valid codes.
- 🔄 **Auto Cleared**: Restores request buttons when rolling hold finishes.

## [3.3.93] - 2026-10-06
- 🏠 **Home Server Priority**: In-game verification routes through Central Command engine first.
- 🛡️ **Code Expiration Fixed**: Eliminates IP-hopping and ensures exact header match.
- 🔒 **Token Isolation**: Strictly preserves primary character tokens during alt linking.
- ⚡ **Instant Responses**: Verified live Century Games responses under two seconds.

## [3.3.92] - 2026-10-06
- 🔒 **Resend Lockout**: Mandatory 60s cooldown prevents rapid button clicks.
- 🛡️ **Mailbox Protected**: Prevents duplicate requests from voiding in-game codes.
- ⏳ **Countdown Badge**: Clear live countdown keeps you informed during cooldown.
- ⚡ **Auto Unlock**: Buttons automatically re-enable when safe to resend.

## [3.3.91] - 2026-10-05
- ⚡ **Direct Edge Proxy**: Switched verification to dedicated high-speed cloud edge.
- 🛡️ **Cold Starts Eliminated**: Removed slow Google fallback causing false timeouts.
- 🎯 **Accurate Feedback**: Displays exact Century Games code status instantly.
- 🚀 **Sub-Second Speed**: In-game mailbox verification executes in under 700ms.

## [3.3.90] - 2026-10-05
- 💾 **Expired Tokens Cleared**: Realtime Database records expired status automatically.
- 🛡️ **Session Eviction**: Purges dead cached sessions on game rejection.
- ⚠️ **Daily Limit Guidance**: Clarifies Century Games daily code quota limits.
- 🔄 **Instant Status Sync**: Alts reflect expired state immediately in UI.

## [3.3.89] - 2026-10-05
- ⚡ **Direct Verification**: Streamlined verification directly to high-speed cloud edge.
- 🛡️ **Race Condition Fixed**: Prevented duplicate requests from voiding mailbox codes.
- 🔄 **Smart Retry**: Highlights resend button when expired codes are detected.
- 🧹 **Auto Clear**: Automatically resets input for fast code re-entry.

## [3.3.88] - 2026-10-05
- ⏳ **Live Countdown**: Added live countdown timer for rate limit cooldowns.
- 🔒 **Button Locking**: Temporarily locks buttons with live seconds until cooldown expires.
- 🔔 **Auto Restore**: Automatically re-enables buttons once cooldown completes.
- 🛡️ **Site-Wide Support**: Active across Account Hub, Alt Sync, and Register.

## [3.3.87] - 2026-10-05
- 🔄 **Token Sync Restored**: Added resilient multi-tier cloud fallback for in-game token sync.
- 🛡️ **Error Sanitized**: Sanitized raw HTML syntax error toasts into friendly notices.
- ⚡ **Proxy Repaired**: Corrected Century Games API role endpoints and headers.
- 🌐 **Zero-Downtime Fallback**: Integrated direct Google Apps Script sync for all bridges.

## [3.3.86] - 2026-10-05
- 🛡️ **Database Hardened**: Locked root database rules against unauthenticated modifications.
- 🔐 **Admin Scoped**: Secured admin actions exclusively to Chief and R4 staff.
- 🧹 **Wildcards Removed**: Eliminated insecure wildcard rules across all database paths.

## [3.3.85] - 2026-10-04
- 🔝 **Scroll Fixed**: Fixed downward page scroll jump when opening Bot Radar.
- 📌 **Clean Top Dock**: Pinned admin tab and sub-tab transitions to page top.
- 🧭 **Nav Isolation**: Isolated tab bar centering from whole-page vertical window scroll.

## [3.3.84] - 2026-10-04
- 📡 **Radar Sub-Tab**: Added clean sub-tab navigation for Bot Operations Radar.
- ⚙️ **Daemons View**: Moved daemons and webhooks to dedicated sub-tab view.
- 🧹 **Clean Layout**: Eliminated long scrolling in Bots admin hub.

## [3.3.83] - 2026-10-03
- 🏷️ **Target Chief**: Renamed admin table column to Target Chief.
- 🧹 **Clean Rows**: Removed redundant Details button from table rows.

## [3.3.82] - 2026-10-03
- 📱 **Compact Logs**: Streamlined Admin Action details modal layout.
- 🧹 **Zero Redundancy**: Removed repeated batch texts and subheader strips.
- ⚡ **Clean Details**: Sleek banner for batch action details.

## [3.3.81] - 2026-10-03
- 🎁 **Donation Breakdown**: Shows exact points added per chief in admin logs.
- 👥 **Batch Totals**: Aggregates consecutive donations with cumulative points.
- 📋 **Copy Details**: Copies member names with point amounts attached.

## [3.3.80] - 2026-10-03
- 👥 **Status Hub**: View alliance membership status in Account Hub.
- 👋 **Self Reactivate**: Instantly restore active membership after returning.
- 🛡️ **Alt Support**: Restore returning linked alts to active.
- 🔒 **Security Guard**: Blocks banned accounts from restoring their status.

## [3.3.79] - 2026-10-03
- ⚡ **Auto-Fill Bosses**: Added 1-click Auto-Fill from Mercenary Prestige Tracker.
- 🎯 **Smart Tiers**: Calculates boss levels from completed member tiers.
- 💾 **Instant Save**: Automatically saves calculated boss progress to Firebase.

## [3.3.78] - 2026-10-02
- 🔄 **Reset Pipeline**: Added 5-stage reset checklist for Mercenary Tracker.
- 🛡️ **Vault First**: Saves completions and boss unlocks before resetting.
- 🔘 **Button Renamed**: Renamed admin cycle button to simple Reset.
- 🧪 **Simulation Mode**: Preview reset pipeline safely without modifying data.

## [3.3.77] - 2026-10-02
- 🔗 **Linked Dates**: Linked enemy date to reset archive pipeline.
- ⚡ **Live Sync**: Event dates sync bidirectionally with settings.
- 🧹 **Clean Reset**: Pipeline reset clears event dates from DOM.

## [3.3.76] - 2026-10-02
- 📅 **Event Dates**: Added date input to Showdown Enemy Alliance Settings.
- ⚡ **Auto-Save**: Event dates sync automatically to Firebase in real time.
- ⚔️ **Badge Display**: Event dates display proudly across public Showdown views.
- 🔄 **Smart Reset**: Reset pipeline auto-prefills the active event date.

## [3.3.75] - 2026-10-01
- 🔄 **Boss Reset**: Fixed reset for Phaethon Boss Unlock Manager.
- ⚙️ **Direct Controls**: Added 1-click Reset Boss Counts button in admin.
- 🧹 **Clean Cycles**: Automatically resets all boss counts on cycle archive.

## [3.3.74] - 2026-10-01
- 📅 **Vault Dates**: Replaced generic season titles with actual date ranges.
- 🏛️ **Weekly History**: Chronological weekly ranges across all archived seasons.
- 🔍 **Clear Tracking**: Easily identify past seasons in championship vault.

## [3.3.73] - 2026-10-01
- 🏷️ **Tab Renaming**: Renamed tabs to Signups and Season Edit.
- 📋 **Simplified Admin**: Cleaner labels in Alliance Championship admin menu.
- ⚡ **Quick Navigation**: Seamlessly toggle between signups and season editor.

## [3.3.72] - 2026-10-01
- 🏛️ **Vault Mobile Cards**: Fixed historical matchup cards on phone screens.
- 📱 **Fluid Responsive**: Clean three-column battle grid in archive modal.
- 🧹 **Clean Status**: Stripped redundant Championship Series suffix across seasons.

## [3.3.71] - 2026-10-01
- 📱 **Mobile Championship**: Fixed 5-round matchup cards for narrow phone screens.
- ⚔️ **Balanced Layout**: Responsive three-column battle row across all mobile viewports.
- 🛡️ **Clean Geometry**: Centered VS medallion preventing awkward team wrapping or clipping.

## [3.3.70] - 2026-09-30
- ⏱️ **Elapsed Times**: Displays elapsed hr:min ago on all bot cards.
- 📱 **Clean Layout**: Crisp mobile status row without text overflow or clipping.
- 🟢 **Live Indicator**: Active running bot clearly displays Active Now status badge.

## [3.3.69] - 2026-09-30
- ⏱️ **Active Times**: Displays exact clock time on all bot cards.
- 💾 **Activity Cache**: Permanently stores bot activity timestamps across sessions.
- 📱 **Mobile Spacing**: Clean mobile status row with zero text clipping.
- 🛰️ **Full Fleet**: Synced live telemetry for all seventeen alliance bots.

## [3.3.68] - 2026-09-30
- 🛡️ **Fleet Resilience**: All 17 alliance bots always render.
- ⚡ **Dynamic Telemetry**: Merges live Firebase status onto master roster.
- 🔴 **Active Bot**: Accurately highlights active runner at all times.

## [3.3.67] - 2026-09-29
- 📱 **Mobile Grid**: Fits two bots per row on phones.
- 🧹 **Sleek Cards**: Replaced bulky squares with glowing status dots.
- 🛰️ **Real Fleet**: Displays 17 alliance accounts without placeholders.

## [3.3.66] - 2026-09-29
- 🧹 **Fleet Sanitizer**: Purged placeholder Bot 17 and Bot 18.
- 🛡️ **Alliance Filtering**: Strictly displays verified 10 active alliance bots.
- 📊 **Accurate Counters**: Login safety summary counters dynamically reflect active fleet.

## [3.3.65] - 2026-09-29
- 🤖 **Fleet Decoupling**: Removed hardcoded bot rosters across codebase.
- ⚡ **Dynamic Telemetry**: Live Firebase fleet drives radar with instance matching.
- 🧹 **Code Sanitizer**: Purged legacy bot aliases and hardcoded special cases.

## [3.3.64] - 2026-09-29
- 🤖 **Live Bot Radar**: Dynamically loads real-time fleet telemetry from Firebase database.
- 🛰️ **Fleet Roster**: Updated fallback roster to 12 bots with accurate instances.
- 🏷️ **Instance Badges**: Display live instance numbers directly from telemetry payload.

## [3.3.63] - 2026-09-23
- 🐻 **Bear Trap Reset**: Fixed event reset duplicating lifetime donation points.
- 📊 **Donation Baselines**: Restored accurate lifetime donation totals for all players.
- 🧹 **Database Sanitizer**: Purged automated chatbot test donations and invalid logs.

## [3.3.62] - 2026-09-23
- 🏰 **Alliance Gatekeeper**: Logged Gatekeeper bot actions directly in Admin Logs.
- 👤 **Admin Deduplication**: Eliminated duplicate case-variant names in Admin Log filters.
- 🧹 **Database Sanitizer**: Standardized historical admin logs and name casing in Firebase.

## [3.3.61] - 2026-09-20
- ⚡ **Bandwidth Shield**: Flushed stale presence entries saving Realtime Database bandwidth.
- 🧹 **Database Optimization**: Cleaned accumulated ghost sessions across realtime presence stores.
- 🛡️ **Network Performance**: Streamlined client connections for ultra-low egress consumption.

## [3.3.60] - 2026-09-20
- 📋 **Missed Days**: Excluded left and banned players from attendance reports.
- 🚀 **Deploy CI/CD**: Restored automated binding check and test suites for deployments.
- 🛡️ **Site Deduplication**: Prevented duplicate player names across all event winner banners.

## [3.3.59] - 2026-09-20
- 🛡️ **Production Clean**: Purged internal tools and dev scripts from repo.
- 🧹 **Repo Sanitization**: Removed scratch test suites and transfer packages.
- 🔒 **Security Rules**: Strengthened gitignore to protect development assets.
- 🚀 **Optimized Deployment**: Public site contains only verified production files.

## [3.3.58] - 2026-09-20
- 🛡️ **Deduplication**: Eliminated duplicate names across all winner banners.
- 👑 **Co-MVP Guard**: Prevented duplicate self-ties across all showdown calculations.
- 🐻 **Bear Trap**: Merged Google Sheets and Firebase records case-insensitively.
- 🧹 **Database Sanitizer**: Auto-resolved casing collisions in roster and history stores.

## [3.3.57] - 2026-09-20
- ⚔️ **Showdown Tie Fix**: Fixed duplicate player self-tie on Day 1.
- 🔍 **Case Insensitive**: Deduplicated player names across casing variations.
- 🛡️ **Self Tie Guard**: Prevented players from tying with themselves.
- 🧹 **Database Cleaner**: Merged case-variant records in live Showdown scores.

## [3.3.56] - 2026-09-19
- 🛡️ **Alliance Gatekeeper Restored**: Re-created dedicated webhook with custom Frost Knight avatar.
- 🔒 **Theater Bot Separated**: Completely isolated Whiteout Survival alerts from Brian's Theater.
- ⚡ **Dynamic Webhook Loading**: Apps Script loads webhook from Firebase with zero fallbacks.
- 🧹 **Clean House Protocol**: Maintained strict two-backup limit and purged obsolete archives.

## [3.3.55] - 2026-09-19
- 🤖 **Zero-Webhook Automation**: Direct Discord Bot API dispatch eliminates webhook requirements completely.
- 🏰 **Live Gatekeeper Restored**: Restored Gatekeeper Report in Discord with real-time telemetry.
- 🛡️ **Clean Runtime Ignore**: Excluded runtime JSON stores and bytecode caches from git.

## [3.3.54] - 2026-09-19
- 🔒 **Purged Leaked Webhook**: Removed all hardcoded Discord webhooks from repository.
- 🌐 **Web-Only GitHub**: Untracked all offline bots and tools from git.
- ⚡ **Dynamic Alert Config**: Webhook URLs now load securely from Firebase settings.
- 🛡️ **Hardened Gitignore**: Strictly blocked python, offline bots, and maintenance scripts.

## [3.3.53] - 2026-09-18
- 🛡️ **Preserve Sheet Rows**: Disabled auto-deletion of user empty spacing rows.
- 🧹 **Smart Spacer Parsing**: Website ignores sheet spacer rows without losing data.

## [3.3.52] - 2026-09-15
- 🐻 **Instant Champion Crown**: Crown Bear Trap champions directly without server limits.
- ⚡ **Zero Quota Auth**: Switched token verification to zero-quota local decoding.

## [3.3.51] - 2026-09-14
- 🎖️ **Boss Copy**: Quick copy button for captain unlock requirements.
- 👉 **Phase Reminder**: Reminds members to do highest difficulty each phase.

## [3.3.50] - 2026-09-14
- ✏️ **Edit Chief Name**: Change player names with permanent numeric Game ID anchoring.
- ⚡ **Streamlined Actions**: Organized actions dropdown into clean, compact, categorized sections.
- 🧹 **Zero Redundancy**: Removed duplicate buttons for a sleek, compact dropdown experience.
- 🔄 **Unified Sync**: Automatically synchronizes name changes across Firebase and Google Sheets.

## [3.3.49] - 2026-09-14
- 👑 **Staff Names Restored**: Restored all leadership names and cards for public viewing.
- 🔓 **Public Directory**: Removed members-only login guard from leadership staff page.

## [3.3.48] - 2026-09-14
- 🔒 **Staff Security**: Removed bot telemetry from Alliance Leadership staff page.
- 🗓️ **Clean Schedule**: Removed generic info squares and clutter from calendar.

## [3.3.47] - 2026-09-13
- 🏷️ **Dynamic Version**: Resolution template inserts live app build version.
- 🔄 **Auto Update**: Template buttons update with each new release.
- 🧹 **Zero Hardcoding**: Removed obsolete hardcoded version from editor.

## [3.3.46] - 2026-09-13
- ⚪ **Blank Dropdowns**: Initiation Phase and Difficulty Tier start blank until selected.
- 🔄 **Cycle Reset**: Resetting mercenary cycles restores dropdowns back to blank.
- ⚡ **Batch Validation**: Prevents batch phase application if no phase is chosen.
- 🛡️ **Public View**: Safely displays unassigned members on the public roster.

## [3.3.45] - 2026-09-13
- ⚔️ **Phase Dropdowns**: Fixed Initiation Phase dropdowns to save reliably without resetting.
- ⚡ **Set All Tool**: Added one-click batch tool to set all Initiation Phases.
- 🔄 **Safe Sync**: Prevented data clobbering between live activity and mercenary records.

## [3.3.44] - 2026-09-12
- 🏷️ **Clean Bot Name**: Stripped instance tags from active and cooldown cards.
- 📡 **Telemetry Sanitized**: Bot radar displays clean account names without instance numbers.

## [3.3.43] - 2026-09-08
- 🤖 **Smart Radar**: Merged active and cooldown into dynamic deck.
- 🧹 **Zero Filler**: Removed generic task and event text.

## [3.3.42] - 2026-09-08
- ⏱️ **Last Active**: Cooldown cards display relative last active time.
- 🟢 **Safe To Login**: Cooldown accounts marked safe to log in.

## [3.3.41] - 2026-09-08
- 🚩 **Flags Row**: Season flags moved to separate row.
- 📋 **Round Colon**: Added colon after round number in battle reports.

## [3.3.40] - 2026-09-08
- 📐 **Centered Format**: Centered text formatting for championship battle reports.

## [3.3.39] - 2026-09-08
- 🧹 **Clean Tag**: Stripped square brackets from opponent tag in battle reports.

## [3.3.38] - 2026-09-08
- 🏷️ **Tag Only**: Championship report displays opponent bracket tag only.
- 🚫 **No State**: Removed state number from generated championship battle reports.
- ⚔️ **Clean Output**: Battle report formatted with clean Won or Lose outcome.

## [3.3.37] - 2026-09-08
- 🏆 **Score Box Removed**: Cleaned championship matchups view; scores removed from all cards.
- 🚩 **Flag Victory Logic**: Winners and tournament records now determined strictly by flags.
- 📋 **Copy Round Report**: One-click Discord battle report generator for each round.
- 📜 **Full Season Report**: Header button generates and copies full tournament summary.

## [3.3.36] - 2026-09-08
- 🧹 **Streamlined Cards**: Removed redundant filler status text from bot cards.
- 📐 **Compact Layout**: Reduced card padding and height for tighter window footprint.

## [3.3.35] - 2026-09-08
- 🟢 **Active Indicator**: Bot cards display Active Now for running accounts.
- ⏱️ **Last Active**: Cards show relative last active time for idle accounts.

## [3.3.34] - 2026-09-08
- 🏷️ **Badge Rename**: Compartment header badge now reads Active Account.
- 🧹 **Label Cleanup**: Removed redundant label above account name.

## [3.3.33] - 2026-09-08
- 🏷️ **Renamed Queue**: Idle active account renamed to clean None.
- 🟢 **Pure Status**: Bot Server pill strictly displays Online or Offline.
- 🧹 **Header Cleanup**: Removed redundant header status badge and fleet load counter.

## [3.3.32] - 2026-09-08
- 🧹 **Removed Progress Bar**: Stripped cooldown progress bar; countdown timer only.

## [3.3.31] - 2026-09-08
- 🎯 **Trigger Events**: Cooldown box now shows the active event name.
- 🛡️ **Event Blackout**: Shows event name during Bear Trap or Castle Battle.
- 🏷️ **Clean Scope**: Event blackouts display All Bot Accounts target cleanly.
- ⏸️ **Blackout Mode**: Bot Server indicates paused event status without false alarms.

## [3.3.30] - 2026-09-08
- 🏷️ **Renamed Queue**: Renamed inactive queue text to clean None.
- 🏷️ **Renamed Server**: Renamed closed bot server text to clean None.
- 🧹 **Hidden Progress Bar**: Empty progress bar hidden when no queue in progress.
- 🛡️ **Clean Header**: Removed redundant offline status badge from radar title.

## [3.3.29] - 2026-09-08
- 🟢 **Zero Redundancy**: Simplified status pills to clean Online and Offline.
- 🤖 **Consistent Badges**: Fixed compartment headers permanently to 🤖Bots and ⏳ COOLDOWN.
- 📱 **Smart Space**: Compact horizontal layout saves screen space on mobile phones.

## [3.3.28] - 2026-09-08
- 🖥️ **Hub Status Box**: Added dedicated status box for WOS Bot Hub.
- ⚙️ **Server Status Box**: Added dedicated status box for Whiteout Bot Server.
- 📱 **Mobile Optimized**: Responsive 2-column status box grid fits all smartphones.

## [3.3.27] - 2026-09-08
- 🤖 **Bots Badge**: Renamed idle runner compartment badge to 🤖Bots.
- ⏳ **Clean Cooldown**: Renamed rest compartment badge to clean ⏳ COOLDOWN.

## [3.3.26] - 2026-09-08
- 🏷️ **Cooldown Badge**: Added clean IDLE and ON status badge to cooldown.
- 🧹 **Removed Clutter**: Removed all Standby and Cycle Ready words from radar.
- ⏱️ **Clean Clock**: Digital clock shows during countdown and hides when idle.
- 🛡️ **Rotation Queue**: Fallback runner displays Rotation Queue instead of Standby.

## [3.3.25] - 2026-09-08
- ⏱️ **Single Clock**: Removed redundant second countdown timer from cooldown compartment.
- 🧹 **Clean Compartments**: Removed repetitive routine and wilderness status text from runner.
- 🛡️ **Independent Boxes**: Cooldown account never duplicates into active runner box.
- 💤 **Rest Status**: Updated cooldown text to resting between rotation runs.

## [3.3.24] - 2026-09-08
- 🛡️ **Offline Safety**: Fleet matrix marks accounts safe to login when offline.
- 🔴 **Consistent State**: Replaced contradictory occupied pills with automation offline indicator.

## [3.3.23] - 2026-09-07
- 🟢 **Online Green**: Runner box shines green when bot is actively online.
- 🔴 **Offline Red**: Compartment boxes switch to bold red when offline.
- 🤖 **Dynamic Badges**: Compartments dynamically switch between active, standby, and offline.

## [3.3.22] - 2026-09-07
- 🤖 **Radar Clean**: Removed repetitive halted and offline text inside compartments.
- ⏱️ **Calm Standby**: Queue shows peaceful standby when bot server is offline.
- 🔔 **Auto-Hide Events**: Concluded schedule events automatically disappear from bell feed.
- ✕ **Dismiss Events**: Easily dismiss any scheduled event from alerts view.

## [3.3.21] - 2026-09-07
- 🤖 **Dual Radar**: Decoupled live runner from cooldown queue.
- 🟢 **Active Runner**: Shows real-time running bot account.
- ⏳ **Cooldown Queue**: Accurate countdown timer with progress bar.
- 🛡️ **Safety Matrix**: Independent rest and active duty indicators.

## [3.3.20] - 2026-09-07
- 🔕 **Smart Alerts**: Inactive and departed accounts skip token sync reminders.
- 🚫 **Banned Accounts**: Banned characters are exempt from token sync alerts.
- 🎭 **Alt Filtering**: Departed alts never trigger bell sync alerts.
- 📋 **Clean Copy**: Unsynced list excludes departed and banned players.

## [3.3.19] - 2026-09-07
- 🔗 **Alt Manager**: Easily assign alts to any main account.
- ❄️ **Titan Frost**: Restored runaway Frost alt to main account.
- ⚡ **Instant Sync**: Updates database and active roster in real-time.
- 🛠️ **Admin Tools**: Quick alt assignment button in Admin Menu.

## [3.3.18] - 2026-09-07
- 🛡️ **Admin Menu**: Renamed leadership navigation button to Admin Menu.
- 🔗 **Navigation**: Aligned button label with the Admin Menu title.

## [3.3.17] - 2026-09-07
- 🎯 **Unified Roster**: Fallback resolution prevents dropped members in event trackers.
- 👥 **Dwarf 2 Healed**: Restored character profile, game ID, and active event records.
- ⚔️ **Mercenary Prestige**: Standardized roster deduplication and champion lookups across views.
- 🐻 **Bear Trap Sync**: Updated table rendering and donation toggles for alts.
- 🔍 **Alt Indexing**: Automatically maps registered user alts into global lookup maps.

## [3.3.16] - 2026-09-07
- 📋 **Required Type**: Forces members to pick bug or feature.
- 🚫 **Blank Placeholder**: Stops members from submitting without choosing a type.
- 🛠️ **Admin Type Editor**: Reclassify bug or feature directly from admin tables.
- ✏️ **Resolution Note Type**: Change ticket type inside the resolution note editor.

## [3.3.15] - 2026-09-07
- 🐞 **Bug Report Priority**: Positioned Bug Report first and preselected by default.
- 🔒 **Required Category**: Enforced mandatory category selection before feedback ticket submission.
- 🏷️ **Admin Category Editor**: Managers can reclassify miscategorized tickets directly from tables.
- ✏️ **Resolution Note Category**: Update categories directly inside resolution notes modal.

## [3.3.14] - 2026-09-07
- 👥 **Roster Deduplication**: Fixed double-counted chiefs on event Yes and No pages.
- 🛡️ **Accurate Member Totals**: Event trackers display exact active member counts without duplicates.
- ⚡ **Non-Enumerable Aliases**: Preserves instant Game ID lookups without inflating roster collections.
- 🗄️ **Archive Deduplication**: Cleaned cycle snapshot routines to prevent duplicate participant records.

## [3.3.13] - 2026-09-07
- ⚡ **Unified Sync Engine**: Updates all authoritative database nodes synchronously on every change.
- 🔄 **Cache Invalidation**: Instantly purges cached rosters and refreshes active views.
- 🔍 **Dual-Key Lookup**: Resolves member data by Game ID or Chief Name.
- 🛡️ **Furnace Fallback**: Guarantees player profile furnace levels never render blank.
- 🔗 **Alt Account Sync**: Synchronizes alt character unlinks, swaps, and registrations immediately.

## [3.3.12] - 2026-09-07
- 🤖 **Heartbeat Watchdog**: 60-second telemetry watchdog marks bots offline if host disconnects.
- 📡 **Dynamic Health Tags**: Separately displays live Hub and Bot Server connection statuses.
- 🔔 **Leadership Alerts**: Stale telemetry automatically triggers confidential Bell alerts for R4/R5.
- 🧹 **Clean House Protocol**: Enforced strict two-backup retention and pre-backup house cleaning.

## [3.3.11] - 2026-09-07
- 🤖 **Bot Server Detection**: Live dual-app process monitoring alerts when server closes.
- 🔔 **R4/R5 Bell Alerts**: Confidential offline notifications sent exclusively to leadership.
- 📡 **Dual-App Radar Health**: Displays compact live status tags for both programs.
- 🛡️ **Member Privacy**: Regular alliance members never see bot alerts or cards.

## [3.3.10] - 2026-09-07
- 🚀 **CI Build Fix**: Fixed GitHub Pages automated deployment pipeline failure.
- 🌐 **Cross-Platform Test**: Headless test suite now supports cloud CI runners.
- 📦 **Build Pipeline Order**: Vite build generates distribution assets before testing.

## [3.3.9] - 2026-09-07
- 🤖 **Bot Fleet Matrix**: Displays active status for all seven bots.
- ⛔ **Login Safety Warnings**: Red alerts indicate when accounts are occupied.
- ⏳ **Resting Countdowns**: Live timers show cooldowns between bot routines.
- 🟢 **Safe Login Tags**: Clear green tags show accounts safe to use.
- 👥 **Staff View Matrix**: Alliance officers can view fleet safety instantly.

## [3.3.8] - 2026-09-06
- ⚡ **Real-Time Sync**: Radar dynamically updates clock, progress, and stage.
- ⏱️ **Smooth Ticker**: Dynamic countdowns for active routines and cooldowns.
- 🤖 **Instant Refresh**: Telemetry updates instantly when viewing Bots tab.

## [3.3.7] - 2026-09-06
- 🛡️ **Admin Menu Relocation**: Bot Operations Radar moved into Admin Menu Bots tab.
- 🔒 **Restricted Access**: Radar visibility secured exclusively for authorized alliance officers.
- 🔄 **Multi-Account Tracking**: Real-time Firebase sync reflects active rotation bot names.

## [3.3.6] - 2026-09-06
- 🤖 **Bot Operations Radar**: Live bot status and telemetry displayed on Staff page.
- ⚡ **Real-Time Telemetry**: Real-time Firebase sync shows active bots and cooldown countdowns.
- ⏱️ **Smooth Countdown Ticker**: Live second-by-second cooldown timer keeps staff informed.

## [3.3.5] - 2026-09-06
- 🕐 **Split Sidebar Clocks**: Local and UTC clocks share one compact split row.
- 📱 **Clean Sidebar Layout**: Compact clock box saves vertical space in the sidebar.

## [3.3.4] - 2026-09-05
- 🎯 **Precise Round Targeting**: Highlights only the exact round modified by admin.
- 🛡️ **Eliminate Archive Bleed**: Prevents prior season rounds appearing as new changes.
- ⚔️ **Accurate Round 5 Log**: Thadwarf's update isolates Round 5 opponent and scores.

## [3.3.3] - 2026-09-05
- ⚡ **Highlight Changed Battles**: Glowing borders highlight rounds modified by admins.
- 🎯 **Visual Field Badges**: Shows NEW OPPONENT and NEW SCORE tags.
- 🔍 **Filter Modified Only**: One-click toggle hides unchanged battle rounds.
- 📜 **Dynamic Archive Diffs**: Computes exact change deltas from prior archive.

## [3.3.2] - 2026-09-05
- 📜 **Historical Archive Audit**: Recovers archived battle scores and opponent alliances.
- 🛡️ **Clean System Logs**: Non-member updates never batch into zero-chief groups.
- ⚡ **Typing Auto-Save Clean**: Prevents duplicate audit logs while typing scores.
- 🔍 **Accurate Opponent Names**: Modal displays opponent alliances from past updates.

## [3.3.1] - 2026-09-05
- 🏆 **Championship Audit Details**: View complete scores and flags in audit logs.
- 🚩 **Flag Delta Tracking**: Audit logs track flag changes for every update.
- ⚔️ **5-Round Battle Cards**: Interactive popup reveals round-by-round matchup scores and outcomes.
- 📋 **Matchup Summary Copy**: One-click button copies full 5-round results and flags.

## [3.3.0] - 2026-09-03
- 🔄 **Live Sync Telemetry**: Displays real-time sync timestamps for all master sheets.
- ⚡ **Instant Sync Trigger**: Added manual button to synchronize Google Sheets immediately.
- 🔍 **Sync Filters & Search**: Easily filter sheets by today, recent, or search.

## [3.2.9] - 2026-09-03
- 🌐 **Split Time Box**: Local and UTC times share one compact split row.
- 🔔 **Elevated Alert Toaster**: Notification toasts always float above all popups and modals.
- 📅 **Untimed Event Toasts**: Clicking events with no schedule shows clear info toasts.

## [3.2.8] - 2026-09-03
- ⏰ **Exact Alarm Time**: Reminder modal shows calculated alarm trigger time.
- ✅ **Active Reminder Banner**: Highlights active reminder and countdown to alarm.
- 🔔 **Live Trigger Calculator**: Updates alarm time instantly when changing warning minutes.
- 🕒 **Explicit Bell Badges**: Displays exact alarm trigger time on alert cards.

## [3.2.7] - 2026-09-03
- 🧹 **Showdown Purge**: Cleared expired past Alliance Showdown from schedule.
- 📆 **Smart Expiration**: Filters out ended events using sheet date ranges.
- 🚫 **Deduplicate Cards**: Removed redundant duplicate all-week block from upcoming.

## [3.2.6] - 2026-09-03
- 🐻 **Bear Trap Sync**: Active Bear Trap resolved and listed today.
- 🔔 **Bell Event Alerts**: 1-click reminders directly in notification bell.
- 📅 **Live Schedule Grid**: Unified weekly schedule syncs directly from sheets.
- ⏰ **Dynamic Event Countdown**: Real-time ticker tracks today's alliance events.

## [3.2.5] - 2026-09-01
- 🚪 **Alt Departure Unlink**: Departed or banned alts auto-removed from holder page.
- 🚫 **Account Hub Cleaner**: Only active member alts appear on character cards.
- 💾 **Departed Alts Archive**: Retains former alt record history safely in Firebase.
- ⚡ **Cascade Departure**: Main account departure automatically cascades to all alts.

## [3.2.4] - 2026-09-01
- 🎭 **Expand/Collapse Alts**: Toggle arrow on each player to show/hide alts.
- 👥 **Global Alt Toggle**: 1-click button to expand or collapse all alts.
- 🔍 **Smart Alt Search**: Searching for alts auto-reveals matching character rows.
- 🧹 **Clean Member View**: Compact roster view without alt row clutter.

## [3.2.3] - 2026-09-01
- ⚡ **Bulk Multi-Select**: Check multiple members to batch update status.
- 🚀 **Floating Action Bar**: 1-click bulk Active, Left, or Ban toolbar.
- 📋 **Bulk Manager Modal**: Dedicated interactive checklist with quick filter presets.
- 📝 **Paste List Mode**: Batch match and update pasted name lists.
- 🛡️ **Batch Safety**: Confirmation prompts with optional bulk reason notes.

## [3.2.2] - 2026-09-01
- 🛡️ **Membership Lifecycle**: Mark players as Active, Left Alliance, or Banned.
- 🚫 **Event Exclusion**: Former and banned members auto-hidden from all events.
- 🔍 **Status Filters**: Filter member lists by Active, Left, Banned, or Alts.
- ⚡ **1-Click Actions**: Quick dropdown to change status, ban, or restore.
- 💾 **Data Preserved**: Retain former player history without deleting account data.

## [3.2.1] - 2026-08-26
- 🗑️ **Archive Deletion**: Leaders can permanently delete archived Championship seasons.
- ✏️ **Edit Season Info**: Custom titles, records, and flag adjustments.
- ↩️ **Restore to Live**: 1-click restore archived seasons to live tracker.
- 🛡️ **Blank Season Guard**: Prevents accidental empty resets in archive vault.
- 🧹 **Purge Tool**: 1-click purge for all blank test archives.

## [3.2.0] - 2026-08-22
- 📅 **No Date Guard**: Events without times show friendly message.
- 🔕 **Silent Alerts Fixed**: Closing modal no longer triggers alerts.

## [3.1.9] - 2026-08-22
- 🔔 **Event Reminders**: Custom alerts for any scheduled alliance event.
- ⏰ **Pre-Event Timing**: Get warned 0m to 1h beforehand.
- 🎺 **Fanfare Chimes**: Audio fanfare alert when events begin.
- 🔥 **Live Event Ticker**: Real-time countdown for active running events.
- 📅 **1-Tap Subscriptions**: Instant quick reminders for all Bear Traps.

## [3.1.8] - 2026-08-22
- 🔄 **Real-Time Sync**: Live ticket synchronization across all ticket desks.
- 🟡 **Default Open View**: Completed tickets auto-hide from default queue.
- 🔔 **Smart Bell System**: Only unread actionable alerts show up.
- 🧹 **Universal Dismiss**: 1-click Mark All Read and card dismiss.
- ⏱️ **Timer Stream Cleanup**: Inactive timer cards hidden when idle.

## [3.1.7] - 2026-08-22
- 📁 **Google Drive Drop & Go**: Drag & drop auto-uploads video attachments to Google Drive.
- 🛡️ **3-Tier Quota Fallback**: Silent in-database storage fallback if Google Drive quotas hit.
- 🎬 **Drive Streaming Lightbox**: Embedded Drive video streaming with instant poster and downloads.
- 🔗 **Direct Drive Links**: Paste public Google Drive links with zero file limits.

## [3.1.6] - 2026-08-22
- 🎥 **Video Ticket Attachments**: Attach MP4/WebM bug and feature video clips.
- 🎬 **Video Player Lightbox**: Fullscreen video player with playback controls and download.
- 🖼️ **Auto Thumbnail Poster**: Automatically extracts crisp poster frame from uploaded videos.
- 🔗 **External Video Links**: Paste YouTube or Streamable links with zero upload limits.

## [3.1.5] - 2026-08-22
- 🧹 **Name Sanitizer**: Cleans corrupt characters and tags from Showdown names.
- 🔄 **Auto Deduplication**: Merges duplicate records and keeps highest day scores.
- ⚡ **Database Repair**: Auto-migrates legacy and corrupted Firebase player keys.

## [3.1.4] - 2026-08-21
- ⚙️ **Unified Options Menu**: Push settings and timers combined into one menu.
- 📌 **Sidebar Timers Toggle**: Show or hide shield and auto-join widgets.
- ⏱️ **Live Countdown Badges**: Ticking remaining time indicators across all menus.

## [3.1.3] - 2026-08-21
- ⚔️ **Auto-Join Timer**: Added rally auto-join renewal countdown with custom alerts.
- 🔔 **Renewal Push Notifications**: Get alerted before in-game auto-join expires.
- 🎵 **Rally March Chime**: Added harmonic audio alert when auto-join ends.
- 📱 **Sidebar & Stream Cards**: Quick 1-tap 8h restart buttons across dashboard.

## [3.1.2] - 2026-08-21
- 🌐 **Expanded Feeds**: Added PocketTactics, Beebom, and TouchTapPlay scraper sources.
- 🧹 **Noise Filtering**: Upgraded token blacklist to eliminate blog site artifacts.
- ⚡ **Multi-Source Sweeps**: 24/7 bot scans 5 high-speed code feeds concurrently.

## [3.1.1] - 2026-08-21
- 🎯 **Auto-Enrollment**: All members & alts auto-enrolled for gift codes.
- 🔄 **Login Sync**: Background giftcode_bot sync fires every sign-in.
- 🎁 **Dispatcher Upgrade**: Simplified radio filter for target audience.
- 🟢 **Auto-Redeem Badges**: Perks tab shows "Auto-Redeem" status.
- 🔧 **Resync Button**: Admin can 1-click resync claimed members.

## [3.1.0] - 2026-08-21
- 📱 **Fluid Vertical Scrolling**: Smooth full-page vertical scrolling across all rankings tables.
- 👆 **Zero Touch Trapping**: Removed nested scroll constraints on mobile and tablet devices.
- ↔️ **Dual-Axis Responsiveness**: Preserved smooth horizontal swiping with sticky rank/name headers.

## [3.0.9] - 2026-08-21
- ⚡ **Showdown Auto-Save**: Real-time Firebase sync on score edits.
- 📊 **Live Score Recalculation**: Showdown summary table live updates instantly.
- 👾 **Enemy Scores Auto-Save**: Enemy scores save automatically without losing focus.

## [3.0.8] - 2026-08-21
- 🛡️ **Cascade Delete**: Deleting players automatically cleans all 10 event tables.
- 🧹 **Event Orphan Purge**: 1-click tool to purge inactive/test records.

## [3.0.7] - 2026-08-21
- 🏷️ **thadwarf Normalization**: Cleaned duplicate Thadwarf and synced server name.
- 📊 **Accurate Rankings**: Showdown totals now cleanly show single thadwarf.

## [3.0.6] - 2026-08-21
- ⚔️ **Showdown Auto-Save**: Real-time Firebase auto-save on score input.
- ⚡ **Live Sync Status**: Instant visual feedback indicators on every edit.
- 📊 **Instant Recalculation**: Showdown summary table live updates during entry.

## [3.0.5] - 2026-08-20
- 🛡️ **Full Alt Isolation**: Hardened main profile state and in-game avatar isolation.

## [3.0.4] - 2026-08-20
- 🛡️ **Alt Token Isolation**: Protected main profile data during alt account token renewals.

## [3.0.3] - 2026-08-20
- 📱 **Mobile Header Optimization**: Streamlined alerts header for iOS and Android smartphones.

## [3.0.2] - 2026-08-20
- 🎨 **Cleaner Date Inputs**: Removed duplicate faded icons for a clean single button.

## [3.0.1] - 2026-08-20
- 📅 **Click-to-Pick Date & Time**: Click anywhere on input to open calendar picker.

## [3.0.0] - 2026-08-20
- 🛡️ **Shield Terminology**: Replaced all bubble wording with shield across the UI.

## [2.9.99] - 2026-08-20
- 🔴 **Expired Timer Styling**: Render expired timer status in bold alert red.

## [2.9.98] - 2026-08-20
- 🕒 **Live Time Preview**: Real-time UTC to local time conversion in alert modal.

## [2.9.97] - 2026-08-20
- 🛡️ **Shield in Timers Tab**: Integrated Personal Shield directly into Timers tab stream.

## [2.9.96] - 2026-08-20
- 🐻 **1-Click Game Presets**: Instant setup for Bear Trap, Castle, and Crazy Joe.
- 🛡️ **Personal Shield Timer**: Live countdown with custom pre-drop audio & push alerts.
- 🔁 **Auto-Recurring Timers**: Automatic 48-hour Bear Trap and weekly event resets.
- ⚙️ **Event Watchlist**: Customize which alliance event reminders you receive.

## [2.9.95] - 2026-08-20
- 🔔 **Accurate Bell Counter**: Badge count perfectly matches items needing attention.

## [2.9.94] - 2026-08-20
- 💡 **Dynamic Tabs**: Filter tabs only show when active alerts exist.

## [2.9.93] - 2026-08-20
- 🛡️ **Renamed Tab**: Changed 'Tokens' filter tab to compact 'Sync'.

## [2.9.92] - 2026-08-20
- 🏷️ **Clean Alt Cards**: Chief name first with compact Alt tag.
- 🧹 **No Duplicates**: Removed redundant expired status text from cards.

## [2.9.91] - 2026-08-20
- 🔔 **Unified Stream**: Combined all alerts into one continuous feed.
- 🏷️ **Category Tabs**: Quick filter by timers, broadcasts, tokens, or tickets.
- 🎯 **Clean Inbox**: Closed and archived tickets are automatically hidden.
- 🧹 **1-Click Clear**: Mark all notifications as read in one tap.

## [2.9.90] - 2026-08-20
- 🛡️ **Unified Token Status**: Standardized 30-day token expiry detection across website and profiles.
- ⚡ **Accurate Calculations**: Real-time token expiry checks for mains and alts.
- 📊 **Parity Tracking**: Perfect tally alignment across all dropdown filters and tabs.
- 🔄 **Realtime Cache**: Instant profile updates and navbar indicator synchronization.

## [2.9.89] - 2026-08-20
- 🛡️ **Automated Tests**: Auto-verifies version sync across all configuration files.
- 📋 **QA Protocol**: Added comprehensive TESTING.md safety checklist for releases.
- ⚡ **Core Fixes**: Hardened JavaScript AST syntax in ID name mapping.

## [2.9.88] - 2026-08-20
- 🐛 **Admin redirect bug fixed**: Actions stay in admin panel.
- ✅ **Done checkbox**: No longer jumps to public tracker.
- 🗑️ **Delete & vote**: Both fixed to stay in admin view.

## [2.9.87] - 2026-08-20
- 🎫 **Admin Ticket Tabs**: Open, In Progress, Done, Archived, All.
- 🟡 **Open is Default**: Closed tickets hidden from main view.
- 📋 **Live Tab Counts**: Each tab shows real-time ticket count.
- 🚫 **Public Hides Closed**: Completed tickets off by default for members.

## [2.9.83] - 2026-08-19
- 🧠 **Smart Name Sync**: Picks up in-game renames, ignores bad API values.
- 📡 **Discord Token Report**: Scan results post as rich embeds to Discord.
- ❓ **Unclaimed Accounts**: Gatekeeper now lists who hasn't registered.
- 🔢 **Discord 4096 Guard**: Embed auto-truncates if over Discord's limit.

## [2.9.82] - 2026-08-19
- 🛡️ **Name Protection**: Token renewal never overwrites your display name.
- 📋 **Healthy Token List**: Email report now lists all active sync tokens.
- ⚡ **Days Remaining**: Token scan report shows remaining days per token.

## [2.9.81] - 2026-08-19
- 🛡️ **Live Gatekeeper Telemetry**: Fixed active token counting across mains and alts.
- 📊 **Accurate Sync Metrics**: Scans full Firebase user and alt token records.
- ⚡ **Real-Time Discord Sync**: Roster reports display live active token counts.

## [2.9.80] - 2026-08-19
- 🛡️ **Main Account Protection**: Completely isolates main account during alt token renewals.
- 🔑 **Safe Alt Binding**: Binds tokens directly to specific alt account records.
- ⚡ **Dual Modal Isolation**: Dedicated independent verification modals for mains and alts.

## [2.9.79] - 2026-08-19
- 🛡️ **Instant Token Renewal**: Token renewal refreshes profile status and badges immediately.
- 🔄 **Live Expiry Clear**: Clears stale tokenExpired flag upon binding new token.
- ⚡ **Real-Time Account Hub**: Live status re-renders seamlessly without page reload.

## [2.9.78] - 2026-08-19
- 🔑 **Instant Code Entry**: Input active in-game mailbox codes directly.
- 🛡️ **Zero Quota Bypass**: Completely removed Google Apps Script urlfetch fallbacks.
- ⚡ **Enhanced Alt Linking**: Alt code verification input is always accessible.

## [2.9.77] - 2026-08-19
- 🌐 **3-Tier API Waterfall**: Added Vercel Edge Serverless backup proxy tier.
- ⚡ **Zero Quota Exhaustion**: Direct in-game server communication bypasses Google limits.
- 🛡️ **Instant Fallover**: Seamless automatic failover across all verification endpoints.

## [2.9.76] - 2026-08-19
- ⚡ **Seamless In-Game Verification**: Zero timeout verification across all devices.
- 🛡️ **Dual Backend Redundancy**: Central Command and Google Sheets sync automatically.
- 🎁 **Live Gift Code Testing**: Real-time gift code validation directly in admin.

## [2.9.75] - 2026-08-19
- Fixed alt token calculation to reflect true expired status.
- Synchronized Firebase token health with website account manager.

## [2.9.74] - 2026-08-19
- 👥 **41 Chief Roster**: Synced all 41 alliance chiefs across database views.
- 🎭 **Linked Alts Visibility**: View all linked alts with owner badges in database.
- ⭐ **Mains & Alts Tabs**: Switch easily between mains, alts, claimed, and unclaimed.
- 🗑️ **Delete Player Anywhere**: Instantly delete players or alts with one click.

## [2.9.73] - 2026-08-19
- 🛡️ **Live Token Health**: Added real-time token status to player profiles.
- 🔔 **Token Expiry Alerts**: Receive automatic reminders when tokens are expiring.

## [2.9.72] - 2026-08-19
- ⚡ **Central Command API**: Fast zero-timeout backend for instant game sync.
- 🔄 **Instant Game Sync**: Sub-second character verification and stat updates.

## [2.9.71] - 2026-08-19
- 🔥 **Furnace Sync**: Changing furnace levels updates Sheets and Firebase instantly.
- 🛡️ **Alt Editing**: Edit furnace levels and dates for linked alts.

## [2.9.70] - 2026-08-19
- 🎮 **Sync from Game**: Pull live game stats directly inside your profile.
- ⚡ **Token Days Indicator**: View active token days remaining inside your profile.

## [2.9.69] - 2026-08-19
- ⭐ **Mains-Only Filter**: View only primary accounts in Chief Sync sidebar.
- 🎭 **Alt Badges**: Alt cards display their main account owner.

## [2.9.68] - 2026-08-19
- 👥 **Chief Sync Sidebar**: Real-time chief sync sidebar in Google Sheets.
- 📋 **Copy Unsynced**: 1-click copy unsynced member names to clipboard.

## [2.9.67] - 2026-08-19
- 🔔 **Developer Notes**: View resolution notes directly inside notification modal.
- ⭐ **Your Ticket Badge**: Highlights your own submitted tickets.

## [2.9.66] - 2026-08-19
- 📁 **Roster Import**: Drag-and-drop roster import via CSV, JSON, TXT.
- ⚡ **Bulk Sync**: 1-click sync imported players to Firebase.

## [2.9.65] - 2026-08-19
- 📝 **Spacious Note Editor**: Multi-line resolution note editor with template tags.
- ✨ **Styled Notes Display**: Developer notes display in styled emerald callouts.

## [2.9.64] - 2026-08-19
- ☁️ **Background Auto-Save**: Championship matchups and scores auto-save in background.
- 💾 **Live Save Indicator**: Added live cloud synchronization status indicator.

## [2.9.63] - 2026-08-19
- 🔒 **Auto-Calculated Scores**: Matchup status and season flags calculate automatically.
- 🛡️ **Entry Safeguards**: Read-only safeguards prevent accidental score calculation errors.

## [2.9.62] - 2026-08-19
- ⚖️ **Match Draw Support**: Full support for tied rounds across tournaments.
- 📊 **Updated Records**: Tournament summaries format draws cleanly (e.g. 3W–1L–1D).

## [2.9.61] - 2026-08-19
- 🔕 **Cleaner Notification Bell**: Empty notification sections are hidden automatically.
- 🎉 **All Caught Up Card**: Clean summary card displays when all alerts clear.

## [2.9.60] - 2026-08-19
- 🔔 **Bug & Suggestion Alerts**: Feature suggestions and bug reports in notification bell.
- 📋 **In-Modal Previews**: Preview and open feedback items directly from notifications.

## [2.9.59] - 2026-08-19
- 🗑️ **Archive Vault Deletion**: Admin deletion tool to remove test season archives.
- ⚙️ **Clean Season Defaults**: Initialized clean match templates for upcoming tournaments.

## [2.9.58] - 2026-08-18
- 🏆 **Unified Leaderboard**: Merged Dynasty Leaderboard and Hall of Fame.
- 🛡️ **Chief Deduplication**: Resolved duplicate roster entries across tournament archives.

## [2.9.57] - 2026-08-18
- 🥇 **Championship Victory Medals**: Gold medals awarded exclusively for alliance championship titles.
- ⚔️ **Contender Tier**: Added contender status badges and tournament attendance tracking.

## [2.9.56] - 2026-08-18
- 👑 **All-Time Ranks**: Added win rates, tournament wins, and flags leaderboards.
- 🥇 **Golden Medals**: Added golden championship accolades to player profiles.

## [2.9.55] - 2026-08-18
- 🔄 **Event Reset**: 1-click reset for matchups and attendance signups.
- 📜 **Historical Archiving**: Automatically snapshots match records to the vault.

## [2.9.54] - 2026-08-18
- 📷 **Screenshot Attachments**: Attach screenshots to bug reports and suggestions.
- 🖼️ **HD Lightbox Viewer**: Tap image thumbnails to view full-resolution screenshots.

## [2.9.53] - 2026-08-18
- 🚩 **Flag Tracking**: Added flag counts with auto-calculated season totals.
- 🏆 **Public Flag Badges**: Display captured flags on live championship banners.

## [2.9.52] - 2026-08-18
- 💡 **Suggestions & Bug Tracker**: Submit ideas, report bugs, and upvote community posts.
- 🛡️ **Admin Checklist**: Manage tickets with status selectors and note tags.

## [2.9.51] - 2026-08-18
- 🚩 **Round Flags**: Added flag tracking to live battle scorecards.
- 💾 **Automated Cloud Backup**: Flag scores save automatically into Firebase.

## [2.9.50] - 2026-08-18
- 🗓️ **Time Active Standard**: Unified calculation of member play duration across profiles.
- 🔥 **Furnace Centerpiece**: Glowing dynamic Furnace Level icons on player cards.

## [2.9.49] - 2026-08-18
- 🏆 **Standings Loading**: Faster loading and error handling in Account Hub.
- 🥇 **Unified Medals**: Consolidated medal calculations across Bear Trap and Showdown.

## [2.9.48] - 2026-08-18
- 🏆 **Combat Records Fix**: Resolved standings loading in Combat & Records tab.
- ⚡ **Parallel Data Fetch**: Leaderboard archives and live scores load simultaneously.

## [2.9.47] - 2026-08-18
- 🛡️ **1-Tap Quick Shields**: Added 8h and 24h shield toggles with timers.
- 🎯 **Showdown Goals**: Visual progress bars tracking individual showdown target points.

## [2.9.46] - 2026-08-18
- ❄️ **Dedicated Frost Route**: Instant zero-lag loading via dedicated standalone route.
- ❄️ **Touch Checkboxes**: Upgraded showdown checkboxes with large touch targets.

## [2.9.45] - 2026-08-18
- 🚀 **Faster Account Hub**: Eliminated full-database scans for instantaneous profile loading.
- ⚡ **Deep Linking**: Direct `#frost` link opens Frost Clan immediately.

## [2.9.44] - 2026-08-18
- ❄️ **Direct Firebase Loading**: Fast alt loading directly from Firebase database.
- ⚡ **Asset Optimization**: Crisp CSS crystal badges replace missing images.
- 🚀 **Instant Cache**: Offline-ready cache loads alts in 0ms.

## [2.9.43] - 2026-08-18
- 🚫 **Private Frost Clan**: Frost Clan access moved exclusively to Account Hub.
- ⚡ **Instant Account Hub**: Zero-delay profile display with on-demand rankings.

## [2.9.42] - 2026-08-18
- 💾 **Automated Backups**: Nightly snapshot backups across all Firebase databases.
- ⚡ **Central Command Backup**: 1-click database backup button and auto-retention tools.

## [2.9.41] - 2026-08-18
- 📱 **Crystal App Icons**: 3D Amethyst crystal app icons for mobile.
- 👥 **Roster Polish**: Streamlined player management and bulk import tools.

## [2.9.40] - 2026-08-18
- 👥 **Add Player Modal**: Consolidated player entry and bulk roster importing.
- 🧹 **Cleaned Toolbar**: Removed redundant buttons for a compact roster view.

## [2.9.39] - 2026-08-18
- ⚡ **Frost Hub Speed**: Instant loading and zero-delay checkbox updates.
- 🔍 **Live Alt Search**: Search and filter alts in real time.

## [2.9.38] - 2026-08-18
- 🔄 **Active View Memory**: Dashboard remembers your active tab across refreshes.
- 👥 **Manager Enhancements**: Smoother navigation when editing alliance members.

## [2.9.37] - 2026-08-18
- ❄️ **Showdown Tracker**: 1-tap daily showdown checkable boxes for alts.
- 📊 **Progress Counters**: Real-time completion progress tracking for alliance tasks.

## [2.9.36] - 2026-08-18
- 📡 **Live Sync Tracker**: Real-time telemetry and background data sync monitoring.

## [2.9.35] - 2026-08-18
- 🛡️ **Account Hub Polish**: Improved date and profile display handling.
- ⚡ **Roster Reliability**: Hardened member lookups and status indicators.

## [2.9.34] - 2026-08-18
- 🛡️ **Account Verification**: Streamlined character binding for new chiefs.
- 🔗 **Sign-In Polish**: Enhanced automatic profile linking and session state.

## [2.9.33] - 2026-08-18
- 🖼️ **App Icon Switcher**: Choose 3D crystal emblems in Settings.

## [2.9.32] - 2026-08-18
- ⏱️ **Time Active Tracker**: Calculates playing duration directly from join date.

## [2.9.31] - 2026-08-18
- 📱 **Crystal Mobile Icons**: Vibrant high-definition app icons for mobile.

## [2.9.30] - 2026-08-18
- ⚙️ **Mobile Polish**: Improved navigation drawer and smooth mobile scrolling.

## [2.9.29] - 2026-08-18
- 🏰 **Gatekeeper Reports**: Real-time member tracking and live signup updates.
- 👥 **New Member Highlights**: Highlights new joins over the past week.

## [2.9.28] - 2026-08-17
- ✨ **Streamlined Audit Logs**: Clean 4-column layout for reviewing leadership actions.

## [2.9.27] - 2026-08-17
- 🖥️ **Widescreen Workspace**: Expanded layout for viewing detailed logs on desktop.

## [2.9.26] - 2026-08-17
- 👥 **Batch Summaries**: Consolidated multi-member donation logs into summary badges.

## [2.9.25] - 2026-08-17
- 👥 **Batch Action Inspector**: View breakdown cards for batch donations.

## [2.9.24] - 2026-08-17
- 💡 **Audit Hover Previews**: Hover previews showing affected members in batch actions.

## [2.9.23] - 2026-08-17
- 📋 **Redesigned Audit Logs**: Structured timestamps and clean category views.

## [2.9.22] - 2026-08-17
- 📝 **Perks Descriptions**: Clearer explanations of automated rewards.

## [2.9.21] - 2026-08-17
- 🎁 **Member Perks Tab**: View enrolled characters, sync status, and gift codes.

## [2.9.20] - 2026-08-17
- 🗺️ **State Identifiers**: State numbers displayed on Championship cards.
- 🥊 **Opponent Management**: Officers can configure opponent match details easily.

## [2.9.19] - 2026-08-17
- 🏆 **Matchup Badges**: Polished Victory and Defeat badges across match cards.

## [2.9.18] - 2026-08-17
- 🏆 **Championship Dashboard**: 5-round clash tracking with live scores and badges.
- 📂 **History Vault**: Browse historical tournament performances and summaries.

## [2.9.17] - 2026-08-17
- ⚔️ **Showdown Archives**: Complete history and leaderboards for past battles.

## [2.9.16] - 2026-08-17
- 👑 **Leadership Tiers**: Real-time officer detection across the directory.

## [2.9.15] - 2026-08-17
- ➕ **Add Player Shortcut**: Quick-access button in the database toolbar.
- 🎨 **Settings Layout**: Clean 2-column layout for themes and preferences.

## [2.9.14] - 2026-08-17
- 📋 **Batch Reminders**: 1-click export for character token renewal reminders.

## [2.9.13] - 2026-08-17
- 🕐 **Sidebar Event Clocks**: Alliance clocks and event countdowns in sidebar.

## [2.9.12] - 2026-08-17
- 🛡️ **Officer Tools**: Integrated leadership tools inside Account Hub.

## [2.9.11] - 2026-08-17
- 👤 **Quick Sign-In**: Faster transition into your account hub after login.

## [2.9.10] - 2026-08-17
- 🎁 **Smart Gift Codes**: Improved automatic detection of alliance promo codes.

## [2.9.9] - 2026-08-17
- 🏰 **Alliance Gatekeeper**: Custom report edits sync live to alliance channels.
- ⚡ **Furnace Level Sync**: Real-time level tracking across the roster.

## [2.9.8] - 2026-08-17
- 🔐 **Enhanced Sign-In**: Smoother login across mobile and desktop browsers.

## [2.9.7] - 2026-08-17
- 🎯 **Cleaner Navigation**: Streamlined toolbar and quick-access admin controls.

## [2.9.6] - 2026-08-17
- ✨ **Member Directory**: Cleaner visual layout for chief profiles and furnace levels.

## [2.9.5] - 2026-08-16
- 🛡️ **Leadership Suite**: Dedicated 1-click Admin Hub in navbar.
- 👑 **Officer Broadcasts**: Quick-access tools for sending instant push announcements.

## [2.9.4] - 2026-08-16
- ⚡ **Unified Alert Hub**: Structured cards for Timers, Announcements, and Staff Alerts.

## [2.9.3] - 2026-08-16
- ⚡ **Live Timers**: Dedicated countdown timers for active alliance events.

## [2.9.2] - 2026-08-16
- 🔔 **Push Indicators**: Push notification status indicators on members.

## [2.9.1] - 2026-08-16
- 🌐 **Game Time Clocks**: UTC game time with local time conversion.

## [2.9.0] - 2026-08-16
- 🔔 **Broadcast Metrics**: Live device subscriber counts for leadership broadcasts.

## [2.8.0] - 2026-08-16
- ⏳ **Countdown Timers**: Live timers for updates, maintenance, and events.

## [2.7.2] - 2026-08-16
- ⚡ **Quick Actions**: Streamlined actions menu for every player row.

## [2.7.1] - 2026-08-16
- 🔒 **Enhanced Privacy**: Linked alt accounts kept private to account owners.

## [2.7.0] - 2026-08-16
- 👥 **Player Command Center**: Unified member database with auto-filled chief stats.

## [2.6.2] - 2026-08-16
- 🎁 **Gift Codes Hub**: Integrated gift codes management into automated tools.

## [2.6.1] - 2026-08-16
- 🛡️ **Showdown Navigation**: Streamlined Showdown data entry headers.

## [2.6.0] - 2026-08-16
- 🔄 **Event Reset**: 1-click archive and reset for alliance events.

## [2.5.119] - 2026-08-16
- 🖥️ **Admin Gestures**: Smooth horizontal scroll and touch gestures.

## [2.5.118] - 2026-08-16
- 🖥️ **Desktop Layout**: Improved admin navigation on widescreen displays.

## [2.5.117] - 2026-08-16
- ⚡ **Scroll Stability**: Fixed page jumping when toggling tracker rows.

## [2.5.116] - 2026-08-16
- 🛡️ **Championship Signups**: Polished tournament signup toggle buttons.

## [2.5.115] - 2026-08-16
- 🔄 **Cross-Event Sync**: Real-time sync for Championship, Mercenary, and Showdown.

## [2.5.114] - 2026-08-15
- ✏️ **Report Editor**: Added customizable text sections to alliance reports.

## [2.5.113] - 2026-08-15
- 🤖 **Alert Reliability**: Enhanced delivery for automated broadcast reports.

## [2.5.112] - 2026-08-15
- ⚙️ **Auto-Maintenance**: Added nightly maintenance health reporting.

## [2.5.111] - 2026-08-15
- 📊 **Report Editor**: Preview and edit alliance reports before publishing.

## [2.5.110] - 2026-08-15
- 📱 **Mobile Cards**: Fixed card layout and alignment on mobile screens.

## [2.5.109] - 2026-08-15
- 🤖 **Automated Bots**: Centralized bot settings and webhook management.

## [2.5.108] - 2026-08-15
- 🤖 **Bots & Alts**: Added bots management and alt account filters.

## [2.5.91] - 2026-08-15
- 🔍 **Player Lookup**: Improved search matching for names and IDs.
- 🎁 **Auto-Gift Codes**: Enrolled characters automatically receive verified gift codes.

## [2.5.87] - 2026-08-15
- 🧹 **Announcement Cleaning**: 1-click batch cleaning for outdated alerts.

## [2.5.85] - 2026-08-15
- 🔍 **Alt Search**: Search alts in real time by name or ID.

## [2.5.82] - 2026-08-15
- 🔔 **Notification Bell**: Compact push toggle and device test options.

## [2.5.80] - 2026-08-15
- 🏰 **Gatekeeper Hub**: Master alliance overview of members and perks.

## [2.5.75] - 2026-08-15
- 🎁 **Auto-Discovery**: Autonomous detection of new promotional rewards.

## [2.5.70] - 2026-08-15
- 🔔 **Push Controls**: Master toggle with instant test alerts.

## [2.5.69] - 2026-08-15
- 🛡️ **Shield Defense**: Live shield defense counters and 1-tap bulk shielding.

## [2.5.60] - 2026-08-15
- 🎁 **Mass Gift Codes**: Automated reward testing and batch redemption.

## [2.5.59] - 2026-08-14
- ⭐️ **Character Switcher**: 1-click switcher to set active primary character.

## [2.5.56] - 2026-08-14
- 🔥 **Fire Crystal Badges**: Animated flame effects across all badge tiers.

## [2.5.53] - 2026-08-14
- 👤 **Chief Showcase**: Centered showcase for Furnace and Fire Crystal badges.

## [2.5.41] - 2026-08-14
- 🛡️ **Token Alerts**: Clear notifications when sync tokens need renewal.

## [2.5.36] - 2026-08-14
- ⚙️ **Profile Options**: Integrated profile actions into clean options menu.

## [2.5.33] - 2026-08-14
- 🚪 **Full Onboarding**: Seamless registration wizard with game code verification.

## [2.5.31] - 2026-08-14
- 🔗 **Linked Alts**: Dedicated tab for linking secondary characters and perks.

## [2.5.25] - 2026-08-14
- 🔔 **Alerts Overhaul**: Compact token status cards and clean notifications view.

## [2.5.23] - 2026-08-14
- 👤 **Navbar Chief**: Quick-access profile indicator in navigation bar.

## [2.5.16] - 2026-08-14
- 👥 **Users Database**: Clean filter controls and token countdown indicators.

## [2.5.11] - 2026-08-14
- 🔗 **Sync Tokens**: 30-day session tokens with 1-click refresh.

## [2.5.0] - 2026-08-14
- 🔑 **Unified Sign-In**: Quick Google and email authentication.

## [2.3.0] - 2026-08-14
- 🧙 **Onboarding Wizard**: 3-step character registration and verification.

## [2.1.0] - 2026-08-14
- 🎮 **Game Verification**: Real-time ownership verification and avatar syncing.

## [2.0.0] - 2026-08-13
- 🚀 **Next-Gen Architecture**: Faster loading, modern responsive design, and fluid themes.

## [1.98.0] - 2026-08-13
- 🐻 **Bear Trap Logs**: Live event logs and personal damage statistics.

## [1.95.0] - 2026-08-12
- 🎁 **Perks Auto-Claim**: Auto-claim rewards for enrolled main and alt characters.

## [1.90.0] - 2026-08-11
- 👥 **Alliance Directory**: Searchable member directory with furnace level filters.

## [1.80.0] - 2026-08-10
- 📱 **Installable App**: PWA support with offline caching and mobile guides.

## [1.50.0] - 2026-08-08
- 🏆 **Leaderboards**: Live alliance rankings, damage stats, and donation tracking.

## [1.0.0] - 2026-08-01
- ❄️ **Initial Release**: Official companion app for the BDC Alliance.