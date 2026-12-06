# Maintaining this project

Read this before changing anything. It records how the site is built, the decisions already made, and what must not change by accident.

## On opening the repo

```
npm ci            # package-lock.json is committed; CI uses npm ci with the npm cache (locked state)
npm run build     # runs the data check, then the Vite build
```

The first `npm ci` also runs `prepare`, which points git at `.githooks/`. The pre-commit hook blocks a commit if the lockfile is missing, if data fails `npm run validate`, or if the secret scan finds anything.

## What you must not do here

- Don't enable GitHub Pages, change repository settings, or add secrets. Those are done by the owner in GitHub's settings.
- Don't publish names of people killed or injured, photos, licence plates, or exact addresses beyond the block.
- Don't copy text from news articles into summaries. Link to them.
- Don't force-push `main` or rewrite published history.

## Commits

- Run `bash .githooks/secret-scan.sh` before every commit and `bash .githooks/secret-scan.sh --all` before the first push from a new clone. Never use `--no-verify` or `git add -f`.
- Commit and pull-request text describes the change only: what and why. No tool or session credits, no links to sessions, no personal identifiers.
- Commits are authored with the owner's GitHub no-reply address.
- There are no secrets in this project. Everything is public data.

## Architecture

| Folder | What belongs there |
|---|---|
| `public/data/` | All content: `incidents.json`, `meta.json`, `official-stats.json`, `countermeasures.json`, `case-studies.json`, `corridors.json`, `roads.geojson`, `boundary.geojson`. Served as-is and fetched at runtime. |
| `data/geo/` | Compact City of New Westminster open data (intersections, street blocks, neighbourhoods) used only by the scripts. |
| `scripts/` | `validate-data.mjs` (runs before every build and commit) and `geocode.mjs` (fills coordinates, road owner, neighbourhood). No dependencies, no network. |
| `src/lib/` | Pure logic: `enrich.js` (computed fields), `light.js` (daylight/twilight/dark from suncalc), `stats.js`, `findings.js` (chart titles written from numbers), `countermeasures.js` (rule matching), `filters.js`, `format.js`, `time.js`, `geo.js`, `csv.js`. |
| `src/hooks/` | Data loading, hash routing, filters in the URL, timeline playback, media queries, last-visit marker. |
| `src/components/` | One component per file, grouped by area, each area with one CSS module. |
| `src/pages/` | One file per route: map, data, solutions, corridors, act, about. |
| `icon-design/` | `make_icons.py`, the icon generator. Output goes to `public/icons/`. |

Routes are hash-based (`#/map/i/<id>`, `#/corridors/mcbride`, `#/map?groups=foot&dark=1`) so GitHub Pages needs no 404 trick and every view can be shared.

## Intentional decisions (don't revert without asking)

- **English, left-to-right.** The audience is New Westminster residents and council.
- **No database, no login.** Data lives in the repo so every change has a public history and corrections are pull requests.
- **Computed fields are never stored**: light condition, matched countermeasures, year/month, display offsets. They are derived in `src/lib/enrich.js`.
- **Chart titles are generated from the numbers** (`src/lib/findings.js`) so a title never claims more than the data shows. Use exact counts ("Four of the seven ...") rather than vague shares.
- **Display offsets**: crashes at the same spot are spread a few metres apart on the map (`spreadDuplicates`) so each can be tapped. Stored coordinates are unchanged.
- **Corridor matching** uses the location text: "X at Y" counts for both roads, "X between Y and Z" only for X.
- **MapLibre is lazy-loaded** (it is about 1 MB) and its worker URL is set explicitly (`setWorkerUrl`), which MapLibre 6 requires with Vite.
- **`.wrap > .canvas` selector** in `map.module.css` exists to beat `.maplibregl-map { position: relative }`. Without it the map has zero height.
- **Basemap fallback**: if OpenFreeMap can't be reached, the map switches to a plain background so crashes still show.
- **ICBC location layer** is optional. `meta.json` has `"icbcLocations": false`; set it to `true` only after adding `public/data/icbc-locations.json` (a GeoJSON FeatureCollection of points with a numeric `count` property). ICBC yearly totals in `official-stats.json` are always shown.
- **Geocoding runs locally** from city open data; there is no geocoding workflow and no external geocoder.
- **No names**, ever. `validate-data.mjs` rejects a `name` field on any person.

## Visual system

Palette (the materials of the street):

| Token | Value | Use |
|---|---|---|
| `--concrete` | #ECEDEB | Page ground |
| `--asphalt` | #22262A | Text, dark bands, primary buttons |
| `--paint` | #FFFFFF | Surfaces, crosswalk bars, text on asphalt |
| `--stop` | #C8102E | Fatal only. Text-safe on paint and concrete |
| `--caution` | #F2A900 | Serious injury only. Text only on asphalt; on light grounds, fills with an asphalt outline |
| `--crossing` | #CDE03A | Solutions and focus rings. On asphalt only |
| `--kerb` | #5E656C | Secondary text on light grounds |
| `--kerb-light` | #C9CDD1 | Secondary text on asphalt |
| `--line` | #D3D6D4 | Hairlines |
| `--river` | #B9CBD3 | Map water, decorative |

Type: Overpass 400/600/700/900 for everything; Overpass Mono 400/700 for numbers, dates and times. Bundled with `@fontsource`. Scale: 12 / 14 / 16 / 20 / 28 / display clamp(32–56).
Spacing: 4 / 8 / 12 / 16 / 24 / 32 / 48 / 72. Radius: 4px everywhere; the phone bottom sheet's top corners are 12px. Elevation: `--e1` for map controls, `--e2` for the incident window and sheet.
Motion: `--ease-out` for entering, `--ease-drawer` for the sheet. Popup 180ms, sheet 320ms, map fly-to 600ms. The one orchestrated moment is the crosswalk bars rising on first load: one stop-red bar per person killed, one caution-yellow bar per person seriously injured. Reduced motion removes movement.
Markers: fatal = 14px stop-red circle with a white ring; serious = 11px amber circle with an asphalt ring. Size carries severity as well as colour.

## App icons

A crosswalk on asphalt with one bar in stop red: the site's signature motif (one bar per person). Generated by `icon-design/make_icons.py` at 8x and downscaled. Full set in `public/icons/`: 192, 512, 512 maskable (content inside the safe zone), apple-touch 180, favicon 32 (three thicker bars for legibility). Checked at full size, through a circular mask, and at 96/48/32px.

## PWA install identity

- `id`: `/not-an-accident/app` (deliberately different from `start_url`)
- `start_url` and `scope`: `/not-an-accident/`
- Cache names are prefixed `not-an-accident-` (the github.io origin is shared with other apps). Storage key: `not-an-accident:lastVisit`.
- Data files are network-first, so weekly updates appear without a new build of the app shell.
- If someone sees "already installed" with no app: change `id`, remove the old shortcut, then use Chrome's ⋮ → Install app.

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | Local dev server |
| `npm run build` | Data check, then production build to `dist/` |
| `npm run preview` | Serve the build |
| `npm run validate` | Check every data file |
| `npm run geocode` | Fill coordinates, road owner, neighbourhood |

## Deployment

Every push to `main` runs `.github/workflows/deploy.yml`, which builds and deploys to GitHub Pages. Pull requests run `validate-pr.yml`. The one-time setup is GitHub → Settings → Pages → Source: **GitHub Actions**.

A weekly scheduled run follows `docs/UPDATE_PLAYBOOK.md` to add new crashes.
