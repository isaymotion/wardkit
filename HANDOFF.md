# Handoff — updated 2026-12-16 08:10 Manila
**Next task: MMWGH Manual navigation refresh — mockups are on the canvas (page "MMWGH Manual"); waiting for her answers on (a) the 3 tabs and (b) the home cards A–F. No app code changed yet.** The other 9 apps are done. Ward Kit is waiting for the MMWGH protocols (January 2027).

## 1. Project and audience
- Dr. Ma. Isabella P. Navarro ("Isay") is an incoming psychiatry first-year resident at Mariveles Mental Wellness and General Hospital (MMWGH). She builds study and clinical web apps for residents. Say "first, second, third years", never "PGY".
- All apps are plain HTML/CSS/JS on GitHub Pages under **isaymotion** (https://isaymotion.github.io/<Repo>/), on one shared origin, with no build step.
- **MMWGH Manual** `isaymotion/MMWGHmanual` (clones as `mmwghmanual`), live at https://isaymotion.github.io/MMWGHmanual/. It is the program's residency manual (13 sections and 9 appendices), Quick answers (346), Quiz (324), Saved, My residency (Checklist · **Portfolio** · Research · Calendar · Mentors), fill-in forms, and a passphrase-locked private data file (IndexedDB `mmwghmanual-private`, never in the repo). **v1.18.0, main 2dcb7bd.** Storage prefix `mrm:v1:`. Hue: teal (`--night #1C676E`, accent `#1D4EAF`).
- **Ward Kit** `isaymotion/wardkit`: `main` is the site; `dev-tools` holds the tests, `serve_origin.sh`, `tools/` and this file.
- Design canvas with all earlier nav mockups: https://claude.ai/artifact/CoDJBjRT2qAe6pe1qy972R (one page per batch; boards are `<App>Before/<App>Home.dc.html`).

## 2. Fixed rules
- Load the skill **isaymotion-app-design** before writing code (plus **isaymotion-study-app** for study apps). If her saved skill lacks `references/components.md` §0 "Navigation standard (Dec 2026)", unzip `tools/isaymotion-app-design.skill` from dev-tools.
- Her preference: use Sonnet subagents for mechanical work. Claude keeps design, clinical content decisions and final review.
- **Show mockups before rolling out to an app**, and wait for her OK. Each app keeps its own hue, content, storage prefix, routes and tabs.
- Every release: bump `data/app-meta.js` version, `sw.js` VERSION and add a `data/changelog.js` entry (newest first); all three must match. Run `git fetch --depth 5 origin main` first, because other chats push to main.
- Attribution, exact: `App created by Isabella Navarro, MD. Latest version December 2026. isaymotion@gmail.com`.
- MMWGH Manual: content stays as printed (differences are listed on `#/changes`). The private file is never committed. The Portfolio takes case codes only, and its export holds counts only.
- Ward Kit: no patient identifiers; prefix `wardkit:v1:`; MH Act content only via MHact links or `pocket.js`; scales stay `verified:false` until her sign-off; doses, observation and drug choices only from MMWGH protocols.
- Tagalog strings are drafts for her review.

## 3. Navigation standard (approved 15 Dec; components.md §0)
- **Phone top bar (≤720px)**, one 56px row: ☰ · back · forward (borderless) · icon + short name · Search icon · Aa. No moon button, no sidebar toggle and no search field on phones. Tablet and desktop stay unchanged.
- **Search**: `#search-btn` → `body.search-open` full-screen overlay with `#search-cancel`; `window.openSearch()`; `/` still works.
- **Aa = Display sheet** (a bottom sheet on phones): Display + Done, Text size, Theme Match device/Light/Dark (radios `panelTheme`), then `Skins.pickerHTML` from `js/skins.js` exactly as it renders. `window.openDisplayPanel()`.
- **Tab bar**: Home + up to 3 main screens + **More** (opens the ☰ menu as a bottom sheet, with the news badge). The menu sheet ends with a group: Display, Back up your data. A closed sheet must be `visibility:hidden`.
- **Home = hub** (`.home2`): eyebrow, display-font headline (never the app name), search-field button, Resume/Continue card, tiles with a status line, one What's-new line.
- CSS: copy the "Navigation (Dec 2026 refresh)" block from the starter's css/app.css, plus the study-app block (`extra`) from `tools/refresh/kaplan_patch.py`.

## 4. MMWGH Manual: facts for the refresh (as of v1.18.0)
- Top bar ids: `#menu-btn #collapse-btn #nav-back #nav-fwd #q #suggest #textSizeBtn #theme-btn`; drawer `#sidenav #sidenav-body #nav-close #nav-backdrop`; backup ids `#bk-*`.
- **The drawer docks from 1100px** (`max-width:1099px` media queries). Expect the known `check_design.py --browser` 1024px menu-click failure; compare against the original.
- Tab bar (`nav.tabbar`, ≤720px): Home, Answers, Quiz, Saved, My residency. The standard allows Home + 3 + More, so ask her which 3 (suggestion: Home · Answers · Quiz · My residency · More, with Saved moving into More).
- Phone top bar today: ☰, back/forward, brand "MMWGH Manual", Aa, moon, plus a second row with the search field. `VIEWS.home` is defined twice in js/app.js (lines ~477 and ~878; the second wins). Home is the hero, a tile per screen and the What's-new strip.
- Aa already holds `js/skins.js` (v1.17.0) and text size; the theme is also in About › Settings (`name="theme"`). Keep both working.
- Shell strings go through `t()` with an EN/TL switch: add new keys to `data/strings.js` (see `kaplan_patch.py` EN/TL).
- Ideas for a hub home: a Resume card (last section read, from scroll memo or bookmarks), a Today card (next calendar event if private data is imported; otherwise My residency % for the chosen year), tiles with status lines: Manual (13 sections · 9 appendices), Quick answers 346, Quiz 324, Saved (n), My residency (x% done), Forms. Present these as options on the mockup, not decisions.

## 5. Per-app recipe
1. `add_repo` (owner isaymotion, repo MMWGHmanual, access push); `git clone --depth 1 https://github.com/isaymotion/mmwghmanual /home/claude/mmwghmanual`; `register_repo_root`.
2. Serve a copy (see §6), run `before.py MMWGHmanual` for the "before" screenshots (390×844 @2x, light and dark), copy them to /home/claude, then `upload_asset` them to the canvas. Build the proposed board with `canvas_gen.py`/`canvas5.py` as a template on a **new canvas page** in its hue with its real content and counts. Show her and wait.
3. Patch index.html (search button + cancel, tab bar), data/strings.js, js/app.js (theme radios, Display panel, More extras, search overlay, `/` key, home hub) and add the CSS block. Start from `companion_patch.py` (the closest family); anchors differ, so grep first. Patch scripts are not idempotent: `git checkout -- .` before re-running.
4. Checks: `node -e "new Function(require('fs').readFileSync('js/app.js','utf8'))"`; `shots_app.py MMWGHmanual` (no JS errors; check Display, search, More and scroll); `check_sw.py`; `check_design.py --browser`; **`tests/test_mmwgh_portfolio.py` must still pass** (see §6).
5. Bump to **1.19.0**, sw VERSION `…1.19.0`, changelog "Easier navigation"; commit; `git -c push.negotiate=true push origin HEAD:main`; confirm with `git ls-remote`.
6. Update this doc (project `claude/handoff.md` + dev-tools `HANDOFF.md`).

## 6. Commands
```
cd /home/claude && find . -maxdepth 1 -name '*:*'      # must print nothing before any clone
git clone --depth 1 https://github.com/isaymotion/wardkit /home/claude/wardkit
git -C /home/claude/wardkit fetch --depth 1 origin dev-tools:refs/remotes/origin/dev-tools
git -C /home/claude/wardkit worktree add /home/claude/wk-dev origin/dev-tools
GIT_LFS_SKIP_SMUDGE=1 git clone --depth 1 https://github.com/isaymotion/mhact /home/claude/mhact
sh /home/claude/wk-dev/serve_origin.sh /home/claude/wardkit /home/claude/mhact      # Ward Kit on :8765
for t in legal scales discharge; do python3 /home/claude/wk-dev/tests/test_$t.py; done
# MMWGH Manual: copy to a folder named like the repo, then serve
mkdir -p /tmp/o2 && cp -r /home/claude/mmwghmanual /tmp/o2/MMWGHmanual && rm -rf /tmp/o2/MMWGHmanual/.git
(cd /tmp/o2 && python3 -m http.server 8767 &)
python3 /home/claude/wk-dev/tools/refresh/before.py MMWGHmanual          # before shots
python3 /home/claude/wk-dev/tools/refresh/shots_app.py MMWGHmanual [query]   # → /tmp/shots/MMWGHmanual_*.png
(cd /home/claude/mmwghmanual && python3 -m http.server 8790 &); python3 /home/claude/wk-dev/tests/test_mmwgh_portfolio.py   # MM_URL overrides the URL
S=<isaymotion-app-design skill dir>; python3 $S/scripts/check_design.py <repo> --browser; python3 $S/scripts/check_sw.py <repo>; rm -rf <repo>/_qa
```
**Passing results.** Ward Kit (v0.4.2): 10 pocket cards and 6 ER situations; PHQ-9 13/27 Moderate, 3 trend rows; discharge 3/14, saved 1→0, PESO hits 4; `ERR []`. Portfolio test: a name is rejected ("looks like a name"), initials are rejected, 3 cases are logged; stats read `3 cases | 3 supervision sessions, 1 of 2 months fully met | 1 journal appraisal, 1 of 1 quarter | 1 presentation, 1 mentoring session`; NNT = 5 for 40%→20%; "CSV has no codes/names/free text"; errors are only Google Fonts (blocked in the sandbox).

## 7. Status
| Item | Status |
|---|---|
| Nav refresh, 9 apps | Done 15 Dec: Ward Kit 0.4.2, Kaplan 90.7.0, Stahl 34.5.0, DSM-5-TR 60.5.0, Shea 11.5.1, MSE 6.4.0, Usap Tayo 3.22.0, MHact sw `mh-trainer-v33`, PsychInterview v49 |
| **MMWGH Manual nav refresh** | **Mockups shown 16 Dec, awaiting her OK.** Baseline re-checked 16 Dec: Ward Kit tests and `test_mmwgh_portfolio.py` pass as in §6. Canvas page `mmwgh`: `MMWGHBefore`/`MMWGHBeforeDark` (before shots), `MMWGHHome`/`MMWGHHomeDark` (proposed, tabs Home · Answers · Quiz · My residency · More, Saved in More), `MMWGHOptions` (cards A Resume, B Today [private data only], C checklist % + Portfolio, D status tiles, E Jump-to-section row, F keep full Sections list; suggested A+C+D+E). Phone brand shows "MMWGH" (full "MMWGH Manual" ellipsized at 390px). Board generator: dev-tools `tools/refresh/mmwgh_boards.py` + `cgen.py` (canvas5 copy with light-mode tab bar params); asset blobs: icon `f29c7bb5…`, before light `c17fa682…`, dark `95a9c4e4…` |
| MMWGH Manual Residency Portfolio | Done **1.18.0** (16 Dec). Data `data/portfolio.js`; code block "Residency Portfolio" in js/app.js before "Fill-in forms"; routes `#/track/portfolio[/cases|supervision|journal|talks][/id|new|new-talk|new-mentor]`; stores `pf.cases/sup/jc/talks/mentor/code/year`. Rules: 8.6 (supervision monthly), 8.5 (mentoring quarterly), 8.3.4 (journal club quarterly), 7.2 (Grand Rounds ≥75%). Months before the first entry are not counted as missed. Her choices: all four parts, a tab in My residency, no mockup, counts-only export |
| Ward Kit v0.4.2 | Legal, Scales, Discharge live. Protocols v0.5.0 / Meds v0.6.0 blocked until the MMWGH protocols arrive (January 2027) |
| Scale sign-off | Deferred to mid-January 2027 (reminder scheduled 15 Jan 09:07). Don't ask before then |
| Other app ideas (16 Dec recap) | Board question bank in the cross-book Topic Review; Ward Kit "By post"/GND tools; possible Portfolio follow-ups: auto-tag cases from the duty scheduler, prefill the Supervision/Mentoring Monitoring Forms |

## 8. Next steps
1. **MMWGH Manual nav refresh**: done through §5 step 2. Get her answers to (a) which 3 tabs go next to Home and More, (b) which home cards (A–F), plus any headline/brand changes. If she changes the board, edit `mmwgh_boards.py`, regenerate and `publish_files` (patch) to the canvas.
2. After approval: §5 steps 3–6 — patch, check (Portfolio test must still pass), release **1.19.0**, push, update this doc.
3. For a later change to the other apps, the next versions are: Ward Kit 0.4.3, Shea 11.5.2, MSE 6.4.1, Usap Tayo 3.22.1, MHact `mh-trainer-v34`, PsychInterview `case-mse-v50` + NEWS entry, MMWGH Manual 1.19.0.

## 9. Pitfalls learned
- `check_design.py --browser` times out at 1024px on apps whose sidebar docks above 1000px. This is pre-existing and passes with the 1024 pass removed.
- `upload_asset` refuses files under /tmp: copy them to /home/claude first.
- Google Fonts are blocked in the sandbox, so local screenshots use fallback fonts.
- The shell cannot reach isaymotion.github.io, but WebFetch can. Read repos by cloning. `gh api` for Pages is blocked.
- A shallow clone has only one branch: fetch dev-tools with an explicit refspec before `worktree add`.
- Click sticky top-bar buttons with `page.mouse.click` at their bounding box. Radio inputs are hidden, so use `evaluate('e=>e.click()')`.
- Full-page Playwright shots show sticky bars mid-page and sheets mid-transition. Judge them from viewport shots.
- `:root[data-theme="dark"]` overrides miss "match device" dark; use tokens that work in both.
- A push may print "This repository moved" (a letter-case change in the repo name). It still succeeds; confirm with `git ls-remote`.
- A local http.server dies between turns; restart it.
- Design-canvas boards must keep `<script src="./support.js"></script>` exactly, and they must live at the `project/` root.
- In MMWGH Manual, `.trk-form input` styles also hit radios inside `.seg`; the Portfolio resets them with `.pf-form .seg input`.

## 10. Files to re-attach
- MMWGH ACIU/ER, restraint/seclusion, medication-monitoring and discharge protocols: January 2027, for Ward Kit.
- Nothing else is needed for the MMWGH Manual refresh.
