# Ward Kit dev-tools (not published)

- `serve_origin.sh <wardkit> <mhact>`: local server at http://localhost:8765/wardkit/ with MHact beside it at /MHact/.
- `tests/test_legal.py`: Legal tab at 390 px, light and dark: 10 pocket cards inline, ER filter = 6 situations, restraint page 2 cards, links to MHact #sec13/#mhaPathways/#review, search, storage keys all `wardkit:v1:`.
- `tests/test_scales.py`: PHQ-9 flow (total 13/27 Moderate, item-9 flag, copy text, name-like label rejected, 3 saves → 3 trend rows), AIMS Schooler-Kane flag, saved page.
- `tests/shot_scorepill.py`: screenshot mid-form to check the sticky score pill.
- Env: `WK_BASE` (default http://localhost:8765/wardkit/), `WK_OUT` (screenshots, default /tmp). Needs `pip install playwright` + chromium.
- `assets/wardkit-icon-original.png`: Dr. Navarro's original icon (source for `icons/`).
Passing run: no lines after `ERR []` / `ERRORS` other than fonts.googleapis.com failures (blocked in the sandbox).
