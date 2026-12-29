# VAIRAGI

**Your City. Your People. Your Experience.**

A responsive, browser-only travel-platform prototype beginning with Gwalior, Madhya Pradesh. It is built with HTML, CSS and vanilla JavaScript; there is no build step or package install.

## Run it

1. Open this folder in VS Code.
2. Install the **Live Server** extension (or use any static file server).
3. Right-click `index.html` and select **Open with Live Server**.
4. Browse the site at the local address shown by VS Code.

Opening `index.html` directly may work for many pages, but a local server is recommended for consistent map and browser behavior. Leaflet maps and web fonts need an internet connection.

## What works in this prototype

- Responsive single-page navigation for destination directory, place details, trip planner, sample package outlines, partner profiles, role-specific demo views, booking requests, safety, about and contact.
- Gwalior directory with category filters, search, A–Z sorting, favourite places, itinerary selection, place detail views and indicative map markers.
- Trip planner that stores its temporary state in the browser and builds a simple day-by-day outline.
- Traveller, partner and admin demonstration roles and separate dashboard views.
- Browser-only booking status transitions and partner approval simulation.
- Admin demo forms for adding/removing local-only places.
- Local OpenStreetMap basemap through Leaflet; a graceful fallback message appears if the map library does not load.

## Demo-only limitations

This is **not** a live travel, booking, identity-verification, payment or support service. Demo login asks for no password and is not secure authentication. Browser data is not private, backed up, or shared across devices. Sample partner profiles, statuses, package prices and booking records are illustrative; there are no real partners, user reviews, availability, accepted requests or payments. The admin role is selected in client-side UI and has no access control.

Never enter passwords, payment information, identity documents, or other sensitive information. Do not rely on the prototype for trip confirmations, partner screening, refunds, emergency response or vehicle/legal checks.

## Project structure

```text
VAIRAGI/
├── index.html              Main application shell
├── css/
│   ├── style.css           Design system and desktop styles
│   └── responsive.css      Tablet and mobile layouts
├── assets/
│   └── images/             Locally stored Commons photos with attribution
├── js/
│   ├── app.js              Rendering, navigation, demo forms and state
│   ├── data.js             Gwalior places, sample partners and packages
│   ├── map.js              Leaflet map with OpenStreetMap tiles
│   └── trips.js            Browser trip state and itinerary helper
├── docs/                   Project and contributor guidance
└── .gitignore
```

## Beginner guide

- **Edit page copy:** `js/app.js` contains the homepage, page templates and user-facing labels. Search for the displayed text and edit it carefully.
- **Replace/add imagery:** place records in `js/data.js` accept an `image` path and optional `imageCredit`. The included Wikimedia Commons photos and attribution details are in `docs/gwalior-directory-sources.md`; local files are in `assets/images/`. Other records intentionally use designed graphic placeholders rather than unrelated photos. Use appropriately licensed images and record attribution before publishing.
- **Add a city or place:** add a record to `window.VAIRAGI.places` in `js/data.js` following the existing object shape. Use reliable sources for facts and coordinates; leave unknown values clearly marked. Do not use fabricated coordinates. Add city-specific configuration before expanding beyond Gwalior.
- **Add a demo partner:** add a clearly identified sample object to `window.VAIRAGI.partners`. Never imply the sample person is real or verified.
- **Change sample package prices:** edit `price` in the package records in `js/data.js`. They are UI examples, not real quotes.
- **Test a demo booking:** open `#/login?role=traveller`, enter a demo name/email, plan a trip, choose a sample companion and request a demo booking. Open `#/login?role=partner` in the same browser and inspect the partner dashboard. A request appears for a partner only if associated with that exact partner profile. Admin demo view is `#/login?role=admin`.
- **Reset demo state:** clear this site's local storage and session storage in browser developer tools.

## Backend required for production

Before real users or travel services: implement a server-side API and database (for example Node.js/Express with MongoDB), secure authentication and role-based authorization, input validation, data isolation, partner verification workflow and secure document handling, moderation and verified booking reviews, real availability, auditable booking lifecycle, payment provider integration, cancellation/refund policy and support operations, privacy/retention controls, consent-based location services, and checks for transport permissions/insurance. Admin actions must be enforced on the server, not just hidden in the UI.

## External services and information

- **Leaflet + OpenStreetMap:** third-party CDN and tile service; internet required. Observe OpenStreetMap attribution and tile-use policies. No routing/ETA service is configured.
- **Fonts and homepage image:** Google Fonts and Unsplash are remote resources. Replace or self-host with properly licensed assets for production.
- **Directions:** opens a Google Maps search; it does not calculate a verified route inside the app.
- **Tourism facts:** current opening hours, admissions, accessibility, exact entrance coordinates, distance and current availability still need reliable source-by-source verification. The UI explicitly avoids claiming unknown visitor details.

## Quality and accessibility

Semantic landmarks, labelled controls, keyboard-operable buttons/forms, responsive layouts, reduced-motion support and text alternatives are included. This prototype has no automated test suite or build pipeline.
