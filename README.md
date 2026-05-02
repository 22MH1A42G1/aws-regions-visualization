# AWS Globe App (React + Three.js)

Modern interactive AWS infrastructure visualizer with:
- 3D Earth (Three.js via React Three Fiber)
- OrbitControls zoom/rotate/pan
- Search (region / coordinates + optional OpenCage geocoding)
- Click-to-select location on globe or 2D map
- Nearby AWS region highlighting with animated markers
- Region metadata sidebar and deterministic service health badges
- 2D map mode and 3D globe mode
- Toggle controls (regions, AZs, arcs, clouds, auto rotate)
- Built-in browser test runner (`?runTests=1`)

## Project structure

```text
src/
  components/
    EarthScene.jsx
    FlatMapView.jsx
    SearchBar.jsx
    ControlPanel.jsx
    RegionSidebar.jsx
    StatsHud.jsx
  data/
    awsRegions.json
  utils/
    geo.js
    geocode.js
    services.js
    testRunner.js
  App.jsx
  main.jsx
  index.css
```

## Run locally

```bash
npm install
npm run dev
```

Build production:

```bash
npm run build
npm run preview
```

## Optional geocoding key

Create `.env` from `.env.example` and add:

```bash
VITE_OPENCAGE_API_KEY=your_key_here
```

Without API key, local search still supports AWS regions and `lat,lon` input.

## Test runner

Open the app with `?runTests=1`:

```text
http://localhost:5173/?runTests=1
```

Test report appears in browser console.

## Notes

- Region data uses static JSON (`src/data/awsRegions.json`) and can be extended.
- Service availability badges are deterministic demo values.
- Arcs currently render from nearest region to neighboring nearest regions for visual connectivity.
