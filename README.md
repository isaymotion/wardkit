# Ward Kit

Scales, meds monitoring, ACIU/ER protocols, Mental Health Act tools and discharge planning in one place for first, second and third years at MMWGH. It runs entirely in the browser, works offline after the first visit, and can be installed on phones and desktops.

**Live site:** https://isaymotion.github.io/wardkit/ (after GitHub Pages is switched on; see below)

## Tabs

| Tab | Status |
|---|---|
| Legal | Built (v0.1.0). Links into MHact; pocket cards read live from `/MHact/pocket.js` |
| Scales | Built (v0.2.1): BPRS, HAM-D 17, PHQ-9, GAD-7, CIWA-Ar, AIMS (YMRS and MoCA link only, copyrighted); `data/scales.js`; results under `wardkit:v1:scales.*`. Pending her clinical sign-off (`verified: false`) |
| ACIU/ER protocols, Meds | Built (v0.8.0) from a senior resident's First Year Guide; `data/guide.js`. Not an approved MMWGH protocol: `verified: false` until her sign-off, and open points carry a `check` line shown as "To confirm". Additions that are not in her senior's guide use `extra` and are labelled on the page. v0.11.0 adds notes from ACIU rounds (`data/rounds.js`) and fuller medicine entries from Kaplan Study and Stahl (`data/meds-more.js`), each labelled with its source |
| Present | Built (v0.12.0). Any ACIU/ER page, medicine, medicine table or whole group as full-screen slides, with a presenter window and PowerPoint export. `js/present.js`, `js/present-pptx.js`, `js/pptxgen.js` and `css/present.css` come from Kaplan Study; `js/talks.js` builds the slides from the guide data. Referrals, saved results and discharge checklists are never slides |
| Discharge and social needs | Built (v0.4.0): MH Act readiness → MHact, social needs with referral pointers, handover; Done/N/A/Open, copy summary, save under a code label (`wardkit:v1:discharge.*`). MMWGH protocol items (follow-up interval, medicine supply, forms) to add |
| Referrals and endorsement | Built (v0.10.0): messages to the ACIU senior, consultant and other units, endorsement and reassessment scripts, tick-and-edit admitting orders, and a case for PsychInterview. `js/refer.js` draws the screens; all wording, orders and missing-item rules are in `data/referrals.js`, **the same file as in case-psychinterview** (correct it once, copy it to the other repository). Full patient names are allowed here only: drafts use the key `wardkit:refer.drafts`, outside the backup, and are removed 24 hours after the last change |
| By post | Planned (after Protocols) |

**MH Act content has one source of truth: MHact.** Ward Kit holds no law text. `data/legal.js` only maps ward situations to MHact tabs (`https://isaymotion.github.io/MHact/#<key>`).

**Storage:** every key starts with `wardkit:v1:` (all isaymotion apps share one origin). Never touch MHact's `mhTrainer`, `mhComm`, `mhTrainerTheme`.

**Not a substitute for facility protocols.** No patient names or identifiers, except on the Referrals and endorsement pages. What is entered stays on the device unless the user copies, shares, exports or saves it to their own Google Drive.

## Features

- **How to Use** (menu > How to Use): short guides to each part of the app, with a guided tour on the real screens. The words and steps are in `data/howto.js`; `js/tour.js` is the shared engine and is the same file in every app.
- Home screen with a hero, tiles for every screen, and a What's new strip.
- Menu: docked sidebar on desktop (with a hide/show button), slide-in drawer on phones, plus a bottom tab bar on phones and tablets (Home, ACIU, Meds, Referrals, More).
- Search from the top bar (press `/`), with suggestions and a full results page at `#/search/<query>`.
- Back and forward buttons in the top bar, `Alt+Left` / `Alt+Right`, and scroll position restored when you go back.
- Light, dark or match-device theme, a text-size control (Aa), and an English / Tagalog language setting. All are remembered on the device and can be changed in **About > Settings**.
- An "Other apps" group at the end of the menu linking to the other isaymotion apps (opens in a new tab).
- What's new page with a "new" badge for entries you have not seen.
- Save to Google Docs (`js/gdocs.js`): scale results, saved results for a label, the discharge checklist and guide pages, as an editable Doc in a "Ward Kit" folder of the user's own Drive. Sign-in uses the same Google Cloud client as PsychInterview, with the `drive.file` permission. **Setup:** in Google Cloud Console, the client's Authorized redirect URIs must include `https://isaymotion.github.io/wardkit/`. Set `CLIENT_ID` to `''` to hide every Google button.
- Backup: export everything the app saves on this device to a file, import it elsewhere, and undo the last import.
- Accessible by default: skip link, visible focus, reduced-motion support, safe-area padding for notched phones.
- No build step and no dependencies. Progress and settings are saved in the browser on each device.

## Files to upload

Upload everything in this folder to the root of the repository, keeping the folder structure:

