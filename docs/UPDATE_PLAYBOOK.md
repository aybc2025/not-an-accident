# Weekly update playbook

This is the procedure for the weekly check. Follow it exactly. It is written so that anyone, or any automated run, can do it the same way.

## 1. Set up

```
npm ci
```

Read `public/data/meta.json` and note `lastChecked`. Search from 3 days before that date to today, so nothing at the boundary is missed.

## 2. Search for new crashes

Run all of these searches and open every result that might be in New Westminster, BC:

- New Westminster Police media releases: `site:nwpolice.org collision`, `site:nwpolice.org pedestrian`, and the release list at https://www.nwpolice.org/news-media/media-releases/
- `New Westminster fatal collision`, `New Westminster pedestrian struck`, `New Westminster cyclist struck`, `New Westminster motorcyclist crash`, `New Westminster serious injuries crash`, `New Westminster hit and run`
- Local outlets: New West Record, Freshet News, Indo-Canadian Voice, Burnaby Now; regional: CTV, Global, CBC, CityNews.

Also search for **follow-ups on existing records** from the last 12 months: charges, sentencing, coroner findings, a seriously injured person who later died, or the victim's mode or vehicle being released (several records say "not yet reported").

Ignore: crashes outside city limits (Pattullo Bridge crashes on the Surrey side, Burnaby, Coquitlam), crashes with only minor injuries, train or SkyTrain incidents, workplace incidents in private yards, and crashes with no motor vehicle.

## 3. Decide what qualifies

A crash qualifies when a source says someone **died**, or was **seriously, critically or life-threateningly injured**, in a crash involving a motor vehicle inside New Westminster (including Queensborough). Crashes on the Burnaby boundary (10th Avenue, 20th Street) are included with `"border": true` on the location.

Check that it is not already in `public/data/incidents.json` (same date and place).

## 4. Publishing rule

- **Publish directly** when the crash is confirmed by a New Westminster Police release, or by two independent news outlets.
- **Otherwise open a pull request** on a branch named `data/<date>-<place>` and say in the run summary what is uncertain.
- Never publish a record without at least one source link.

## 5. Write the record

Add an object to `incidents` in `public/data/incidents.json`, following the existing records exactly:

- `id`: `YYYY-MM-DD-short-place`, lowercase. Use `YYYY-MM-place` if only the month is known.
- `date`, `time` (24h `HH:MM`, or `null`), `timeApprox`, `datePrecision` (`day` or `month`).
- `title`: one plain sentence, under 80 characters, saying who was hurt and where. Use "crash" or "collision", never "accident".
- `severity`: `fatal` if anyone died, otherwise `serious`.
- `location.text`: the place as the source gives it, e.g. "McBride Boulevard at 8th Avenue".
- `location.geocode`: one of
  - `{ "type": "intersection", "streets": ["MCBRIDE BLVD", "EIGHTH AVE"] }` (names as in `data/geo/intersections.json`: uppercase, numbered streets spelled out, `E` prefix for east streets)
  - `{ "type": "block", "street": "McBride Blvd", "block": "300" }`
  - `{ "type": "between", "streets": [["A", "B"], ["A", "C"]] }`
- `people`: one entry per person killed or seriously injured, with `mode` (`walking`, `skateboard`, `cycling`, `motorcycle`, `vehicle`, `unknown`), `role`, `outcome` (`killed` or `serious`), `ageGroup` (a band such as `50-59`, `senior`, `adult`, or `null`), `gender` as reported or `null`. **Never add names**, even if published.
- `vehicles`: from `car`, `suv-pickup`, `van`, `bus`, `commercial-truck`, `semi`, `motorcycle`, `unknown`.
- `circumstances`: `singleVehicle`, `hitAndRun`, and `parkingLot` or `policePursuit` where relevant; `null` when not reported.
- `summary`: two or three sentences **in your own words**. Do not copy sentences from articles. No speculation about fault.
- `sources`: every source found, each with `outlet`, `title`, `url` (https), `published`, `type` (`police`, `news`, `city`, `court`, `coroner`).
- `followUps`: `[]`, or later events with a date, text and source URL.
- `review`: `{ "status": "verified", "addedBy": "scheduled-task", "addedOn": "<today>", "checkedOn": "<today>" }`. Use `"status": "needs-review"` in a pull request.

For an update to an existing record, change only the fields the new source supports, add the source, and update `review.checkedOn`.

## 6. Fill in locations and check

```
npm run geocode      # adds coordinates, road owner and neighbourhood from city data (no network needed)
npm run validate     # must pass
npm run build        # must pass
```

If geocoding can't find an intersection, look up the right spelling in `data/geo/intersections.json`.

## 7. Update meta.json

- Set `lastChecked` to today. Set `lastChanged` to today only if a record was added or changed.
- Add one line to `changelog`: what was added or updated, e.g. "Added: pedestrian killed at McBride Boulevard and 8th Avenue." If nothing changed: "Checked police releases and news; no new crashes."

## 8. Commit and push

- Run `bash .githooks/secret-scan.sh` before committing.
- Commit message: `data: add <short description>` or `data: weekly check, no new crashes`. Describe the change only.
- Push to `main` (direct publish) or to the `data/...` branch and open a pull request.
- Pushing to `main` deploys the site automatically.

## 9. Report

End with a short summary: records added, records updated, anything sent for review, and anything that looked relevant but didn't qualify.
