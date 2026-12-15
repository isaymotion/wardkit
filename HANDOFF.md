# Handoff — updated 2026-12-16 07:15 Manila

16 Dec (later): Residency Portfolio added to MMWGH Manual (isaymotion/MMWGHmanual) v1.18.0, main 2dcb7bd: Portfolio tab in My residency, data/portfolio.js, store pf.*; counts-only CSV/print export. MMWGH Manual is not yet on the Dec 2026 nav standard. Full notes in the project handoff (claude/handoff.md).

16 Dec session: restored wardkit (main 1b5263c), wk-dev (dev-tools 2f0d7e3), mhact; Ward Kit tests clean (10/6, 13/27, 3 rows, 3/14, 1→0, PESO 4, ERR []). No protocols attached. New-app suggestions recapped; waiting for her choice (Residency Portfolio, Topic Review qbank, Ward Kit By post/GND, live sw.js check).
Two threads: (A) **navigation refresh rollout** across her apps — **all 9 apps done 15 Dec** (Ward Kit, Kaplan, Stahl, DSM-5-TR, Shea, MSE, Usap Tayo, MHact, PsychInterview); (B) **Ward Kit** feature work (waiting for MMWGH protocols, January 2027).

## 1. Project and audience
- Dr. Ma. Isabella P. Navarro ("Isay"), incoming psychiatry first-year resident at Mariveles Mental Wellness and General Hospital (MMWGH), builds study/clinical web apps for residents (first, second, third years; never "PGY").
- All apps: plain HTML/CSS/JS on GitHub Pages under **isaymotion** (https://isaymotion.github.io/<Repo>/), one shared origin, no build step.
- **Ward Kit** `isaymotion/wardkit`: `main` = site; `dev-tools` = tests, `serve_origin.sh`, `tools/`, this file.
- Design canvas with all mockups: https://claude.ai/artifact/CoDJBjRT2qAe6pe1qy972R (pages "Ward Kit", "Kaplan, Stahl, DSM-5-TR", and "MSE, Usap Tayo, Shea, PsychInterview, MHact" = page id `five`, boards `<App>Before/<App>Home.dc.html` for MSE, UsapTayo, Shea, PsychInterview, MHAct; sticky notes f1–f5 explain each).

## 2. Fixed rules
- Load skills **isaymotion-app-design** (+ **isaymotion-study-app** for study apps) before code. If her saved app-design skill lacks `references/components.md` §0 "Navigation standard (Dec 2026)", use `tools/isaymotion-app-design.skill` from dev-tools (unzip).
- Her preference: Sonnet subagents for mechanical work; Claude keeps design, clinical content decisions, final review.
- **Show mockups before rolling out to an app** (she asked this explicitly). Each app keeps its own hue, content, storage prefix, routes and tabs.
- Every release: bump `data/app-meta.js` version, `sw.js` VERSION, add a `data/changelog.js` entry (newest first); all equal. `git fetch --depth 5 origin main` first: other chats push to main.
- Attribution, exact: `App created by Isabella Navarro, MD. Latest version December 2026. isaymotion@gmail.com`.
- Ward Kit: no patient identifiers (code labels only); "Educational and clinical aid, not a substitute for MMWGH protocols" on clinical screens; storage prefix `wardkit:v1:`; MH Act content only via MHact links/`pocket.js`; scales `verified:false` until her sign-off; **doses/observation/drug choices only from MMWGH's own protocols**.
- Tagalog strings are drafts for her review.

## 3. The navigation standard (approved 15 Dec; components.md §0)
- **Phone top bar (≤720px)**, one 56px row: ☰ (keep) · back · forward (keep, borderless) · icon + short name · Search icon · Aa. No moon button, no sidebar toggle, no search field on phones. Tablet/desktop unchanged.
- **Search**: `#search-btn` → `body.search-open` full-screen overlay with `#search-cancel`; `window.openSearch()`; `/` still works.
- **Aa = Display sheet** (bottom sheet on phones): Display + Done, Text size, (app extras such as Kaplan read-aloud speed), Theme Match device/Light/Dark (radios `panelTheme`), then `Skins.pickerHTML` from `js/skins.js` exactly as it renders. `window.openDisplayPanel()`.
- **Tab bar**: Home + up to 3 main screens + **More** (opens the ☰ menu as a bottom sheet, news badge). Menu sheet gets a last group: Display, Back up your data. Closed sheet must be `visibility:hidden`.
- **Home = hub** (`.home2`): eyebrow, display-font headline (never the app name), search-field button, Resume/Continue card, tiles with a status line, one What's-new line. Study apps: Continue card + `.duo` (Today's review + daily item) + "In this chapter" mode tiles (`.hub--mode`, `--c` dot) + "Library and practice" `.swipe` row + link to `#/chapters` (chapter list, progress, educators, how-to moved there).
- CSS: copy the "Navigation (Dec 2026 refresh)" block from the starter's css/app.css, plus the study-app block from `tools/refresh/kaplan_patch.py` (`extra`).