```
.nojekyll               (empty file; tells GitHub Pages not to run Jekyll)
README.md
index.html              App shell (top bar, sidebar menu, footer, bottom tabs)
css/app.css             Styles (light and dark themes)
js/gdocs.js             Google sign-in and Save to Google Docs; must load before js/app.js
js/app.js               Router, menu, views (VIEWS), navigation (NAV), search, theme, backup
data/app-meta.js        App name, version, attribution (window.APP_META), menu links (window.APP_LINKS)
                        and the commented MIGRATE_KEYS example
data/changelog.js       What's new entries (window.APP_CHANGELOG)
data/hospital.js        Hospital, program, posts and year levels (window.HOSPITAL), shared across apps
data/strings.js         Shell UI strings in English and Tagalog (window.STRINGS)
data/legal.js           Legal tab: MHact link map and ward situations (no law text)
data/scales.js          Scales tab: items, bands, sources, flags (window.SCALES)
data/referrals.js       Referral wording, units, admitting orders and rules (window.REFERRALS), shared with case-psychinterview. Load before guide.js
js/refer.js             Referrals and endorsement screens (window.Refer), started by js/app.js
data/guide.js           ACIU/ER protocols and Meds tabs (window.GUIDE). No links to hospital Google files: the repo is public
data/rounds.js          Pages and notes from ACIU rounds (adds to window.GUIDE). Load after guide.js. No patient details
js/talks.js             Present mode: builds the slides from guide.js, rounds.js and meds-more.js
js/present.js           Present mode: the slide screen, shared with Kaplan Study (with present-pptx.js, pptxgen.js, css/present.css)
data/meds-more.js       Rounds notes, textbook notes and comparison tables for Meds. Load after rounds.js. If a drug fact is corrected in KaplanStudy or Stahl, check it here too
data/discharge.js       Discharge tab: checklist sections and items (window.DISCHARGE; no law text)
icons/                  icon-192.png, icon-512.png, icon-maskable-512.png (required),
                        favicon-32.png, favicon-64.png, apple-touch-icon.png (recommended), icon.svg
manifest.webmanifest    Install metadata
sw.js                   Offline cache
```

The header logo uses `icons/icon-192.png`.

## Publish on GitHub Pages

1. Create a new repository named `wardkit` on GitHub and upload all files in this folder, keeping the folder structure.
2. In the repository, open **Settings > Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**, select `main` and `/ (root)`, and save.
4. After a minute the site is live at `https://isaymotion.github.io/wardkit/`.
5. On a phone, open that link, then use **Add to Home Screen** (iPhone Safari) or **Install app** (Android Chrome).

There is no build step and no dependencies. To preview locally, run `python3 -m http.server` in this folder and visit `http://localhost:8000`.

## Adding a screen

1. In `js/app.js`, inside the `APP VIEWS` section, add `VIEWS.myscreen = function (arg) { return '<div class="wrap page">...</div>'; };` (use `esc()` on any data).
2. Add one entry to the `NAV` array: `{ label: 'My screen', href: '#/myscreen', icon: 'star', group: 'Screens' }`. That adds it to the sidebar, the drawer and the home tiles.
3. Optional: add rows to `SEARCH_INDEX` (`{title, text, href, kind}`) so the screen shows up in search.
4. Add an entry to the top of `data/changelog.js` and bump the version (below).

Reusable CSS classes are in `css/app.css`: `btn`, `btn--solid`, `link-btn`, `filters`/`filter`, `seg`, `card`, `row`, `callout`, `table-wrap`, `page`/`page__head`, `crumb`, `empty`, `badge`, `meter`. The `#/example` screen shows them. Flashcards, quizzes and spaced repetition are not included; copy them from the Stahl or DSMVapp repos if a study app needs them.

## Shared data, languages and other apps

- `data/hospital.js` defines `window.HOSPITAL` (hospital name, program, province, posts, year levels, form prefix). It is shared across the apps: edit it in one place and copy the file to the others instead of hardcoding these values.
- `data/strings.js` defines `window.STRINGS = { en, tl }` for the shell's own UI text. Use `t('key')` in `js/app.js`; it falls back to English, then to the key. The Tagalog values are a draft until Dr. Navarro reviews them. Add the same key to both languages when you add shell text.
- `window.APP_LINKS` (in `data/app-meta.js`) feeds the "Other apps" menu group. The entry matching this app's own repo slug is skipped, so the same list works in every app. These links never appear in the home tiles, search or tab bar.
- `window.MIGRATE_KEYS` (optional; a commented example is in `data/app-meta.js`) is for a restyled app whose storage prefix changed: at startup each saved key under an old prefix is copied under the new prefix and the old key removed, so saved progress survives.

## Version and What's new

- The app version is a semantic version string (for example `1.0.0`). It lives in `data/app-meta.js` (`version`), in the first entry of `data/changelog.js`, and in `sw.js` (`VERSION`).
- `data/changelog.js` is newest first. Each entry is `{version, date, title, items:[{type, text}]}` where `date` is ISO `YYYY-MM-DD` and `type` is `feature`, `update`, `correction` or `content`. Write plain sentences, sentence-case titles, no emoji, and start an item with the feature name and a colon.
- For every release: add the changelog entry at the top, update `version` in `data/app-meta.js`, set `VERSION` in `sw.js` to the same version (this makes returning users get the new files), and update "Latest version January 2027" in `index.html`, `data/app-meta.js` and this README.
- The unseen badge is keyed on the version string: visitors see a count of entries newer than the last version they opened on the What's new page.
- Storage keys start with `wk:v1:`, and cache names start with `wardkit-`. All isaymotion apps share one origin (`isaymotion.github.io`), so keep both unique per app. Do not change them after release, or saved data will be lost.

## Attribution

App created by Isabella Navarro, MD. Latest version January 2027. isaymotion@gmail.com

A tool for the Psychiatry and Public Mental Health Residency Training Program, Mariveles Mental Wellness and General Hospital. Everything you enter stays on this device unless you export it or save it to your own Google Drive.
