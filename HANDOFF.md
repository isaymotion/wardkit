# Handoff: Ward Kit — updated 2026-12-15 (after v0.2.1)

## 1. Project and audience
- **Ward Kit**: bedside companion web app for psychiatry residents (first, second, third years; never "PGY") at Mariveles Mental Wellness and General Hospital (MMWGH), Bataan. Built by Dr. Ma. Isabella P. Navarro (Isay).
- Repo **`isaymotion/wardkit`** (lowercase). `main` = the site; `dev-tools` = tests, preview script, original icon, this file. Live URL **https://isaymotion.github.io/wardkit/** once GitHub Pages is on (**she still has to enable it**: Settings › Pages › Deploy from branch › main / root; the session cannot call the Pages API).
- Plain HTML/CSS/JS, no build step, scaffolded with the isaymotion-app-design skill. Hue 190 (teal, chrome #1C5E6E), accent blue. Icon: her pixel-art "WARD KIT" badge (`icons/`, original in dev-tools `assets/`).
- Later apps (not this chat): Residency Portfolio; spaced-repetition qbank in the cross-book Topic Review.

## 2. Fixed rules
- Load skills **isaymotion-app-design** (shell, tokens, QA scripts) and **isaymotion-study-app** before code. Match her other apps; reuse `.btn .card .row .callout .filter .table-wrap`.
- Her preference: subagents (Sonnet) for mechanical work; Claude keeps design, clinical decisions, final review.
- **No patient identifiers.** Saved data stays in localStorage; scale results use code labels (name-like labels rejected). Every clinical screen shows the "Educational and clinical aid, not a substitute for MMWGH protocols" callout (`AID_NOTE`).
- **Storage prefix `wardkit:v1:`** (shared origin with all her apps). SW cache prefix `wardkit-`. Never touch MHact keys `mhTrainer`, `mhComm`, `mhTrainerTheme`.
- **MH Act: one source of truth = MHact.** No law text in Ward Kit; link `https://isaymotion.github.io/MHact/#<key>` and read `pocket.js` at runtime.
- **Scales:** only free-to-use scales reproduced; licensed or unconfirmed → link only (MoCA, **YMRS**). Each scale has `verified:false` until she signs off.
- **Doses, observation frequencies, drug choices: from MMWGH's actual protocols only** (her decision). OpenEvidence/guideline summaries are for comparison; never override MMWGH. Flag anything not in the protocol.
- Attribution (footer, exact): `App created by Isabella Navarro, MD. Latest version December 2026. isaymotion@gmail.com`.
- Every release: bump `data/app-meta.js` version, `sw.js` VERSION (`'wardkit-' + x.y.z`), add `data/changelog.js` entry (newest first), keep all three equal.

## 3. Architecture and data
```
index.html  css/app.css  js/app.js  sw.js  manifest.webmanifest  icons/  README.md  .nojekyll
data/app-meta.js  changelog.js  hospital.js (posts MW FW GND ACIU1 ACIU2 ER OPU)  strings.js
data/legal.js   window.MHACT, LEGAL_SITUATIONS, MHACT_TABS
data/scales.js  window.SCALES, SCALE_LINKS
```
- `js/app.js` section "WARD KIT SCREENS": Legal (`VIEWS.legal`, `legalSituationView`, `legalCardView`, `loadPocket`, `fillPocketSlots`), Scales (`VIEWS.scales`, `scaleFormView`, `AFTER.scales`, `evaluate`, `resultText`, `trendSVG`, `scalesSavedView`), `COMING` placeholders (meds, protocols, posts, discharge). Register a screen: VIEWS + NAV entry + TITLES + SEARCH_INDEX; data file added to `index.html` scripts and `sw.js` CORE.
- Routes: `#/legal`, `#/legal/<situationId>`, `#/legal/card/<pocketId>`, `#/scales`, `#/scales/<id>`, `#/scales/saved`.
- Legal situation example: `{ id:'family', title:'Family asks for information', when:'…', keys:['disclose','mhaPathways'], cards:['conf','pen'], posts:['MW','FW','GND','ER','OPU'] }`.
- Scale example: `{ id:'phq9', name:'PHQ-9', items:[{n:1,title:'…',opts:[[0,'Not at all'],…]}, {n:10,…,total:false}], bands:[{min:0,max:4,label:'Minimal'}], bandsSource, source, licence, verified:false, flags:[{item:9,min:1,text:'…'}] }`; AIMS has `rule:'schooler-kane'`.
- Storage keys: `legal.post`, `scales.results` (array of {scale,label,date,at,total,band,complete,items}), `scales.draft.<id>`, `scales.lastLabel`, `seenNews`.
- MHact (`isaymotion/mhact`, live /MHact/, sw `mh-trainer-v32`): hash keys sec13, review, capacity, disclose, rights, forms, screen, lib, mhaPathways, pocket, ref, law, irr, glossary, quiz, cards, osce. Pocket ids: cap, consent, s13, conf, rep, rights, pen, soc, sui, xwalk. No deep links below tab level.

## 4. Per-unit recipe (one tab)
1. Confirm content and sources with her (clinical choices are hers).
2. Data file `data/<x>.js` as `window.<X>`; views in app.js; register (see §3).
3. Run `check_design.py <repo> --browser` and `check_sw.py`; delete `_qa/`. Run dev-tools tests; add a test for the new tab; look at 390 px screenshots light + dark (also "match device" dark).
4. For clinical content: background Sonnet subagent checks wording/numbers/licences against published sources; apply fixes.
5. Bump version (3 places) + changelog + README tab table; commit; `git -c push.negotiate=true push`.
6. Update this doc (project `claude/handoff.md` + `HANDOFF.md` on dev-tools).

## 5. Commands
```
# repo (add_repo owner isaymotion repo wardkit access push first)
cd /home/claude && find . -maxdepth 1 -name '*:*'   # must print nothing
git clone --depth 1 https://github.com/isaymotion/wardkit /home/claude/wardkit
git -C /home/claude/wardkit fetch --depth 1 origin dev-tools
git -C /home/claude/wardkit worktree add /home/claude/wk-dev origin/dev-tools
GIT_LFS_SKIP_SMUDGE=1 git clone --depth 1 https://github.com/isaymotion/mhact /home/claude/mhact
sh /home/claude/wk-dev/serve_origin.sh /home/claude/wardkit /home/claude/mhact
python3 /home/claude/wk-dev/tests/test_legal.py ; python3 /home/claude/wk-dev/tests/test_scales.py
S=<isaymotion-app-design skill dir>; python3 $S/scripts/check_design.py /home/claude/wardkit --browser
```
Passing: tests print 10 pocket cards, ER 6, PHQ-9 total 13/27 Moderate, 3 trend rows, `ERR []`; check_design prints `PASS — design contract met`. fonts.googleapis.com errors are expected (blocked in the sandbox). Re-run `serve_origin.sh` after each change (it copies files).

## 6. Status
| Item | Status |
|---|---|
| Shell, icon, sw, backup | Done (v0.1.0) |
| GitHub Pages | **Not enabled — her action** |
| Legal tab | Done: 12 situations → MHact, filter by post, 10 inline pocket cards (Law/Practice tags), card view, search |
| Scales tab | Done v0.2.1 (main 7986ce7): BPRS, HAM-D 17, PHQ-9, GAD-7, CIWA-Ar, AIMS; flags, copy line, code-label save, trend SVG + table, saved page. YMRS + MoCA link only. All `verified:false` |
| Source check of scales | Done; corrections applied in 0.2.1 |
| Meds, ACIU/ER protocols | Placeholders; waiting for MMWGH protocol documents |
| By post, Discharge | Placeholders |
| OpenEvidence comparison | She shared an answer link; not readable (needs sign-in). Waiting for pasted text, screenshots or PDF |

## 7. Next steps
1. Ask whether Pages is on; check `#/legal` pocket cards load live (loader tries `/MHact/` then `/mhact/`).
2. When she sends the OpenEvidence answer: check coverage of the 10 topics (agitation IM/PO; restraint/seclusion observation; NMS; serotonin syndrome; catatonia lorazepam challenge; alcohol withdrawal incl. thiamine/DTs; cannabis withdrawal; clozapine ANC + myocarditis; lithium/valproate levels; cross-taper + LAI intervals). For each, list missing items (max doses, observation intervals, older-adult/adolescent adjustments, citations with years) and give her follow-up questions to ask OpenEvidence.
3. Scale sign-off with her: bands per scale (CIWA-Ar from MMWGH protocol), then set `verified:true` per approved scale → v0.2.2.
4. When MMWGH ACIU/ER, restraint and med-monitoring protocols arrive: build Protocols (v0.3.0), then Meds (v0.4.0). Next version after sign-off fixes: 0.2.2.
5. Then By post and Discharge (links to MHact screen, lib, mhaPathways).

## 8. Pitfalls learned
- isaymotion.github.io and openevidence.com share links are not reachable from the sandbox; `gh api` for Pages/settings is blocked. Read repos by cloning.
- A `:root[data-theme="dark"]` override does not apply in "match device" dark mode; use tokens that work in both themes (e.g. `--ink-2` on `--tint`).
- A sticky full result card covered the form on phones; use the slim `.scoremini` pill and keep the full card below the form.
- Click sticky top-bar buttons with `page.mouse.click`, not locator.click (Chromium scrolls). Radio inputs are visually hidden; tests click via `evaluate('e=>e.click()')`.
- The local http.server dies between turns; restart with `serve_origin.sh`.
- `grep` with long `{0,300}` regexes fails; use `python3 -I -c` for big-file searches (MHact app.js is minified).
- The subagent needs WebFetch permission from her; tell her when it waits.

## 9. Files to re-attach
- MMWGH ACIU/ER, restraint/seclusion and medication-monitoring protocols (for Protocols and Meds).
- The OpenEvidence answer as text, screenshots or PDF.
- Any written permission for YMRS (only if she wants it scored).