## 4. Per-app rollout recipe
1. `add_repo` (owner isaymotion, access push); clone `--depth 1` to /home/claude/<repo>; register_repo_root.
2. Screenshot today's home at 390px (light + dark) → upload as "before" to the canvas; build a proposed board in its hue with its real content (see `tools/refresh/canvas_gen.py` for the board template). New canvas page per batch. Show her; wait for approval.
3. Patch: index.html (search button + cancel, tab bar), data/strings.js (keys in `kaplan_patch.py` EN/TL), js/app.js (theme radios, Display panel, More extras, search overlay, `/` key, home, `#/chapters`), CSS block. Start from `companion_patch.py` (Companion-family apps) or `kaplan_patch.py`; anchors differ per app, so grep first.
4. `node -e "new Function(require('fs').readFileSync('js/app.js','utf8'))"`; serve and run `shots_app.py` (no JS errors; check Display, search, More, scroll); run `check_sw.py`; `check_design.py --browser` (a 1024px menu-click failure is pre-existing in apps whose drawer breakpoint is 999px — compare against the original).
5. Version bump + changelog "Easier navigation"; commit; `git -c push.negotiate=true push origin HEAD:main`; confirm with `git ls-remote`.
6. Update this doc (project `claude/handoff.md` + dev-tools `HANDOFF.md`).

## 5. Commands
```
cd /home/claude && find . -maxdepth 1 -name '*:*'      # must print nothing before any clone
git clone --depth 1 https://github.com/isaymotion/wardkit /home/claude/wardkit
git -C /home/claude/wardkit fetch --depth 1 origin dev-tools:refs/remotes/origin/dev-tools
git -C /home/claude/wardkit worktree add /home/claude/wk-dev origin/dev-tools
GIT_LFS_SKIP_SMUDGE=1 git clone --depth 1 https://github.com/isaymotion/mhact /home/claude/mhact
sh /home/claude/wk-dev/serve_origin.sh /home/claude/wardkit /home/claude/mhact      # Ward Kit on :8765
for t in legal scales discharge; do python3 /home/claude/wk-dev/tests/test_$t.py; done
S=<isaymotion-app-design skill dir>; python3 $S/scripts/check_design.py <repo> --browser; python3 $S/scripts/check_sw.py <repo>; rm -rf <repo>/_qa
# other apps: mkdir -p /tmp/o2 && cp -r <repo> /tmp/o2/<Folder> && rm -rf /tmp/o2/<Folder>/.git; (cd /tmp/o2 && python3 -m http.server 8767 &)
# python3 /home/claude/wk-dev/tools/refresh/shots_app.py <Folder> [query]   → /tmp/shots/<Folder>_{dark,light}_{home,ch,disp,search,more}.png
# before shots of any app: python3 wk-dev/tools/refresh/before.py <Folder>…  (390×844 @2x, light+dark)
# five-app boards: python3 wk-dev/tools/refresh/canvas5.py → /home/claude/wk-design/project/*.dc.html; preview.py renders them locally and checks overflow
```
Repos for the five: `isaymotion/MSEtrainer` (clones as msetrainer), `isaymotion/Tagalog`, `isaymotion/sheatrainer`, `isaymotion/case-psychinterview` (= PsychInterview, confirmed), `isaymotion/MHact`. (`reviewpsychinterview` is a different, older repo.)
Ward Kit passing (v0.4.2): 10 pocket cards, ER 6; PHQ-9 13/27 Moderate, 3 trend rows; discharge 14 items, 19 links, 3/14, saved 1→0, **PESO hits 4** (tab bar adds a Discharge link); `ERR []`; only Google Fonts errors (blocked in sandbox).

