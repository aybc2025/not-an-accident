# Not An Accident: New West

A public record of every reported crash in New Westminster, BC, that killed someone or left them seriously injured, since 2015. It maps each crash with its sources, shows what the pattern says, and sets out the measures that have cut road deaths elsewhere.

Live site: https://aybc2025.github.io/not-an-accident/

## What's here

- **Map** of fatal and serious-injury crashes, with filters, a timeline you can play, and a details window for every crash with links to its sources.
- **Timeline**: every crash as a full record on a vertical line, newest first, grouped by year, with a link to each one.
- **Data**: charts on who is hurt, when, where and by what, each titled with its finding.
- **What works**: countermeasures ranked by the strength of the evidence, each matched to the local crashes it addresses, and cities that have reached or approached zero.
- **Roads**: the corridors where crashes repeat.
- **Act**: how to reach council, with a draft letter filled in from the data.
- **About the data**: inclusion rules, method, downloads and the change log.

## Data

All data is in `public/data/` and is checked by `npm run validate` before every build and commit. See [docs/MAINTAINING.md](docs/MAINTAINING.md) for the record format and [docs/UPDATE_PLAYBOOK.md](docs/UPDATE_PLAYBOOK.md) for how new crashes are added.

Corrections are welcome: open an issue with the record's id and a source.

## Run it

```
npm install
npm run dev       # local preview
npm run build     # checks the data, then builds to dist/
```

Street data © City of New Westminster Open Data. Basemap © OpenFreeMap, OpenMapTiles, OpenStreetMap contributors.
