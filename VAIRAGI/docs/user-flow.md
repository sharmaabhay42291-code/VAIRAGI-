# User flows

## Traveller demo

1. Explore Gwalior and search/filter the directory.
2. Open a place to read its notes or save it.
3. Open the planner, choose stops and set date, days, group size and mode.
4. Review the simple itinerary outline and browse sample packages or companion profiles.
5. A companion request creates a local demo record with status `Requested`; no external party is contacted.
6. Traveller dashboard shows browser-local records and saved places.

## Partner demo

1. Choose partner at the demo sign-in/sign-up screen.
2. A new profile is stored locally with `Pending review` status and is not shown in the public directory.
3. Existing sample profiles are marked as sample and use simulated approval states.
4. Partner and admin status buttons only change this browser's demo data.

## Admin demo

Select Admin demo at `#/login?role=admin`. Directory additions, partner status edits and request views are client-side only. This is not a security boundary and must not be used to manage production data.

## Browser storage

Demo state uses localStorage keys prefixed `vairagi.` and the temporary planner uses sessionStorage. Clear site data in developer tools to reset it. Do not store sensitive information.
