# Handoff: Ward Kit — updated 2026-12-15 14:00 (main at v0.3.0, live 0.3.0; baseline re-confirmed clean 13:44; MMWGH protocols arrive January 2027 when she starts at the hospital; Discharge (v0.4.0-candidate) content proposal sent, awaiting her answers)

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
js/skins.js     shared colour themes (12) for the Aa panel — added by another chat in v0.3.0; shared design, don't fork it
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
git -C /home/claude/wardkit fetch --depth 1 origin dev-tools:refs/remotes/origin/dev-tools
git -C /home/claude/wardkit worktree add /home/claude/wk-dev origin/dev-tools
GIT_LFS_SKIP_SMUDGE=1 git clone --depth 1 https://github.com/isaymotion/mhact /home/claude/mhact
sh /home/claude/wk-dev/serve_origin.sh /home/claude/wardkit /home/claude/mhact
python3 /home/claude/wk-dev/tests/test_legal.py ; python3 /home/claude/wk-dev/tests/test_scales.py
S=<isaymotion-app-design skill dir>; python3 $S/scripts/check_design.py /home/claude/wardkit --browser; python3 $S/scripts/check_sw.py /home/claude/wardkit; rm -rf /home/claude/wardkit/_qa
```
Passing: tests print 10 pocket cards, ER 6, PHQ-9 total 13/27 Moderate, 3 trend rows, `ERR []`; check_design prints `PASS — design contract met`. fonts.googleapis.com errors are expected (blocked in the sandbox). Re-run `serve_origin.sh` after each change (it copies files).

## 6. Status
| Item | Status |
|---|---|
| Shell, icon, sw, backup | Done (v0.1.0) |
| GitHub Pages | **On**; live serves **v0.3.0** (WebFetch of `/wardkit/data/app-meta.js`, 2026-12-15 13:15). MHact `/MHact/pocket.js` reachable with all 10 card ids |
| Colour themes | Done v0.3.0 (main e7c7ffb, from another chat): `js/skins.js`, 12 themes in Aa panel, saved in backups |
| Baseline 2026-12-15 | Re-confirmed 13:44 in another fresh session (same results; dev-tools at bcf399a). On main e7c7ffb, re-run 13:14 in a fresh session: test_legal (10 cards, ER 6), test_scales (PHQ-9 13/27 Moderate, 3 trend rows, `ERR []`), check_design `--browser` PASS, check_sw PASS. test_legal's only errors are the blocked Google Fonts loads (expected) |
| Legal tab | Done: 12 situations → MHact, filter by post, 10 inline pocket cards (Law/Practice tags), card view, search |
| Scales tab | Done v0.2.1 (main 7986ce7): BPRS, HAM-D 17, PHQ-9, GAD-7, CIWA-Ar, AIMS; flags, copy line, code-label save, trend SVG + table, saved page. YMRS + MoCA link only. All `verified:false` |
| Source check of scales | Done; corrections applied in 0.2.1 |
| Meds, ACIU/ER protocols | Placeholders; **MMWGH protocol documents arrive January 2027** (she starts work at MMWGH then; told 15 Dec) |
| By post | Placeholder; depends on Protocols, so also January+ |
| Discharge | Placeholder. **Content proposal sent 15 Dec** (see §7.4): non-clinical parts buildable now (legal readiness → MHact, social needs → MHact screen/lib with LGU/DSWD, PESO, RHU pointers, generic handover ticks with no intervals or doses); clinical items wait for MMWGH discharge protocol. Awaiting her scope / domains / save-or-copy answers |
| OpenEvidence comparison | **Gap check done 2026-12-15** → project doc `claude/openevidence-gap-check.md` (coverage table, per-topic gaps, 5 conflicts between the two texts, citation fixes, 15 follow-up questions). Source texts pasted as two .txt files (not saved in repo). The OpenEvidence share email only holds a sign-in link; no OpenEvidence connector exists. **Follow-up prompt given to her 2026-12-15** (in 3 batches, §14 of the gap-check doc). **Batch 1 (Q1–7) back and logged** (§15; settles the promethazine, midazolam and IM lorazepam conflicts, all as "no guideline figure"). **Batch 2 (Q8–12) logged** (§16; settles valproate start as formulation-dependent; fills lithium toxicity steps and clozapine troponin/CRP to week 8; flags many unsourced "common practice" numbers and a clozapine restart rule to check against the FDA label). **Batch 2 re-run in OpenEvidence "Snow" mode logged (§16b) and preferred**: sourced throughout; settles the clozapine restart rule in practice (>48 h → 12.5 mg); adds a new clozapine-fever conflict (US interrupt at 38.5 °C vs consensus half dose) and a CIWA-Ar caution (unreliable in delirium/medical illness). **Batch 3 (Q13–15, Snow) logged (§17)**: LAI maxima/test doses/paliperidone missed-dose tables, cross-taper worked examples, and no Philippine DOH/PPA guideline found (search didn't cover PH repositories). **All 15 answered**; open items summarised at the end of §17 |

## 7. Next steps
1. ~~Pages~~ done. Optional: she can confirm on her phone that `#/legal` shows the inline pocket cards (sandbox can't run the live JS).
2. ~~OpenEvidence gap check~~ done; prompt given (gap-check doc §14); all three batches logged (§15, §16b, §17). Still open: catatonia lorazepam ceiling (24 vs 30; one more OpenEvidence question offered); MMWGH choices on clozapine in fever and lithium repeat-level timing; Philippine sources need a direct local check. Add the CIWA-Ar "not reliable in delirium" note to the v0.3.1 sign-off list. Comparison only; never into Ward Kit without MMWGH protocol.
3. **Deferred to mid-January 2027 (her choice, 15 Dec):** scale sign-off — CIWA-Ar bands (ASAM <10/10–18/≥19, the <8/8–15/>15 set, or MMWGH's own), the CIWA-Ar "not reliable in delirium or with coexisting medical illness" note, and the other scales; then set `verified:true` per approved scale → **v0.3.1**. A reminder is scheduled for 15 Jan 2027, 09:07 Manila (trigger `trig_01VGbqybMS5U1kjfpeDdqEtt`, delivered to the 15 Dec chat). **Don't ask her before then** unless she raises it.
4. **Now: Discharge.** Proposal (recipe step 1) sent 15 Dec — sections: (a) Legal readiness: links to MHact review, rights, forms, mhaPathways + existing Legal situation "Discharge with limited support"; (b) Social needs: tick domains, each with referral pointer and link to MHact `#screen` / `#lib`; (c) Handover ticks (follow-up booked, meds reconciled, family/carer briefed, safety plan, MH Act paperwork) — no intervals, doses or form numbers until MMWGH protocol; (d) copy line with code label only. Build once she answers; it takes the next free version (check main first; likely **v0.4.0**, then Protocols/Meds shift to the following numbers).
5. **January 2027:** MMWGH ACIU/ER, restraint, med-monitoring (and discharge) protocols arrive when she starts at MMWGH → build Protocols, then Meds, then By post; fill Discharge clinical items. Before each release, `git fetch` main: other chats push to it.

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
- MMWGH ACIU/ER, restraint/seclusion, medication-monitoring and discharge protocols (for Protocols, Meds, Discharge clinical items) — expected January 2027.
- OpenEvidence: all 15 follow-ups received. Only re-attach if she asks the catatonia-ceiling question, or re-copies the batch 3 rows whose flag symbols were lost (paste as text; share links need sign-in). Snow mode gave better-sourced answers than Osler.
- Any written permission for YMRS (only if she wants it scored).