## 6. Status
| Item | Status |
|---|---|
| Ward Kit | **v0.4.2** main 1b5263c. Tabs: Legal (12 situations), Scales (BPRS, HAM-D, PHQ-9, GAD-7, CIWA-Ar, AIMS; YMRS/MoCA link only; all unverified), Discharge (14 items, v0.4.0). Meds, ACIU/ER protocols, By post = placeholders |
| Navigation refresh: Ward Kit | Done 0.4.1/0.4.2 |
| Kaplan `isaymotion/kaplanstudy` | Done **90.7.0** d10844d (tabs Home, Chapters, Review, Drugs, More; name "Kaplan" on phones) |
| Stahl `isaymotion/stahl` | Done **34.5.0** 2e1497e (Home, Chapters, Review, Library, More; warm-up in duo) |
| DSM-5-TR `isaymotion/dsmvapp` | Done **60.5.0** 09cb5cb (same tabs; Today's 10 minutes in duo keeps `#home-streak`) |
| App-design skill | Updated and sent to her twice as a .skill file (she saves it; unknown if saved). Copy on dev-tools `tools/` |
| Shea `isaymotion/sheatrainer` | Done **11.5.1** 7d1b730 (Home, Chapters #/learn, Practice, Progress, More). 11.5.1: Today's review shows "x due · y new" (new = never-studied cards, no daily cap; Shea has no new-card limit, unlike Kaplan's 20) |
| MSE `isaymotion/MSEtrainer` | Done **6.4.0** 720f7f3 (Home, Practice, Glossary, Progress, More; Mental status tile → #/domain/tp) |
| Usap Tayo `isaymotion/Tagalog` | Done **3.22.0** b112d92 (☰ added ≤999px; tabs unchanged) |
| MHact `isaymotion/MHact` | Done, sw `mh-trainer-v33` e8a03de (tabs ≤720px only; WHATS_NEW array + #whatsnew key added; attribution now December 2026; pocket.js byte-identical; Ward Kit tests unchanged: 10/6, 3, PESO 4) |
| PsychInterview `isaymotion/case-psychinterview` | Done **v49 / "December 15, 2026"** a246368. Top bar ☰ · back · fwd · icon · ? · folder · Search · Aa (name shows >720px); routes #/ #/records #/news #/guide (records still #/r/…); tabs Home · Records · More (hidden in editor). Verified: 7 pre-loaded records byte-identical, edit+back saves, backup file OK, editor pixel-identical before/after. Resume card now shows with ≥1 record; deleting inside a record lands on Home |
| Ward Kit Protocols v0.5.0 / Meds v0.6.0 | Blocked: MMWGH protocol files not received (expected January 2027) |
| Scale sign-off (v0.3.1-style `verified:true`) | Deferred to mid-January 2027 (reminder scheduled 15 Jan 09:07, trigger `trig_01VGbqybMS5U1kjfpeDdqEtt`). Don't ask before then |
| OpenEvidence gap check | Done; see project doc `claude/openevidence-gap-check.md` (comparison only, never into Ward Kit without MMWGH protocol) |

## 7. Next steps
1. **Decisions (15 Dec, approved "yes to almost all")**: Usap Tayo gets ☰ on phones; short names MSE, Shea, Usap Tayo, "MH Act" (she OK'd); MHact tabs Home · Learn (#law) · Practice (#quiz) · Tools (#pocket) · More and attribution updated to December 2026; Shea tabs Home · Chapters · Practice · Progress · More. **PsychInterview: she wants the ? (How to use) and folder (Open Word file) icons KEPT in the top bar** → bar is ☰ · back · fwd · icon only · ? · folder · Search · Aa; tabs Home · Records · More (board updated).
2. ~~Roll out~~ Done (four Sonnet helpers + one Opus helper on `tools/refresh/BRIEF.md`; Claude reviewed screenshots and pushed). Nav rollout thread is closed unless she reports issues.
3. Optional: WebFetch each live `sw.js` to confirm deployed versions (wardkit-0.4.2, Kaplan 90.7.0, Stahl 34.5.0, DSM 60.5.0, sheatrainer-11.5.0, mse-trainer-6.4.0, usaptayo-3.22.0, mh-trainer-v33, case-mse-v49).
3a. Possible follow-ups (not asked): app-design skill's components.md §0 "shipped" list could add the five apps; Shea has no daily new-card limit (Kaplan uses 20) — offered, not requested.
4. January 2027: MMWGH protocols → Ward Kit Protocols v0.5.0, Meds v0.6.0, By post, Discharge clinical items.

**Very next step:** nothing is in progress. Ask her what's next, or do step 3 (live sw.js check). For any later change to one of the 9 apps: clone, `git fetch --depth 5 origin main` first, follow §2 release rules (Shea next = 11.5.2, MSE 6.4.1, Usap Tayo 3.22.1, MHact sw `mh-trainer-v34`, PsychInterview `case-mse-v50` + NEWS entry, Ward Kit 0.4.3).

## 3b. Facts for the five (as they were BEFORE the 15 Dec refresh; storage keys and ids still valid, versions/tabs now superseded by §6)
| App | Version / sw (before) | Storage | Tabs (before) | Notes |
|---|---|---|---|---|
| MSE `msetrainer` | 6.3.0, `mse-trainer-6.3.0` | `mse:v1:` + legacy `mse-trainer-v1`, `mse-trainer-session` | Home, Practice, Glossary, Progress, Menu | 1269 cases (56 Tagalog), 625 terms; ids #q #suggest #theme-btn #textSizeBtn #menu-btn #collapse-btn; drawer ≤999px |
| Usap Tayo `tagalog` | 3.21.0, `usaptayo-3.21.0` (+KEEP `usaptayo-audio`) | single `usaptayo.v1` | Home, Psychiatry, Practice, Cards, More | 85 lessons, 44 psych sections, 7 cases; #gsearch #gsuggest #themeBtn; icon logo-96.png; big repo (~14k files) |
| Shea `sheatrainer` | 11.4.0, `sheatrainer-11.4.0` | `sheatrainer:v1:` | Home, Menu, Practice, Progress | 18 chapters, 87 practice items, 19 sims, 13 drills |
| PsychInterview `case-psychinterview` | date `December 8, 2026`, `case-mse-v48` | `psyCaseApp.v1` | none | single 631 KB index.html; top-bar #news #guide #imp #aa #theme |
| MHact `mhact` | no app-meta; `mh-trainer-v32` | `mhTrainer`, `mhTrainerTheme`, `mhComm` | none | home shows 43 quiz, 81 cards, 4 cases, 8 SDoMH cases; #menu-toggle #app-back #app-forward #global-search #theme-toggle; no text size, no `/` key |

## 8. Pitfalls learned
- `check_design.py --browser` times out at 1024px on apps whose sidebar docks from 1000px (Shea, MSE, Usap Tayo): pre-existing, passes with the 1024 pass removed.
- `upload_asset` refuses files under /tmp: copy to /home/claude first.
- Google Fonts are blocked in the sandbox, so local screenshots use fallback fonts (serif headings look like Times).
- Shell cannot reach isaymotion.github.io; WebFetch can. Read repos by cloning. `gh api` for Pages is blocked.
- Shallow clone is single-branch: fetch dev-tools with an explicit refspec before `worktree add`.
- Patch scripts assert exact anchors and are not idempotent: `git checkout -- .` before re-running. Each app's code differs (Kaplan menu builder uses `body.innerHTML = html;` after `var st = sidenav.scrollTop;`; Stahl/DSM use `body.innerHTML = html; markNav();`).
- Stahl/DSM drawer opens from `#tab-chapters`; the new More button keeps that id.
- Click sticky top-bar buttons with `page.mouse.click` at the bounding box; radio inputs are hidden (`evaluate('e=>e.click()')`).
- Full-page Playwright screenshots show bottom sheets mid-transition (viewport resize); judge sheets from viewport shots.
- `:root[data-theme="dark"]` overrides miss "match device" dark; use tokens that work in both.
- A push may print "This repository moved" (case change); it still succeeds — confirm with `git ls-remote`.
- Local http.server dies between turns; restart it.
- Design-canvas boards must keep `<script src="./support.js"></script>` exactly and live at `project/` root.

## 9. Files to re-attach
- MMWGH ACIU/ER, restraint/seclusion, medication-monitoring and discharge protocols — January 2027 (asked 15 Dec; not attached).
- Nothing else is needed for the rollout.
