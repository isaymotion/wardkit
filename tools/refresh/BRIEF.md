# Navigation refresh rollout brief (Dec 2026) — read fully before editing

You are patching ONE of Dr. Isabella Navarro's static GitHub Pages apps (plain HTML/CSS/JS, no build step) to the approved "Dec 2026 navigation standard". The design is approved; your job is faithful implementation, keeping all content and app logic.

## Hard rules
- Work ONLY in your app's clone (path given in your task). Do NOT git commit, push, or touch any other repo or branch. Leave changes uncommitted in the working tree.
- Keep the app's own hue/colour tokens, content, storage prefix/keys, routes and existing features. Do not delete features; move them (e.g. into the More sheet) when the standard removes them from the top bar.
- No new external scripts/CDNs. Google Fonts is the only allowed external stylesheet (and is blocked in this sandbox: ignore font load errors).
- Tagalog strings you add are drafts: add them next to the English ones in data/strings.js if the app has a `tl` block.
- Exact attribution text must remain: `App created by Isabella Navarro, MD. Latest version December 2026. isaymotion@gmail.com`.
- Release bookkeeping (required): bump the version in `data/app-meta.js`, `sw.js` VERSION and add a newest-first entry in `data/changelog.js` (or the app's own What's new list) titled "Easier navigation", date 2026-12-15, with 3–5 plain-language items (top bar, Display sheet, search, More tab, new home). All version strings must agree. `sw.js` must keep deleting ONLY caches starting with its own PREFIX.

## The standard (components.md §0 of the design skill)
Read: `/home/claude/skill/references/components.md` section 0 (lines ~23–45) — it is authoritative. Summary:
- **Phone top bar (≤720px)**, one 56px row: ☰ menu · back · forward (borderless, faint fill, disabled = 35% opacity) · app icon + SHORT name (no subtitle) · Search icon button (`#search-btn`) · Aa (`#textSizeBtn`). On phones hide: theme button, sidebar collapse toggle, the search field. Tablet/desktop (>720px) keep their full bar.
- **Search**: `#search-btn` adds `body.search-open`, showing the existing search field fixed full-width at top with a Cancel button `#search-cancel`, suggestions full screen; Escape / Cancel / any navigation closes it; `/` still opens it; expose `window.openSearch()`.
- **Aa = Display sheet** (bottom sheet on phones): title "Display" + Done button; Text size segment; Theme segment Match device / Light / Dark (radio name `panelTheme`, wired to the same theme function as the old theme button); then the colour picker exactly as `Skins.pickerHTML(...)` from `js/skins.js` renders (if the app has skins.js). Expose `window.openDisplayPanel()`.
- **Tab bar** (phones/tablets): Home + up to 3 main screens + **More** (a button that opens the ☰ menu as a bottom sheet on phones, carrying the What's-new badge). Active tab = tinted pill behind the icon (no top line). Grid columns = number of tabs. The closed sheet must be `visibility:hidden`.
- **Menu / More sheet** ends with a group: "Display" (opens Display sheet) and "Back up your data" (scrolls to the footer backup panel).
- **Home = hub** (`.home2`): eyebrow → display-font headline (never the app name) → search-field button (`.home2__search`, calls openSearch) → Resume/Continue card (`.resume`) → hub tiles / duo cards / swipe row → one What's-new line (`.home2__news`, dot when unseen). No hero band, no duplicate primary buttons.

## Reference implementations to copy from (read, don't modify)
- Starter shell with working code: `/home/claude/skill/assets/starter/` — index.html, js/app.js, and the CSS block starting `/* ---------- Navigation (Dec 2026 refresh` at the end of `css/app.css`. Copy that CSS block into your app's stylesheet (adapt token names if your app's differ).
- Shipped study apps' patch scripts: `/home/claude/wk-dev/tools/refresh/companion_patch.py` (Stahl/DSM) and `kaplan_patch.py` (Kaplan, includes EN/TL string keys, SEARCH_BTN markup, and the `extra` CSS for `.duo`, `.hub--mode`, `.swipe`, `.resume`). Anchors differ per app, so do NOT run them; read them and adapt by hand (grep your app first).
- Live finished example: `/home/claude/wardkit` (Ward Kit 0.4.2: index.html, css, js/app.js).
- The approved mockup for your app is described in your task. Match its order, labels and counts. Counts must come from the app's data at runtime where the app already computes them (e.g. `V.length`), not hardcoded.

## QA (all required before you report)
1. Syntax: `node -e "new Function(require('fs').readFileSync('<each changed js>','utf8'))"`.
2. Serve a copy: `rm -rf /tmp/<port> && mkdir -p /tmp/<port> && cp -r <repo> /tmp/<port>/<Folder> && rm -rf /tmp/<port>/<Folder>/.git && (cd /tmp/<port> && nohup python3 -m http.server <port> >/dev/null 2>&1 &)`.
3. Playwright (python, `from playwright.sync_api import sync_playwright`), viewport 390×844, device_scale_factor 2, both color_scheme light and dark. Collect `pageerror` and console errors (ignore fonts.googleapis / ERR_TUNNEL). Take VIEWPORT screenshots (not full_page) to `/tmp/shots/<Folder>_after_<scheme>_<name>.png` for: home (top), home scrolled to bottom, Display sheet open, search open with a query typed, More sheet open, one inner screen (e.g. a chapter/practice page) showing back works. Also one 1024×768 light screenshot of home. Click sticky top-bar buttons with `page.mouse.click` at their bounding box centre (not locator.click). Hidden radio inputs: `el.evaluate('e=>e.click()')`.
4. Verify behaviours programmatically: back/forward buttons navigate; theme radios change `data-theme`; text size changes; search Cancel closes; More sheet opens and Escape closes; `/` opens search; tab active state follows the route; no JS errors.
5. `python3 /home/claude/skill/scripts/check_sw.py <repo>` must PASS. Then `python3 /home/claude/skill/scripts/check_design.py <repo> --browser` — report its output; fix anything your change caused; note anything pre-existing (compare by stashing your changes only if needed: `git stash` / `git stash pop`). Delete `<repo>/_qa` afterwards.
6. Look at your own screenshots (Read tool) and fix visual faults: clipped text, overlapping elements, sheet peeking above tab bar, unreadable contrast in either theme.

## Report back (under 500 words)
Files changed; new version; what moved where; anything you could not do or decided differently from the mockup and why; QA results (errors list, check_sw, check_design); list of screenshot paths. `git -C <repo> status --short` and `git -C <repo> diff --stat` output.
