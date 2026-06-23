# School Zoeker Vlaanderen

An interactive map to explore, filter, and compare all primary schools (basisscholen) in Flanders, Belgium. Built for parents, educators, and anyone looking for the right school.

## Features

- **Interactive map** with clustered markers, color-coded by school type and teaching methodology
- **Advanced filters** — by category (kleuter/lager/buitengewoon), teaching method (Freinet, Montessori, Steiner, Jenaplan, Dalton, ervaringsgericht), network (GO!, VGO, OGO), province, educational board, and school community
- **Proximity search** — geocode any address and filter schools within a configurable radius (5–30 km)
- **School comparison** — side-by-side table of multiple schools
- **Shortlist** — save schools for later review (persisted in localStorage)
- **School details** — contact info, teaching methodology description, board/community names, CLB, registration status, and distances to your saved locations

## Data

Source: `vestigingsplaatsen-van-basisscholen.csv` — the official Flemish open dataset of all primary school facilities from [onderwijs.vlaanderen.be](https://onderwijs.vlaanderen.be).

Institution names (boards, school communities, CLBs) are resolved from [data-onderwijs.vlaanderen.be](https://data-onderwijs.vlaanderen.be) and cached in `public/institutions.json`.

Geocoding uses the free [Nominatim](https://nominatim.org/) API (OpenStreetMap). No API key required.

## Stack

- [Next.js](https://nextjs.org/) 16 (App Router) + React 19 + TypeScript
- [Leaflet](https://leafletjs.com/) / [React-Leaflet](https://react-leaflet.js.org/) for the map
- [Tailwind CSS](https://tailwindcss.com/) 4 for styling
- [proj4](https://github.com/proj4js/proj4js) for Lambert72 → WGS84 coordinate conversion
- [PapaParse](https://www.papaparse.com/) for CSV parsing

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

The `public/schools.json` file is pre-built and committed. To regenerate it from the source CSV:

```bash
node scripts/build-schools.mjs
```

## Build

```bash
npm run build
npm run start
```

The build step automatically regenerates `public/schools.json` from the CSV before running `next build`.

## Deploy to Vercel

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/blip456/school-zoeker-vlaanderen)

Or manually:

1. Push this repository to GitHub.
2. Import the project in the [Vercel dashboard](https://vercel.com/new).
3. Vercel auto-detects Next.js — no extra configuration needed.
4. Click **Deploy**. No environment variables are required.

The build command (`node scripts/build-schools.mjs && next build`) runs automatically on every deploy and regenerates the school data from the bundled CSV.

## Updating Institution Names

Institution names are resolved once and cached. To refresh them (e.g. after a new school year):

```bash
npm run fetch-institutions
```

This calls `data-onderwijs.vlaanderen.be` in batches and writes a new `public/institutions.json`. Commit the result.

## Project Structure

```
app/
  api/           # API routes (geocode, geocode-suggest, schools)
  page.tsx       # Main app entry point
  layout.tsx     # Root layout
components/      # React components (map, filters, list, detail, compare)
lib/             # Types, utilities, hooks
public/
  schools.json          # Pre-built school data (generated at build time)
  institutions.json     # Institution name lookup cache
  vestigingsplaatsen-van-basisscholen.csv  # Source data
scripts/
  build-schools.mjs     # CSV → schools.json pre-build
  fetch-institutions.mjs  # Resolve institution names
```
