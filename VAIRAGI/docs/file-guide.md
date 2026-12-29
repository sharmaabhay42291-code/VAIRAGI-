# File guide

| File | Purpose |
|---|---|
| `index.html` | Application entry point, accessible landmarks and external library links |
| `css/style.css` | Colors, typography, layout, components and desktop styles |
| `css/responsive.css` | Tablet and phone-specific layout changes |
| `js/data.js` | Gwalior directory, demo partner records and illustrative package records |
| `js/app.js` | Navigation, page templates, filters, forms, dashboards and prototype state |
| `js/map.js` | Leaflet map and graceful unavailable-map fallback |
| `js/trips.js` | Browser storage and simple itinerary grouping |
| `docs/` | Product boundaries, source caveats, user flows, map notes and future work |

Page views are rendered in `js/app.js` from the hash route. Data and content should remain in the catalogue where practical rather than being duplicated.
