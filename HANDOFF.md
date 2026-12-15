# Handoff: Ward Kit — updated 2026-12-15 16:40 (Ward Kit main at **v0.4.2** 1b5263c; navigation refresh also shipped to **Kaplan 90.7.0, Stahl 34.5.0, DSM-5-TR 60.5.0**; app-design skill re-sent with fixes; next: MSE Trainer, Usap Tayo, Shea, PsychInterview, MHact; MMWGH protocols still not received, so Protocols v0.5.0 is not started; CIWA-Ar/scale sign-off mid-January)

## 1. Project and audience
- **Ward Kit**: bedside companion web app for psychiatry residents (first, second, third years; never "PGY") at Mariveles Mental Wellness and General Hospital (MMWGH), Bataan. Built by Dr. Ma. Isabella P. Navarro (Isay).
- Repo **`isaymotion/wardkit`** (lowercase). `main` = the site; `dev-tools` = tests, preview script, original icon, this file. Live URL **https://isaymotion.github.io/wardkit/** (GitHub Pages on, deploys from main / root).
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
data/discharge.js  window.DISCHARGE {pending, sections:[{id,title,intro,items:[{id,text,refer?,mh?,cards?}]}]} — item ids are stored in saves, never rename
js/skins.js     shared colour themes (12) for the Aa panel — added by another chat in v0.3.0; shared design, don't fork it
```
- `js/app.js` section "WARD KIT SCREENS": Legal (`VIEWS.legal`, `legalSituationView`, `legalCardView`, `loadPocket`, `fillPocketSlots`), Scales (`VIEWS.scales`, `scaleFormView`, `AFTER.scales`, `evaluate`, `resultText`, `trendSVG`, `scalesSavedView`), Discharge (`VIEWS.discharge`, `AFTER.discharge`, `dcCount`, `dcText`, `dcLinks`; pocket-card link titles filled via `loadPocket`), `COMING` placeholders (meds, protocols, posts). Register a screen: VIEWS + NAV entry + TITLES + SEARCH_INDEX; data file added to `index.html` scripts and `sw.js` CORE.
- Routes: `#/legal`, `#/legal/<situationId>`, `#/legal/card/<pocketId>`, `#/scales`, `#/scales/<id>`, `#/scales/saved`, `#/discharge` (one page; saved checklists listed at the bottom with Load/Delete).
- Legal situation example: `{ id:'family', title:'Family asks for information', when:'…', keys:['disclose','mhaPathways'], cards:['conf','pen'], posts:['MW','FW','GND','ER','OPU'] }`.
- Scale example: `{ id:'phq9', name:'PHQ-9', items:[{n:1,title:'…',opts:[[0,'Not at all'],…]}, {n:10,…,total:false}], bands:[{min:0,max:4,label:'Minimal'}], bandsSource, source, licence, verified:false, flags:[{item:9,min:1,text:'…'}] }`; AIMS has `rule:'schooler-kane'`.
- Storage keys: `legal.post`, `scales.results` (array of {scale,label,date,at,total,band,complete,items}), `scales.draft.<id>`, `scales.lastLabel` (shared with Discharge), `discharge.draft` ({itemId:'done'|'na'}; absent = open), `discharge.saved` (array of {label,date,at,items}; one per label, re-save replaces), `seenNews`.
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
git -C /home/claude/wardkit fetch --depth 1 origin dev-tools:refs/remotes/origin/dev-tools
git -C /home/claude/wardkit worktree add /home/claude/wk-dev origin/dev-tools
GIT_LFS_SKIP_SMUDGE=1 git clone --depth 1 https://github.com/isaymotion/mhact /home/claude/mhact
sh /home/claude/wk-dev/serve_origin.sh /home/claude/wardkit /home/claude/mhact
python3 /home/claude/wk-dev/tests/test_legal.py ; python3 /home/claude/wk-dev/tests/test_scales.py ; python3 /home/claude/wk-dev/tests/test_discharge.py
S=<isaymotion-app-design skill dir>; python3 $S/scripts/check_design.py /home/claude/wardkit --browser; python3 $S/scripts/check_sw.py /home/claude/wardkit; rm -rf /home/claude/wardkit/_qa
```
Passing: tests print 10 pocket cards, ER 6, PHQ-9 total 13/27 Moderate, 3 trend rows, `ERR []`; discharge: items 14, links 19, `3 / 14 done`, name check rejects, saved rows 1, after load 3/14, after delete 0, PESO hits 3, `ERR []`; check_design prints `PASS — design contract met`. fonts.googleapis.com errors are expected (blocked in the sandbox). Re-run `serve_origin.sh` after each change (it copies files).

## 6. Status
| Item | Status |
|---|---|
| Shell, icon, sw, backup | Done (v0.1.0) |
| GitHub Pages | **On**; live serves **v0.4.0** (WebFetch of `/wardkit/sw.js`, 2026-12-15 14:05). MHact `/MHact/pocket.js` reachable with all 10 card ids |
| Colour themes | Done v0.3.0 (main e7c7ffb, from another chat): `js/skins.js`, 12 themes in Aa panel, saved in backups |
| Baseline 2026-12-15 14:55 | Re-confirmed on main 40d5e9d / dev-tools 8a3f05c: test_legal (10 cards, ER 6), test_scales (13/27 Moderate, 3 trend rows, `ERR []`), test_discharge (14 items, 19 links, 3/14, saved 1 → 0, PESO 3, `ERR []`), check_sw PASS. Only errors: blocked Google Fonts (expected) |
| Protocols v0.5.0 | **Not started.** 15 Dec 14:49 she asked to build it "from the MMWGH protocols I've attached", but only a home-screen screenshot came through. Told her; waiting for the files (still expected January) |
| Navigation refresh v0.4.1 | **Shipped 15 Dec 16:05, main fb7899d** (live deploy not yet confirmed by WebFetch). Her decisions: keep ☰ top-left and back/forward on phones; dark/light lives in the Aa Display sheet (no moon button on phones); keep the skins.js colour picker exactly as it renders (named two-tone swatches); home and top bar approved. Built: phone top bar ☰ · back · fwd · brand · Search icon · Aa; full-screen search overlay (`body.search-open`, `#search-btn`, `#search-cancel`, `window.openSearch`); Display sheet (Text size, Theme radios `panelTheme`, Skins picker, Done; `window.openDisplayPanel`); tab bar Home/Scales/Legal/Discharge/More (More = ☰ menu as bottom sheet + Display + Backup rows, news badge); hub home `.home2` (eyebrow, headline, search button, Resume card from first scale draft else discharge draft, 4 status tiles, What's-new line); `crumb()` "‹ Section" links; `.opts--grid` 2-column answers when labels ≤26 chars. Tests all pass; **test_discharge "PESO hits" is now 4** (the new Discharge tab link counts). check_design `--browser` PASS, check_sw PASS |
| App-design skill | **Updated 15 Dec** (sent as `isaymotion-app-design.skill`; she saves it herself): components.md new §0 "Navigation standard (Dec 2026)", SKILL.md header-order rule and restyle workflow, starter gets js/skins.js + the same shell code (generic hub home with `window.RESUME` hook, NAV `meta`/`soon`, tab bar Home + up to 3 + More). Patch scripts used: `/home/claude/patch_shell.py` (Ward Kit) and `/home/claude/patch_starter.py` (starter) — session-local, not saved |
| Ward Kit 0.4.2 | 15 Dec, main 1b5263c: closed menu sheet `visibility:hidden` (it peeked above the tab bar when the browser bar resized), home headline `hyphens:manual` |
| Rollout: study apps | **Shipped 15 Dec** — Kaplan (`isaymotion/kaplanstudy`) 90.7.0 d10844d, Stahl (`isaymotion/stahl`) 34.5.0 2e1497e, DSM-5-TR (`isaymotion/dsmvapp`) 60.5.0 09cb5cb. Same shell as Ward Kit; Chapters tab = `#/chapters` page (old chapter list, progress, educators, how-to moved off Home); Stahl/DSM More button keeps id `tab-chapters`; DSM `#home-streak` lives in the duo card. check_design `--browser` fails at 1024 px on the menu click in all three, pre-existing (drawer breakpoint 999 px). Details in the project copy of this doc |
| Study-app mockups | Canvas page "Kaplan, Stahl, DSM-5-TR" on https://claude.ai/artifact/CoDJBjRT2qAe6pe1qy972R: before vs proposed home + top bar from their real content. **Approved 16:00** ("yes to almost all", keep ☰). Kaplan top bar name shortened to "Kaplan". Tabs: Stahl/DSM Home · Chapters · Review · Library · More (Exam → library row + More); Kaplan Home · Chapters · Review · Drugs · More |
| Navigation refresh proposal | Proposed 15 Dec (history). Design canvas "Ward Kit navigation refresh": https://claude.ai/artifact/CoDJBjRT2qAe6pe1qy972R (Before + 5 boards). Proposal: phone top bar = brand left, Search + Display (Aa) right, 56 px, hides on scroll down; back/forward only ≥ tablet and Alt+←/→; inside a screen the left slot is "‹ Parent"; breadcrumb line dropped; search full-screen sheet (in-page field on Home); Aa + theme + skins.js merged into one Display sheet; tab bar Home/Scales/Legal/Discharge/More (pill active state); More sheet = placeholders (Jan 2027), What's new (badge), Backup, Display, About; Home = eyebrow + question, search field, Resume card (last draft), 2-col status tiles, one What's-new line; scale answers as 2×2 tap grid with status chips. She asked: if she likes it, roll out to her other apps |
| Older baseline | Re-confirmed 13:44 in another fresh session (same results; dev-tools at bcf399a). On main e7c7ffb, re-run 13:14 in a fresh session: test_legal (10 cards, ER 6), test_scales (PHQ-9 13/27 Moderate, 3 trend rows, `ERR []`), check_design `--browser` PASS, check_sw PASS. test_legal's only errors are the blocked Google Fonts loads (expected) |
| Legal tab | Done: 12 situations → MHact, filter by post, 10 inline pocket cards (Law/Practice tags), card view, search |
| Scales tab | Done v0.2.1 (main 7986ce7): BPRS, HAM-D 17, PHQ-9, GAD-7, CIWA-Ar, AIMS; flags, copy line, code-label save, trend SVG + table, saved page. YMRS + MoCA link only. All `verified:false` |
| Source check of scales | Done; corrections applied in 0.2.1 |
| Meds, ACIU/ER protocols | Placeholders; **MMWGH protocol documents arrive January 2027** (she starts work at MMWGH then; told 15 Dec) |
| By post | Placeholder; depends on Protocols, so also January+ |
| Discharge | **Done v0.4.0** (main 40d5e9d, 15 Dec; her answers: build non-clinical now, all 4 social areas, save under code label). 14 items in 3 sections: MH Act readiness (5, → MHact review/sec13, capacity, rights, disclose, forms; cards cap, rights, conf), Social needs (income/debt/livelihood, housing/carer, follow-up access RHU/OPU/PhilHealth, return to school/work; refer DSWD/LGU, PESO; → MHact screen, lib; card soc), Handover (follow-up booked, meds reconciled, carer briefed, safety plan → card sui, discharge summary). Open/Done/N/A per item, copy line, save/load/delete by code label. "Not yet in this checklist" callout for MMWGH protocol items. Non-clinical process wording, so no source-check subagent run; dev-tools test `tests/test_discharge.py` |
| OpenEvidence comparison | **Gap check done 2026-12-15** → project doc `claude/openevidence-gap-check.md` (coverage table, per-topic gaps, 5 conflicts between the two texts, citation fixes, 15 follow-up questions). Source texts pasted as two .txt files (not saved in repo). The OpenEvidence share email only holds a sign-in link; no OpenEvidence connector exists. **Follow-up prompt given to her 2026-12-15** (in 3 batches, §14 of the gap-check doc). **Batch 1 (Q1–7) back and logged** (§15; settles the promethazine, midazolam and IM lorazepam conflicts, all as "no guideline figure"). **Batch 2 (Q8–12) logged** (§16; settles valproate start as formulation-dependent; fills lithium toxicity steps and clozapine troponin/CRP to week 8; flags many unsourced "common practice" numbers and a clozapine restart rule to check against the FDA label). **Batch 2 re-run in OpenEvidence "Snow" mode logged (§16b) and preferred**: sourced throughout; settles the clozapine restart rule in practice (>48 h → 12.5 mg); adds a new clozapine-fever conflict (US interrupt at 38.5 °C vs consensus half dose) and a CIWA-Ar caution (unreliable in delirium/medical illness). **Batch 3 (Q13–15, Snow) logged (§17)**: LAI maxima/test doses/paliperidone missed-dose tables, cross-taper worked examples, and no Philippine DOH/PPA guideline found (search didn't cover PH repositories). **All 15 answered**; open items summarised at the end of §17 |

## 7. Next steps
1. ~~Pages~~ done. Optional: she can confirm on her phone that `#/legal` shows the inline pocket cards (sandbox can't run the live JS).
2. ~~OpenEvidence gap check~~ done; prompt given (gap-check doc §14); all three batches logged (§15, §16b, §17). Still open: catatonia lorazepam ceiling (24 vs 30; one more OpenEvidence question offered); MMWGH choices on clozapine in fever and lithium repeat-level timing; Philippine sources need a direct local check. Add the CIWA-Ar "not reliable in delirium" note to the v0.3.1 sign-off list. Comparison only; never into Ward Kit without MMWGH protocol.
3. **Deferred to mid-January 2027 (her choice, 15 Dec):** scale sign-off — CIWA-Ar bands (ASAM <10/10–18/≥19, the <8/8–15/>15 set, or MMWGH's own), the CIWA-Ar "not reliable in delirium or with coexisting medical illness" note, and the other scales; then set `verified:true` per approved scale → **v0.3.1**. A reminder is scheduled for 15 Jan 2027, 09:07 Manila (trigger `trig_01VGbqybMS5U1kjfpeDdqEtt`, delivered to the 15 Dec chat). **Don't ask her before then** unless she raises it.
4. ~~Discharge~~ done v0.4.0. Live deploy confirmed (sw.js wardkit-0.4.0). Optional: she checks `#/discharge` on her phone. Nothing more is buildable until January without new input from her.
5. **January 2027:** MMWGH ACIU/ER, restraint, med-monitoring (and discharge) protocols arrive when she starts at MMWGH → build Protocols (**v0.5.0**), then Meds (**v0.6.0**), then By post; add Discharge clinical items (follow-up interval, medicine supply, MMWGH form numbers) as new items in `data/discharge.js`, and drop/adjust the `pending` callout. Before each release, `git fetch` main: other chats push to it.
6. ~~Navigation refresh~~ shipped v0.4.1; skill updated. Optional: WebFetch `/wardkit/sw.js` to confirm `wardkit-0.4.1` is live; she checks it on her phone.
7. ~~Roll out to Kaplan, Stahl, DSM-5-TR~~ done 15 Dec. Then **MSE Trainer, Usap Tayo, Shea, PsychInterview, MHact** — mock up first, with her approval. Old plan text: Kaplan (`isaymotion/KaplanStudy`, v90.6.0, purple), Stahl (`isaymotion/Stahl`, v34.4.0, green), DSM-5-TR (`isaymotion/DSMVapp`, v60.4.0, maroon/orange) first, per the canvas boards and components.md §0; each app keeps its hue, content, storage prefix and routes; add_repo with push access per repo; check_design + check_sw; bump version + What's new "Easier navigation". Their homes are very long today (Kaplan 52k px) — move the per-chapter "0 due" chip list to the Review tab. Then MSE Trainer, Usap Tayo, Shea, PsychInterview, MHact (mock up first if their layout differs).

## 8. Pitfalls learned
- isaymotion.github.io and openevidence.com share links are not reachable from the sandbox; `gh api` for Pages/settings is blocked. Read repos by cloning.
- A `:root[data-theme="dark"]` override does not apply in "match device" dark mode; use tokens that work in both themes (e.g. `--ink-2` on `--tint`).
- A sticky full result card covered the form on phones; use the slim `.scoremini` pill and keep the full card below the form.
- Click sticky top-bar buttons with `page.mouse.click`, not locator.click (Chromium scrolls). Radio inputs are visually hidden; tests click via `evaluate('e=>e.click()')`.
- The local http.server dies between turns; restart with `serve_origin.sh`.
- `grep` with long `{0,300}` regexes fails; use `python3 -I -c` for big-file searches (MHact app.js is minified).
- The subagent needs WebFetch permission from her; tell her when it waits.
- Shallow clone is single-branch: get dev-tools with `git fetch --depth 1 origin dev-tools:refs/remotes/origin/dev-tools` before `worktree add` (plain fetch leaves only FETCH_HEAD).
- The isaymotion-app-design scripts are only on disk after loading the skill (path under `/root/.claude/skills/synced/…/isaymotion-app-design/scripts`).
- WebFetch can read the live github.io site (shell cannot) — use it to confirm the deployed version.
- Other chats push to main (v0.3.0 colour themes landed mid-session). Always `git fetch --depth 5 origin main` and check the version before bumping; never reuse a version number.

## 9. Files to re-attach
- MMWGH ACIU/ER, restraint/seclusion, medication-monitoring and discharge protocols (for Protocols, Meds, Discharge clinical items) — expected January 2027. (15 Dec: asked for, not attached.)
- OpenEvidence: all 15 follow-ups received. Only re-attach if she asks the catatonia-ceiling question, or re-copies the batch 3 rows whose flag symbols were lost (paste as text; share links need sign-in). Snow mode gave better-sourced answers than Osler.
- Any written permission for YMRS (only if she wants it scored).
