# VAIRAGI prototype overview

## Product

VAIRAGI is a concept for a local companion and travel-experience marketplace. The prototype presents a city-first discovery path: browse Gwalior, save places, create an itinerary, inspect sample partner profiles and submit a browser-local demo booking request.

## Boundaries

The application has no backend, real account authentication, authorization, live partner profiles, actual availability, booking integration, payments, document uploads, messaging, user reviews, live GPS or emergency response. Sample data is deliberately labelled. Do not present this prototype as an operating travel business.

## Architecture

- `index.html` is a lightweight shell and loads shared CSS, data and JavaScript.
- `js/data.js` is the content catalogue for places, demo partners and sample package outlines.
- `js/app.js` provides hash-based routes, page rendering, form handling and browser-local demo state.
- `js/map.js` creates a Leaflet/OSM map when the remote map library is available.
- `js/trips.js` provides simple itinerary grouping and local trip storage.
- `css/style.css` holds shared styles; `css/responsive.css` holds smaller-screen rules.

The data-driven place catalogue is the first step towards city expansion. A production city model should add stable IDs, verified source records, localization, content review and database-backed CRUD.
