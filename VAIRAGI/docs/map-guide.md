# Map guide

The Gwalior directory map is created by `js/map.js` using Leaflet 1.9.4 and OpenStreetMap tiles. The catalogue's numeric latitude/longitude values are indicative pins only; they are not verified entrances. A marker popup repeats this caveat. Marker click reports the selected place, and the place detail offers a Google Maps search link.

No routing engine, distance calculation, ETA, live user location or partner tracking is configured. Do not infer a road route or live position from the displayed markers. If Leaflet or the tile service is unavailable, the UI shows a fallback; the directory remains usable.

Before production, review OpenStreetMap tile usage policies, select an appropriate hosted tile service if needed, validate each place coordinate and add a trusted routing provider only after cost, privacy and availability review.
