# tools/ (dev-tools only, never on main)

`isaymotion-app-design.skill` — the app-design skill as updated 15 Dec 2026 (Dec 2026 navigation standard, components.md §0). If her saved skill is older, unzip this to read `references/components.md` §0 and `assets/starter/`.

`refresh/` — scripts used for the Dec 2026 navigation refresh. They hard-code `/home/claude/...` paths; keep that layout or edit the constants at the top.
- `patch_shell.py <wardkit>/js/app.js` — Ward Kit 0.4.1 JS changes (already applied; reference only).
- `patch_starter.py <starter> <wardkit>` — the same for the skill starter (needs `patch_shell.py` at /home/claude/).
- `kaplan_patch.py <repo>` — Kaplan 90.7.0 (index, strings, app.js shell + hub home + #/chapters, CSS). Reads the starter CSS from /home/claude/skill/assets/starter/css/app.css.
- `companion_patch.py <repo> stahl|dsm` — Stahl 34.5.0 / DSM-5-TR 60.5.0. Reads kaplan_patch.py for shared snippets.
  All patch scripts assert exact anchors and are NOT idempotent: run once on a clean checkout (`git checkout -- .` first).
- `shots_wardkit.py`, `shots_app.py <AppFolder> [query]`, `shots_scroll.py <AppFolder> <port>` — Playwright phone screenshots (390x844) to /tmp/shots; serve apps first with `cd /tmp/o2 && python3 -m http.server 8767` (each app copied to /tmp/o2/<AppFolder>, without .git). Ward Kit uses serve_origin.sh on port 8765.
- `canvas_gen.py` — generated the Kaplan/Stahl/DSM mockup boards on the design canvas (blob ids are canvas-specific).
