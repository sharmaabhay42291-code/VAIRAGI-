(function () {
  "use strict";
  var app = window.VAIRAGI;
  var main = document.getElementById("main-content");
  var header = document.getElementById("site-header");
  var footer = document.getElementById("site-footer");
  var selected = [];
  var toastTimer;

  function esc(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (c) {
      return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];
    });
  }
  function getUser() {
    try { return JSON.parse(localStorage.getItem("vairagi.user") || "null"); } catch (error) { return null; }
  }
  function setUser(user) { localStorage.setItem("vairagi.user", JSON.stringify(user)); }
  function notify(message) {
    var node = document.getElementById("toast");
    node.textContent = message;
    node.classList.add("visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { node.classList.remove("visible"); }, 3000);
  }
  function go(path) { location.hash = "#/" + path.replace(/^\/+/, ""); }
  function routeInfo() {
    var raw = location.hash.replace(/^#\/?/, "");
    var parts = raw.split("?");
    return {path:parts[0] || "", query:new URLSearchParams(parts[1] || "")};
  }
  function places() {
    var extra = [];
    try { extra = JSON.parse(localStorage.getItem("vairagi.extraPlaces") || "[]"); } catch (error) {}
    var hidden = [];
    try { hidden = JSON.parse(localStorage.getItem("vairagi.hiddenPlaces") || "[]"); } catch (error) {}
    return app.places.concat(extra).filter(function (p) { return hidden.indexOf(p.id) < 0; });
  }
  function placeById(id) { return places().find(function (p) { return p.id === id; }); }
  function partnerOverrides() {
    try { return JSON.parse(localStorage.getItem("vairagi.partnerStatus") || "{}"); } catch (error) { return {}; }
  }
  function allPartners() {
    var overrides = partnerOverrides();
    var extra = [];
    try { extra = JSON.parse(localStorage.getItem("vairagi.extraPartners") || "[]"); } catch (error) {}
    return app.partners.concat(extra).map(function (p) {
      return Object.assign({}, p, {status:overrides[p.id] || p.status});
    });
  }
  function bookings() { return app.getTrips(); }
  function setBookings(list) { app.saveTrips(list); }
  function categoryIcon(category) {
    var icons = {"Forts and Heritage":"✦","Museums":"◫","Temples":"⌂","Nature":"◌","Shopping":"⌘","Food":"✳","Hidden Gems":"✧","Nearby Day Trips":"↗","Family Friendly":"♡"};
    return icons[category] || "✦";
  }
  function placeCard(place, compact) {
    var saved = [];
    try { saved = JSON.parse(localStorage.getItem("vairagi.favourites") || "[]"); } catch (error) {}
    var fav = saved.indexOf(place.id) >= 0;
    return '<article class="place-card ' + (compact ? "compact" : "") + '">' +
      '<div class="place-art art-' + esc(place.category.toLowerCase().replace(/[^a-z]+/g,"-")) + '">' +
      (place.image ? '<img class="place-image" src="' + esc(place.image) + '" alt="' + esc(place.name) + '" loading="lazy" onerror="this.remove()">' : '') +
      '<span class="art-symbol" aria-hidden="true">' + categoryIcon(place.category) + '</span>' +
      '<span class="art-label">Gwalior · ' + esc(place.area) + '</span>' + (place.imageCredit ? '<span class="image-credit">Photo: ' + esc(place.imageCredit) + '</span>' : '') +
      '<button class="save-place ' + (fav ? "saved" : "") + '" data-action="favourite" data-id="' + esc(place.id) + '" aria-label="' + (fav ? "Remove from" : "Add to") + ' favourites">' + (fav ? "♥" : "♡") + '</button></div>' +
      '<div class="place-copy"><div class="eyebrow">' + esc(place.category) + '</div><h3><a href="#/place/' + encodeURIComponent(place.id) + '">' + esc(place.name) + '</a></h3>' +
      '<p>' + esc(place.summary) + '</p><div class="card-bottom"><span>◷ ' + esc(place.duration) + '</span><a class="text-link" href="#/place/' + encodeURIComponent(place.id) + '">Explore <span aria-hidden="true">↗</span></a></div></div></article>';
  }
  function partnerCard(partner) {
    var demoTag = partner.isDemo ? '<span class="pill muted">Demo profile</span>' : "";
    return '<article class="partner-card"><div class="avatar">' + esc(partner.name.split(" ").map(function (n) { return n[0]; }).slice(0,2).join("")) + '</div><div class="partner-card-copy">' +
      '<div class="card-title-row"><h3><a href="#/partner/' + encodeURIComponent(partner.id) + '">' + esc(partner.name) + '</a></h3>' + demoTag + '</div>' +
      '<p class="muted-text">⌖ ' + esc(partner.city) + ' · ' + esc(partner.experience) + '</p><p>' + esc(partner.intro) + '</p>' +
      '<div class="tag-row">' + partner.languages.map(function (l) { return '<span class="tag">' + esc(l) + '</span>'; }).join("") + '</div>' +
      '<div class="partner-foot"><span>From <strong>₹' + Number(partner.rate).toLocaleString("en-IN") + '</strong> / day <small>demo price</small></span><a class="button button-outline button-small" href="#/partner/' + encodeURIComponent(partner.id) + '">View profile</a></div></div></article>';
  }
  function pageHero(kicker, title, copy, extra) {
    return '<section class="page-hero"><div class="container"><p class="eyebrow">' + esc(kicker) + '</p><h1>' + title + '</h1><p class="lead">' + copy + '</p>' + (extra || "") + '</div></section>';
  }
  function shell() {
    var user = getUser();
    header.innerHTML = '<div class="container nav-wrap"><a class="brand" href="#/" aria-label="VAIRAGI home"><span class="brand-mark">V</span><span>VAIRAGI<small>Your City. Your People. Your Experience.</small></span></a>' +
      '<button class="menu-toggle" data-action="menu" aria-expanded="false" aria-label="Open navigation">☰</button><nav class="main-nav" id="main-nav">' +
      '<a href="#/explore">Explore Gwalior</a><a href="#/planner">Plan a trip</a><a href="#/partners">Local companions</a><a href="#/safety">Safety</a></nav>' +
      '<div class="nav-actions">' + (user ? '<a class="button button-quiet button-small" href="#/dashboard">My account</a><button class="button button-outline button-small" data-action="logout">Log out</button>' : '<a class="button button-quiet button-small" href="#/login?role=traveller">Log in</a><a class="button button-dark button-small" href="#/signup?role=traveller">Get started <span aria-hidden="true">↗</span></a>') + '</div></div>';
    footer.innerHTML = '<div class="container footer-grid"><div><a class="brand brand-footer" href="#/"><span class="brand-mark">V</span><span>VAIRAGI<small>Your City. Your People. Your Experience.</small></span></a><p class="footer-note">Don’t just visit a city. Experience it with a local.</p></div>' +
      '<div><h3>Explore</h3><a href="#/explore">Gwalior directory</a><a href="#/planner">Trip planner</a><a href="#/partners">Meet local companions</a></div>' +
      '<div><h3>About</h3><a href="#/about">Our story</a><a href="#/safety">Safety &amp; trust</a><a href="#/contact">Contact</a></div>' +
      '<div><h3>Join VAIRAGI</h3><a href="#/signup?role=partner">Become a partner</a><a href="#/login?role=admin">Admin demo</a><p class="footer-small">Prototype · Demo data · Not a live booking service</p></div></div><div class="container footer-legal"><span>© 2026 VAIRAGI prototype</span><span>Prices, profiles and booking actions are illustrative only.</span></div>';
  }

  function home() {
    return '<section class="hero"><div class="hero-shade"></div><div class="container hero-content"><p class="eyebrow light-eyebrow"><span class="eyebrow-dot"></span> START SOMEWHERE REAL · GWALIOR, INDIA</p>' +
      '<h1>Don’t just visit a city.<br><em>Experience it with a local.</em></h1><p class="hero-copy">Meet the people who know the lanes, stories and flavours that make a place feel like yours.</p>' +
      '<form class="hero-search" data-form="search"><label class="sr-only" for="hero-destination">Destination</label><span class="search-pin">⌖</span><input id="hero-destination" name="destination" value="Gwalior, Madhya Pradesh" aria-label="Destination"><button class="button button-gold">Explore Gwalior <span aria-hidden="true">↗</span></button></form>' +
      '<div class="hero-links"><a href="#/planner">Plan your trip <span>↗</span></a><a href="#/partners">Find your Vairagi <span>↗</span></a></div></div><div class="hero-caption">Gwalior Fort · Photo: <a href="https://commons.wikimedia.org/wiki/File:Gwalior_Fort_front.jpg" target="_blank" rel="noopener noreferrer">Anuppyr007</a> · CC BY-SA 4.0</div></section>' +
      '<section class="trust-strip"><div class="container trust-inner"><span>LOCAL KNOWLEDGE</span><i></i><span>THOUGHTFUL ITINERARIES</span><i></i><span>PEOPLE-FIRST TRAVEL</span><i></i><span>STARTING IN GWALIOR</span></div></section>' +
      '<section class="section container"><div class="section-heading"><div><p class="eyebrow">THE CITY, OPENED UP</p><h2>Start with Gwalior</h2><p class="section-intro">A city of hilltop fortresses, music, markets and stories worth slowing down for.</p></div><a class="text-link" href="#/explore">Explore the city <span>↗</span></a></div><div class="featured-grid">' + ["gwalior-fort","jai-vilas-palace","sas-bahu-temples"].map(function (id) { return placeCard(placeById(id), true); }).join("") + '</div></section>' +
      '<section class="dark-section"><div class="container split-section"><div><p class="eyebrow light-eyebrow">MORE THAN A GUIDE</p><h2>Good trips are made<br>of good connections.</h2><p>VAIRAGI helps you shape a thoughtful day and request a local companion who can bring the city to life. Start with a plan, then make it your own.</p><a class="button button-gold" href="#/planner">Build your Gwalior trip <span>↗</span></a></div><div class="feature-list"><div><span>01</span><p><strong>Find your places</strong><small>Explore heritage, food, markets and day trips.</small></p></div><div><span>02</span><p><strong>Make a day of it</strong><small>Organise stops into a flexible itinerary.</small></p></div><div><span>03</span><p><strong>Meet a local</strong><small>Browse sample profiles or request an eligible companion.</small></p></div></div></div></section>' +
      '<section class="section container"><div class="section-heading"><div><p class="eyebrow">MAKE IT YOURS</p><h2>Choose your kind of Gwalior</h2></div><a class="text-link" href="#/planner">Open trip planner ↗</a></div><div class="experience-grid">' +
      '<a href="#/explore?category=Forts%20and%20Heritage" class="experience-tile tile-heritage"><span>01 / HISTORY</span><h3>Walk through<br>the ages</h3><b>Explore heritage ↗</b></a><a href="#/explore?category=Food" class="experience-tile tile-food"><span>02 / FLAVOUR</span><h3>Follow the<br>local appetite</h3><b>Explore food ↗</b></a><a href="#/explore?category=Nearby%20Day%20Trips" class="experience-tile tile-daytrip"><span>03 / BEYOND</span><h3>Take the<br>long way out</h3><b>Find day trips ↗</b></a></div></section>' +
      '<section class="partner-cta"><div class="container partner-cta-inner"><div><p class="eyebrow">KNOW THIS CITY BY HEART?</p><h2>Your city has a story.<br>You could be the one to tell it.</h2></div><a href="#/signup?role=partner" class="button button-light">Become a Vairagi Partner <span>↗</span></a></div></section>' +
      '<section class="section container"><div class="section-heading"><div><p class="eyebrow">BEFORE YOU GO</p><h2>Plan with a little more confidence</h2><p class="section-intro">Visitor details can change. Use this prototype to organise ideas, then confirm access, hours and transport locally.</p></div></div><div class="note-grid"><div><span class="note-icon">↗</span><h3>Places, in one view</h3><p>Browse a broad, searchable directory, including sites outside the city.</p></div><div><span class="note-icon">⌖</span><h3>Map, with context</h3><p>OpenStreetMap helps orient you. Pins are indicative and not surveyed entry points.</p></div><div><span class="note-icon">♡</span><h3>People, not promises</h3><p>Partner profiles and bookings here are demonstration data, not live services.</p></div></div></section>';
  }

  function explore(query) {
    var category = query.get("category") || "All Places";
    return pageHero("GWALIOR · THE DIRECTORY","Find your way into <em>Gwalior.</em>","A starting point for the city’s heritage, temples, museums, markets, food and nearby excursions.",'<div class="directory-tools"><label class="search-field"><span>⌕</span><input id="place-search" placeholder="Search places, areas or experiences" aria-label="Search Gwalior places"></label><label class="select-field"><span class="sr-only">Sort places</span><select id="place-sort"><option value="featured">Featured first</option><option value="az">Name A–Z</option></select></label></div>') +
      '<section class="container directory-section"><div class="filter-row" id="category-filters">' + ["All Places","Forts and Heritage","Temples","Museums","Nature","Food","Shopping","Hidden Gems","Family Friendly","Nearby Day Trips"].map(function (c) { return '<button class="filter-chip ' + (c===category?"active":"") + '" data-action="filter" data-category="' + esc(c) + '">' + esc(c) + '</button>'; }).join("") + '</div><p class="result-count" id="result-count"></p><div class="place-grid" id="place-results"></div><div class="map-panel"><div class="map-heading"><div><p class="eyebrow">GET YOUR BEARINGS</p><h2>Gwalior, at a glance</h2><p>Indicative pins only. Confirm exact entrances, access and routes before travelling.</p></div><span class="map-legend">● Places in the directory</span></div><div id="city-map" class="city-map" role="application" aria-label="Map of selected Gwalior places"></div></div><div class="verification-note"><strong>Research note</strong><span>Entry fees, opening hours, precise access points and current facilities are not asserted here. Check the operator or local authority before your visit.</span><a href="#/about">See source guidance ↗</a></div></section>';
  }
  function renderPlaces(category, search, sort) {
    var results = places().filter(function (p) {
      var cMatch = !category || category === "All Places" || p.category === category;
      var text = (p.name + " " + p.area + " " + p.category + " " + p.summary).toLowerCase();
      return cMatch && text.indexOf((search || "").toLowerCase()) >= 0;
    });
    if (sort === "az") results.sort(function (a,b) { return a.name.localeCompare(b.name); });
    else results.sort(function (a,b) { return Number(!!b.featured)-Number(!!a.featured); });
    var target = document.getElementById("place-results");
    if (!target) return;
    document.getElementById("result-count").textContent = results.length + (results.length===1?" place":" places") + " · Information can change; confirm details locally.";
    target.innerHTML = results.length ? results.map(function (p) { return placeCard(p); }).join("") : '<div class="empty-state"><span>⌕</span><h3>No places found</h3><p>Try a different search or category.</p></div>';
  }
  function placeDetail(id) {
    var p = placeById(id);
    if (!p) return '<section class="container error-state"><p class="eyebrow">PLACE NOT FOUND</p><h1>That stop isn’t in the directory.</h1><a class="button button-dark" href="#/explore">Back to Gwalior</a></section>';
    var nearby = p.nearby.map(function (name) { return places().find(function (q) { return q.name === name; }); }).filter(Boolean);
    var directions = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(p.name + ", " + p.area + ", Gwalior");
    return '<section class="detail-cover art-' + esc(p.category.toLowerCase().replace(/[^a-z]+/g,"-")) + '">' + (p.image?'<img class="detail-image" src="'+esc(p.image)+'" alt="'+esc(p.name)+'" onerror="this.remove()">':'') + (p.imageCredit?'<span class="detail-image-credit">Photo: '+esc(p.imageCredit)+'</span>':'') + '<div class="container"><a class="back-link" href="#/explore">← Back to explore</a><span class="detail-symbol">' + categoryIcon(p.category) + '</span><p class="eyebrow">' + esc(p.category) + ' · ' + esc(p.area) + '</p><h1>' + esc(p.name) + '</h1><p>' + esc(p.summary) + '</p></div></section>' +
      '<section class="container detail-layout"><article class="detail-main"><div class="detail-block"><p class="eyebrow">WHY IT MATTERS</p><h2>A place with a past</h2><p>' + esc(p.history) + '</p></div><div class="detail-facts"><div><span>Suggested time</span><strong>' + esc(p.duration) + '</strong></div><div><span>Best time</span><strong>' + esc(p.best) + '</strong></div><div><span>Getting around</span><strong>' + esc(p.mode) + '</strong></div><div><span>Location</span><strong>' + esc(p.area) + ', Gwalior, Madhya Pradesh</strong></div></div><div class="detail-block"><h2>Know before you go</h2><p class="callout">Visitor information not verified for this prototype. Confirm current access, hours, fees, accessibility and site rules with the official operator or local authority.</p><p>Map coordinates are indicative orientation points, not verified entrance locations. The recommended visit time is an estimate.</p><a class="text-link" target="_blank" rel="noopener noreferrer" href="' + directions + '">Open directions search ↗</a></div>' +
      (nearby.length ? '<div class="detail-block"><h2>Make a day of it</h2><div class="mini-place-grid">' + nearby.map(function (n) { return placeCard(n,true); }).join("") + '</div></div>' : '') + '</article>' +
      '<aside class="detail-aside"><div class="aside-card"><p class="eyebrow">ADD THIS STOP</p><h3>Keep your trip taking shape.</h3><p>Add this place to your saved itinerary. You can organise stops in the trip planner.</p><button class="button button-dark full-width" data-action="add-stop" data-id="' + esc(p.id) + '">Add to my trip <span>＋</span></button><button class="button button-outline full-width mt-10" data-action="favourite" data-id="' + esc(p.id) + '">♡ Save place</button></div><div class="aside-card muted-card"><strong>Local companion?</strong><p>A companion may help with context and navigation. This prototype does not confirm availability.</p><a class="text-link" href="#/partners">Browse profiles ↗</a></div></aside></section>';
  }

  function planner() {
    var savedIds = [];
    try { savedIds = JSON.parse(localStorage.getItem("vairagi.plannerStops") || "[]"); } catch (error) {}
    if (savedIds.length) selected = savedIds;
    return pageHero("YOUR TRIP, YOUR PACE","Make a Gwalior plan <em>that feels like yours.</em>","Choose a few stops and a pace. This planner offers a flexible outline, not guaranteed travel times or availability.") +
      '<section class="container planner-section"><div class="planner-progress"><div class="step active" data-step-label="1"><b>01</b><span>Choose stops</span></div><i></i><div class="step" data-step-label="2"><b>02</b><span>Trip details</span></div><i></i><div class="step" data-step-label="3"><b>03</b><span>Your outline</span></div></div><div id="planner-content"></div></section>';
  }
  function plannerStep() {
    var step = Number(sessionStorage.getItem("vairagi.plannerStep") || 1);
    if (step < 1 || step > 3) step = 1;
    var host = document.getElementById("planner-content");
    if (!host) return;
    document.querySelectorAll("[data-step-label]").forEach(function (node) { node.classList.toggle("active", Number(node.dataset.stepLabel) <= step); });
    if (step === 1) {
      host.innerHTML = '<div class="planner-panel"><div class="panel-heading"><div><p class="eyebrow">STEP 01</p><h2>What would you like to see?</h2><p>Choose places that interest you. Your list can include a day trip outside Gwalior.</p></div><span class="selection-count" id="selection-count">' + selected.length + ' selected</span></div><div class="planner-place-grid">' + places().map(function (p) { return '<label class="planner-choice ' + (selected.indexOf(p.id)>=0?"chosen":"") + '"><input type="checkbox" name="stop" value="' + esc(p.id) + '" ' + (selected.indexOf(p.id)>=0?"checked":"") + '><span class="choice-symbol">' + categoryIcon(p.category) + '</span><span><strong>' + esc(p.name) + '</strong><small>' + esc(p.category) + ' · ' + esc(p.area) + '</small></span><i>✓</i></label>'; }).join("") + '</div><div class="panel-actions"><span>Tip: choose fewer stops to leave room for the unexpected.</span><button class="button button-dark" data-action="planner-next">Trip details <span>→</span></button></div></div>';
    } else if (step === 2) {
      var d = new Date(Date.now()+86400000); var minDate = d.toISOString().slice(0,10);
      host.innerHTML = '<form class="planner-panel" data-form="planner-details"><div class="panel-heading"><div><p class="eyebrow">STEP 02</p><h2>Set the shape of your trip.</h2><p>These details help arrange a sensible outline; they do not check real availability.</p></div></div><div class="form-grid"><label>Travel date<input name="date" type="date" min="' + minDate + '" required></label><label>Number of days<select name="days"><option value="1">1 day</option><option value="2">2 days</option><option value="3">3 days</option><option value="4">4 days</option></select></label><label>Travellers<input name="people" type="number" min="1" max="20" value="2" required></label><label>Preferred travel mode<select name="mode"><option>Walking</option><option>Bike</option><option selected>Car</option></select></label></div><label class="form-label">Anything else? (optional)<textarea name="notes" rows="3" placeholder="Interests, accessibility considerations or a slower pace"></textarea></label><div class="panel-actions"><button type="button" class="button button-outline" data-action="planner-back">← Back</button><button class="button button-dark">Build my outline <span>→</span></button></div></form>';
    } else {
      var plan = JSON.parse(sessionStorage.getItem("vairagi.tripDraft") || "{}");
      var itinerary = app.makeItinerary(selected, plan.days || 1);
      host.innerHTML = '<div class="planner-panel"><div class="panel-heading"><div><p class="eyebrow">STEP 03 · YOUR OUTLINE</p><h2>A thoughtful starting point.</h2><p>' + esc(plan.days || 1) + ' day(s) · ' + esc(plan.people || 2) + ' traveller(s) · ' + esc(plan.mode || "Car") + ' · ' + esc(plan.date || "Date not selected") + '</p></div><span class="pill muted">Suggested, not scheduled</span></div>' +
        itinerary.map(function (day) { return '<div class="itinerary-day"><span class="day-number">DAY ' + day.day + '</span><div>' + (day.places.length ? day.places.map(function (p, i) { return '<div class="itinerary-stop"><span class="stop-time">' + (i===0?"Morning":i===1?"Midday":"Afternoon") + '</span><div><strong>' + esc(p.name) + '</strong><p>' + esc(p.area) + ' · ' + esc(p.duration) + '</p></div><a href="#/place/' + encodeURIComponent(p.id) + '">Details ↗</a></div>'; }).join("") : '<p class="muted-text">Leave this day open for a slower pace or a separately planned day trip.</p>') + '</div></div>'; }).join("") +
        '<p class="callout">This is a simple ordering suggestion, not a route-optimised schedule. Account for travel time, opening windows, weather and current site access. Nearby day trips are outside Gwalior and may need a full day.</p><div class="package-options"><article><p class="eyebrow">OPTION A · A STARTING PACKAGE</p><h3>Browse suggested experiences</h3><p>Sample package outlines with illustrative prices. Confirm what is included before any real booking.</p><a class="button button-outline button-small" href="#/packages">See sample packages ↗</a></article><article><p class="eyebrow">OPTION B · YOUR LOCAL</p><h3>Choose a Vairagi</h3><p>Browse demo profiles. There is no live availability or verified partner in this prototype.</p><a class="button button-dark button-small" href="#/partners">Browse companions ↗</a></article></div>' +
        '<div class="panel-actions"><button class="button button-outline" data-action="planner-back">← Edit details</button><button class="button button-gold" data-action="save-plan">Save this plan <span>↗</span></button></div></div>';
    }
  }

  function partnersPage() {
    var eligible = allPartners().filter(function (p) { return p.status === "approved"; });
    return pageHero("PEOPLE MAKE THE PLACE","Meet a local who knows <em>Gwalior.</em>","Browse sample companion profiles. In this prototype, approval and availability are simulated; no profile is a real-world recommendation.") +
      '<section class="container partners-section"><div class="notice-banner"><span>i</span><p><strong>Prototype notice</strong> These are sample profiles only. Their approval state is simulated, and none are available for real bookings.</p></div><div class="directory-tools"><label class="search-field"><span>⌕</span><input id="partner-search" placeholder="Search by language or local expertise" aria-label="Search companions"></label><label class="select-field"><select id="partner-mode"><option value="">All travel modes</option><option>Walking</option><option>Bike</option><option>Car</option></select></label></div><div class="partner-list" id="partner-results">' + eligible.map(partnerCard).join("") + '</div><div class="become-card"><div><p class="eyebrow">LIVE HERE? KNOW THIS CITY?</p><h2>Tell your city’s story on your terms.</h2><p>Create a demo partner profile. Identity-document upload and real verification are intentionally not supported here.</p></div><a href="#/signup?role=partner" class="button button-dark">Create partner profile ↗</a></div></section>';
  }
  function partnerDetail(id) {
    var p = allPartners().find(function (x) { return x.id === id; });
    if (!p) return '<section class="container error-state"><h1>Companion not found.</h1><a class="button button-dark" href="#/partners">Browse profiles</a></section>';
    return '<section class="container profile-page"><a class="back-link dark-back" href="#/partners">← All companions</a><div class="profile-header"><div class="avatar avatar-large">' + esc(p.name.split(" ").map(function(n){return n[0];}).slice(0,2).join("")) + '</div><div><span class="pill muted">Sample profile · not verified</span><h1>' + esc(p.name) + '</h1><p class="lead">' + esc(p.city) + ' · ' + esc(p.experience) + '</p></div></div><div class="profile-columns"><div><section class="detail-block"><p class="eyebrow">A LITTLE ABOUT ME</p><h2>' + esc(p.intro) + '</h2><p>This is demonstration content. It does not describe an actual person or confirm services.</p></section><section class="detail-block"><h2>Local interests</h2><div class="tag-row">' + p.expertise.map(function(x){return '<span class="tag">'+esc(x)+'</span>';}).join("") + '</div><h2 class="mt-30">Languages</h2><div class="tag-row">' + p.languages.map(function(x){return '<span class="tag">'+esc(x)+'</span>';}).join("") + '</div></section></div><aside class="aside-card"><p class="eyebrow">SAMPLE RATE</p><h2>₹' + Number(p.rate).toLocaleString("en-IN") + '<small> / day · illustrative</small></h2><p>Travel modes: ' + p.modes.map(esc).join(", ") + '</p><p class="muted-text">No availability calendar, payment or real booking confirmation is connected.</p><button class="button button-dark full-width" data-action="book-partner" data-id="' + esc(p.id) + '">Request a demo booking ↗</button></aside></div></section>';
  }
  function packagesPage() {
    return pageHero("A FEW WAYS TO BEGIN","Thoughtful outlines, <em>not one-size-fits-all tours.</em>","These sample packages help you start planning. All prices are illustrative and all logistics require confirmation.") +
      '<section class="container package-grid-section"><div class="package-card-grid">' + app.packages.map(function (pkg) { return '<article class="package-card"><span class="pill muted">' + pkg.days + (pkg.days===1?" day":" days") + ' · sample plan</span><p class="eyebrow mt-20">' + esc(pkg.mode) + ' suggested</p><h2>' + esc(pkg.title) + '</h2><p>' + esc(pkg.description) + '</p><h3>Suggested stops</h3><ul>' + pkg.places.map(function (id) { var p=placeById(id); return p?'<li><a href="#/place/'+encodeURIComponent(id)+'">'+esc(p.name)+'</a></li>':""; }).join("") + '</ul><div class="package-includes"><p><strong>Included in this outline</strong><br>' + esc(pkg.includes.join(" · ")) + '</p><p><strong>Not included</strong><br>' + esc(pkg.excludes.join(" · ")) + '</p></div><div class="package-price"><span>Illustrative starting figure</span><strong>₹' + Number(pkg.price).toLocaleString("en-IN") + '</strong></div><button class="button button-dark full-width" data-action="choose-package" data-id="' + esc(pkg.id) + '">Use this outline ↗</button></article>'; }).join("") + '</div><p class="callout mt-30">Pricing is a non-binding prototype example, not a quote. Transport, admission, taxes, food, accommodation and partner terms may be excluded. No payment is collected.</p></section>';
  }

  function authPage(kind, requestedRole) {
    var role = requestedRole || "traveller";
    var title = kind === "signup" ? "Start your next story." : "Welcome back.";
    return '<section class="auth-wrap"><div class="auth-art"><p class="eyebrow light-eyebrow">VAIRAGI · GWALIOR</p><h2>Arrive curious.<br>Leave connected.</h2><p>Prototype access is local to this browser and is not secure authentication.</p></div><div class="auth-card"><a class="back-link dark-back" href="#/">← Home</a><p class="eyebrow">' + (kind==="signup"?"CREATE YOUR DEMO PROFILE":"DEMO SIGN IN") + '</p><h1>' + title + '</h1><p class="muted-text">' + (kind==="signup"?"Choose which part of VAIRAGI you want to explore.":"Select a role to enter its prototype dashboard.") + '</p><div class="role-switch"><button class="' + (role==="traveller"?"active":"") + '" data-action="auth-role" data-role="traveller">Traveller</button><button class="' + (role==="partner"?"active":"") + '" data-action="auth-role" data-role="partner">Partner</button><button class="' + (role==="admin"?"active":"") + '" data-action="auth-role" data-role="admin">Admin demo</button></div><form data-form="auth" data-kind="' + kind + '" data-role="' + esc(role) + '">' +
      (kind==="signup" && role!=="admin" ? '<label>Full name<input name="name" autocomplete="name" required placeholder="Your name"></label>' : '') +
      (kind==="signup" ? '<label>Email<input name="email" type="email" autocomplete="email" required placeholder="you@example.com"></label>' : '<label>Email or demo name<input name="email" autocomplete="username" required placeholder="Enter any demo name"></label>') +
      (kind==="signup" && role==="partner" ? '<label>City<input name="city" required value="Gwalior"></label><label>Short introduction<textarea name="intro" rows="3" required placeholder="What would you enjoy sharing?"></textarea></label>' : '') +
      (kind==="login" && role==="partner" ? '<label>Demo partner profile<select name="partnerId">' + allPartners().map(function(p){return '<option value="'+esc(p.id)+'">'+esc(p.name)+' · '+esc(p.status)+' demo</option>';}).join("") + '</select></label>' : '') +
      '<button class="button button-dark full-width">' + (kind==="signup"?"Create demo profile":"Continue in demo mode") + ' <span>↗</span></button></form><p class="auth-disclaimer">No password is requested or stored. This browser-only demo is not real authentication. Partner identity documents must never be submitted here.</p><p class="auth-switch">' + (kind==="signup"?'Already have a demo profile? <a href="#/login?role='+esc(role)+'">Log in</a>':'New to VAIRAGI? <a href="#/signup?role='+esc(role)+'">Create a profile</a>') + '</p></div></section>';
  }
  function dashboard() {
    var user=getUser();
    if (!user) return '<section class="container error-state"><p class="eyebrow">YOUR SPACE</p><h1>Choose a demo role to continue.</h1><a class="button button-dark" href="#/login?role=traveller">Open demo sign in</a></section>';
    if (user.role==="partner") return partnerDashboard(user);
    if (user.role==="admin") return adminDashboard();
    var trips=bookings().filter(function(t){return !user.email || t.traveller===user.email;});
    var fav=[]; try {fav=JSON.parse(localStorage.getItem("vairagi.favourites")||"[]");}catch(error){}
    return '<section class="dashboard-hero"><div class="container"><p class="eyebrow light-eyebrow">TRAVELLER SPACE · DEMO</p><h1>Good to see you, ' + esc(user.name || "traveller") + '.</h1><p>Keep your ideas, saved places and demo booking requests together.</p></div></section><section class="container dashboard-body"><div class="dashboard-stats"><div><span>Saved places</span><strong>' + fav.length + '</strong></div><div><span>Demo trip requests</span><strong>' + trips.length + '</strong></div><div><span>Account mode</span><strong>Prototype</strong></div></div><div class="dashboard-columns"><section class="dashboard-panel"><div class="section-heading"><div><p class="eyebrow">YOUR TRIPS</p><h2>Plans &amp; requests</h2></div><a href="#/planner" class="text-link">Plan a trip ↗</a></div>' + (trips.length?trips.map(bookingCard).join(""):'<div class="empty-state"><h3>Nothing planned yet.</h3><p>Save a few places or build a trip outline to get started.</p><a class="button button-outline button-small" href="#/explore">Explore Gwalior</a></div>') + '</section><aside class="dashboard-panel"><p class="eyebrow">SAVED FOR LATER</p><h2>Your places</h2>' + (fav.length?fav.map(function(id){var p=placeById(id);return p?'<p class="saved-row"><a href="#/place/'+encodeURIComponent(id)+'">'+esc(p.name)+'</a><button data-action="favourite" data-id="'+esc(id)+'">Remove</button></p>':"";}).join(""):'<p class="muted-text">Tap the heart on a place card to save it.</p>') + '</aside></div><div class="notice-banner"><span>i</span><p>Local demo state only. It is not backed up, private, or suitable for real travel or payment records.</p></div></section>';
  }
  function bookingCard(b) {
    return '<article class="booking-row"><div><span class="pill status-' + esc((b.status||"Requested").toLowerCase().replace(/\s/g,"-")) + '">' + esc(b.status) + '</span><h3>' + esc(b.title || "Gwalior trip request") + '</h3><p>' + esc(b.date || "Date not set") + ' · ' + esc(b.mode || "Mode not set") + ' · ' + esc(b.people || 1) + ' traveller(s)</p></div><a class="text-link" href="#/booking?id=' + encodeURIComponent(b.id) + '">Details ↗</a></article>';
  }
  function partnerDashboard(user) {
    var my=bookings().filter(function(b){return b.partnerId===user.partnerId;});
    var status=(user.partnerId && partnerOverrides()[user.partnerId]) || user.verification || "pending";
    var human={pending:"Pending review",approved:"Approved (demo only)",rejected:"Needs changes"}[status] || "Pending review";
    return '<section class="dashboard-hero"><div class="container"><p class="eyebrow light-eyebrow">PARTNER SPACE · DEMO</p><h1>Your city, your way.</h1><p>Manage your sample profile and respond to demonstration booking requests.</p></div></section><section class="container dashboard-body"><div class="verification-banner"><span class="verification-dot"></span><div><strong>Verification status: ' + esc(human) + '</strong><p>No identity checks have taken place. This prototype cannot verify a partner.</p></div><a class="button button-outline button-small" href="#/partner/verification">View status</a></div><div class="dashboard-columns"><section class="dashboard-panel"><div class="section-heading"><div><p class="eyebrow">BOOKING REQUESTS</p><h2>Requests for you</h2></div><a href="#/partner/bookings" class="text-link">All requests ↗</a></div>' + (my.length?my.map(bookingCard).join(""):'<div class="empty-state"><h3>No requests yet.</h3><p>Demo requests created in this browser will appear here when linked to your profile.</p></div>') + '</section><aside class="dashboard-panel"><p class="eyebrow">YOUR PROFILE</p><h2>' + esc(user.name||"Partner") + '</h2><p>' + esc(user.city||"Gwalior") + ' · ' + esc(user.email||"") + '</p><a class="button button-outline button-small" href="#/partner/edit-profile">Edit demo profile</a><div class="profile-menu"><a href="#/partner/earnings">Earnings overview ↗</a><a href="#/partner/verification">Verification details ↗</a></div></aside></div></section>';
  }
  function adminDashboard() {
    var all=bookings(), waiting=all.filter(function(b){return b.status==="Requested";}).length;
    return '<section class="dashboard-hero"><div class="container"><p class="eyebrow light-eyebrow">ADMIN CONSOLE · DEMO ONLY</p><h1>Platform overview.</h1><p>Admin controls are simulated in this browser. No real user or partner data exists here.</p></div></section><section class="container dashboard-body"><div class="dashboard-stats"><div><span>Demo partners</span><strong>' + allPartners().length + '</strong></div><div><span>Demo booking requests</span><strong>' + waiting + '</strong></div><div><span>Directory entries</span><strong>' + places().length + '</strong></div></div><div class="admin-links"><a href="#/admin/partners"><span>01</span><h2>Partner review</h2><p>Simulate approve or reject actions.</p><b>Manage partners ↗</b></a><a href="#/admin/bookings"><span>02</span><h2>Bookings</h2><p>Review demo request states.</p><b>View bookings ↗</b></a><a href="#/admin/destinations"><span>03</span><h2>Destinations</h2><p>Add a local-only directory entry.</p><b>Edit directory ↗</b></a><a href="#/admin/packages"><span>04</span><h2>Packages &amp; pricing</h2><p>Review illustrative sample package prices.</p><b>View packages ↗</b></a></div><p class="callout mt-30">Role selection is a client-side prototype switch, not access control. Never deploy this admin interface as a production system.</p></section>';
  }

  function bookingPage(id) {
    var b=bookings().find(function(x){return x.id===id;});
    if(!b) return '<section class="container error-state"><h1>Demo request not found.</h1><a class="button button-dark" href="#/dashboard">Go to dashboard</a></section>';
    var user=getUser();
    var canPartner=user && (user.role==="partner" || user.role==="admin");
    return pageHero("BOOKING · DEMO REQUEST","A request, <em>not a confirmation.</em>","This prototype does not contact a partner, reserve a service or process a payment.") +
      '<section class="container booking-detail"><div class="booking-detail-main"><span class="pill status-' + esc(b.status.toLowerCase().replace(/\s/g,"-")) + '">' + esc(b.status) + '</span><h2>' + esc(b.title) + '</h2><div class="detail-facts"><div><span>Travel date</span><strong>' + esc(b.date||"Not selected") + '</strong></div><div><span>Travellers</span><strong>' + esc(b.people||1) + '</strong></div><div><span>Travel mode</span><strong>' + esc(b.mode||"Not selected") + '</strong></div><div><span>Sample price</span><strong>₹' + Number(b.price||0).toLocaleString("en-IN") + ' · illustrative</strong></div></div><h3>Selected places</h3><div class="tag-row">' + (b.places||[]).map(function(id){var p=placeById(id);return p?'<a class="tag" href="#/place/'+encodeURIComponent(id)+'">'+esc(p.name)+'</a>':"";}).join("") + '</div><p class="callout mt-30">No payment was taken. Do not rely on this record for a real trip.</p></div><aside class="aside-card"><p class="eyebrow">REQUEST ACTIONS</p>' + (canPartner && b.status==="Requested" ? '<button class="button button-dark full-width" data-action="booking-status" data-id="'+esc(b.id)+'" data-status="Accepted">Accept demo request</button><button class="button button-outline full-width mt-10" data-action="booking-status" data-id="'+esc(b.id)+'" data-status="Rejected">Reject demo request</button>' : '<p class="muted-text">Only a linked partner or demo admin can simulate a response.</p>') + (b.status==="Requested"?'<button class="button button-quiet full-width mt-10" data-action="booking-status" data-id="'+esc(b.id)+'" data-status="Cancelled">Cancel request</button>':'') + '<a href="#/safety" class="text-link mt-20">Need help? Safety &amp; trust ↗</a></aside></section>';
  }

  function genericPage(path) {
    if(path==="safety") return pageHero("SAFETY & TRUST","Trust is built in the details. <em>And in honest limits.</em>","A safer travel platform needs real people, real processes and accountability. This prototype is a starting point, not a substitute.") + '<section class="container content-page"><div class="content-grid">' + [["Partner identity checks","A production platform must define document review, secure storage, retention and appeal processes. No identity checks happen in this prototype."],["Clear profiles and reviews","Reviews should come only from completed, authenticated bookings and be moderated against transparent guidelines. Demo profiles have no ratings."],["Location sharing","Any live location feature must be opt-in, time-limited, visible to the traveller and partner, and protected by authenticated backend services. No live tracking is provided."],["Emergency support","Before a real trip, confirm local emergency numbers and platform support arrangements. This prototype has no staffed emergency desk."],["Transport and permissions","Any paid bike or car service requires checks for applicable licences, permits, insurance and local regulations. Nothing is legally verified here."],["Cancellations and reports","A real service needs published cancellation/refund terms, complaint handling, escalation and documented resolution. No payment/refund system is connected."]].map(function(a,i){return '<article class="content-card"><span>0'+(i+1)+'</span><h2>'+esc(a[0])+'</h2><p>'+esc(a[1])+'</p></article>';}).join("") + '</div><div class="notice-banner mt-30"><span>!</span><p>For immediate danger, contact local emergency services. Confirm the current local emergency number before travel.</p></div></section>';
    if(path==="about") return pageHero("WHY VAIRAGI","The best souvenir is <em>a story you share.</em>","VAIRAGI is imagined as a people-first travel experience marketplace, beginning in Gwalior and designed to grow city by city.") + '<section class="container content-page about-copy"><p class="eyebrow">OUR POINT OF VIEW</p><h2>Don’t just visit a city.<br>Experience it with a local.</h2><p>We believe a place becomes memorable through the people who call it home: the stories, everyday rituals, flavours and corners that rarely fit in a checklist. VAIRAGI is a prototype of a platform that could help travellers plan with local context while giving local companions a place to share their city on fair, transparent terms.</p><div class="note-grid"><div><h3>Start with Gwalior</h3><p>One detailed city directory is the template for future city profiles.</p></div><div><h3>Stay honest</h3><p>Demo profiles, sample rates and unverified visitor information are labelled.</p></div><div><h3>Grow with care</h3><p>Real bookings require operational, safety and backend foundations.</p></div></div></section>';
    if(path==="contact") return pageHero("SAY HELLO","Good journeys start <em>with a conversation.</em>","This contact form is a local demo and does not send messages.") + '<section class="container form-page"><form class="form-card" data-form="contact"><label>Your name<input name="name" required></label><label>Email<input name="email" type="email" required></label><label>What would you like to talk about?<select name="topic"><option>Trip planning</option><option>Partner interest</option><option>Product feedback</option><option>Other</option></select></label><label>Your message<textarea name="message" rows="5" required></textarea></label><button class="button button-dark">Preview message ↗</button><p class="muted-text">Nothing will be transmitted. No email service is configured.</p></form></section>';
    if(path==="traveller/trips") return dashboard();
    if(path==="partner/bookings") return partnerDashboard(getUser()||{});
    if(path==="partner/earnings") return pageHero("PARTNER SPACE · DEMO","A transparent view of <em>what you earn.</em>","No earnings exist in this prototype; this page is an explanation of the future view.")+'<section class="container content-page"><div class="callout">Real earnings depend on completed bookings, agreed service terms, platform commission, applicable taxes and payout processing. No money changes hands here.</div><div class="dashboard-stats mt-30"><div><span>Completed bookings</span><strong>0</strong></div><div><span>Gross earnings</span><strong>₹0</strong></div><div><span>Available payout</span><strong>₹0</strong></div></div></section>';
    if(path==="partner/verification") return pageHero("PARTNER SPACE · DEMO","Verification takes <em>real process.</em>","No document upload, identity check, licence review or admin decision is performed in this prototype.")+'<section class="container content-page"><div class="verification-banner"><span class="verification-dot"></span><div><strong>Status: Not submitted (demo)</strong><p>Never upload identity documents into this browser-only prototype.</p></div></div><div class="content-card mt-30"><h2>What a production review needs</h2><p>Secure upload and storage, explicit consent, restricted reviewer access, data retention and deletion policies, verification audit records and a clear appeal path.</p></div></section>';
    if(path==="partner/edit-profile") return pageHero("PARTNER SPACE · DEMO","Your profile, in your own words.","Changes are kept only in this browser.")+'<section class="container form-page"><form class="form-card" data-form="edit-profile"><label>Name<input name="name" value="'+esc((getUser()||{}).name||"")+'" required></label><label>City<input name="city" value="'+esc((getUser()||{}).city||"Gwalior")+'" required></label><label>Introduction<textarea name="intro" rows="4">'+esc((getUser()||{}).intro||"")+'</textarea></label><button class="button button-dark">Save demo profile</button></form></section>';
    if(path==="admin/partners") return pageHero("ADMIN · DEMO","Partner review queue","Use the controls to simulate status changes. They do not verify anyone.")+'<section class="container content-page"><div class="partner-list">'+allPartners().map(function(p){return '<article class="admin-row"><div><span class="pill muted">Demo profile</span><h3>'+esc(p.name)+'</h3><p>'+esc(p.city)+' · status: <strong>'+esc(p.status)+'</strong></p></div><div class="button-group"><button class="button button-outline button-small" data-action="partner-status" data-id="'+esc(p.id)+'" data-status="approved">Approve demo</button><button class="button button-outline button-small" data-action="partner-status" data-id="'+esc(p.id)+'" data-status="rejected">Reject demo</button></div></article>';}).join("")+'</div></section>';
    if(path==="admin/bookings") return pageHero("ADMIN · DEMO","Booking activity","Demo records only. No live service or payment is connected.")+'<section class="container content-page">'+(bookings().length?bookings().map(bookingCard).join(""):'<div class="empty-state"><h2>No demo requests yet.</h2></div>')+'</section>';
    if(path==="admin/destinations") return pageHero("ADMIN · DEMO","Grow the city directory","Add a local-only demo entry. Research and verify all information before publishing a real directory.")+'<section class="container form-page"><form class="form-card" data-form="add-place"><label>Place name<input name="name" required></label><label>Category<select name="category"><option>Forts and Heritage</option><option>Temples</option><option>Museums</option><option>Nature</option><option>Food</option><option>Shopping</option><option>Hidden Gems</option><option>Family Friendly</option><option>Nearby Day Trips</option></select></label><label>Area<input name="area" required></label><label>Short introduction<textarea name="summary" rows="3" required></textarea></label><button class="button button-dark">Add demo entry</button></form><div class="directory-admin-list">'+places().map(function(p){return '<div><span>'+esc(p.name)+'</span><button data-action="remove-place" data-id="'+esc(p.id)+'">Remove local entry</button></div>';}).join("")+'</div></section>';
    if(path==="admin/packages") return packagesPage();
    return '<section class="container error-state"><p class="eyebrow">404 · NOT FOUND</p><h1>Looks like this path wandered off.</h1><p>Let’s find your way back to Gwalior.</p><a class="button button-dark" href="#/">Back home ↗</a></section>';
  }

  function render() {
    shell();
    var info=routeInfo(), path=info.path;
    if (!path) main.innerHTML=home();
    else if(path==="explore") main.innerHTML=explore(info.query);
    else if(path.indexOf("place/")===0) main.innerHTML=placeDetail(decodeURIComponent(path.slice(6)));
    else if(path==="planner") {main.innerHTML=planner();plannerStep();}
    else if(path==="partners") main.innerHTML=partnersPage();
    else if(path.indexOf("partner/")===0 && !["partner/bookings","partner/earnings","partner/verification","partner/edit-profile"].includes(path)) main.innerHTML=partnerDetail(decodeURIComponent(path.slice(8)));
    else if(path==="packages") main.innerHTML=packagesPage();
    else if(path==="login" || path==="signup") main.innerHTML=authPage(path,info.query.get("role"));
    else if(path==="dashboard") main.innerHTML=dashboard();
    else if(path.indexOf("booking")===0) main.innerHTML=bookingPage(info.query.get("id"));
    else main.innerHTML=genericPage(path);
    if(path==="explore") {
      currentCategory=info.query.get("category")||"All Places";
      document.querySelectorAll(".filter-chip").forEach(function (chip) { chip.classList.toggle("active",chip.dataset.category===currentCategory); });
      renderPlaces(currentCategory,"","featured");
      app.mountMap("city-map",places(),function(p){notify("Selected "+p.name+" · map pin is indicative.");});
    }
    if(path==="planner") plannerStep();
    if(path==="partners") renderPartners("","");
    if(path==="admin/destinations") {}
    document.title=titleFor(path);
    main.focus({preventScroll:true});
  }
  function titleFor(path) {
    var labels={"":"VAIRAGI — Your City. Your People. Your Experience.","explore":"Explore Gwalior · VAIRAGI","planner":"Gwalior Trip Planner · VAIRAGI","partners":"Meet Local Companions · VAIRAGI","packages":"Sample Gwalior Packages · VAIRAGI","safety":"Safety & Trust · VAIRAGI","about":"Our Story · VAIRAGI","contact":"Contact · VAIRAGI"};
    if(path.indexOf("place/")===0){var p=placeById(decodeURIComponent(path.slice(6)));return p?p.name+" · VAIRAGI":"Place · VAIRAGI";}
    return labels[path]||"VAIRAGI · Gwalior";
  }
  var currentCategory="All Places";
  function renderPartners(term, mode) {
    var target=document.getElementById("partner-results"); if(!target)return;
    var list=allPartners().filter(function(p){return p.status==="approved" && (p.name+" "+p.intro+" "+p.languages.join(" ")+" "+p.expertise.join(" ")).toLowerCase().indexOf(term.toLowerCase())>=0 && (!mode||p.modes.indexOf(mode)>=0);});
    target.innerHTML=list.length?list.map(partnerCard).join(""):'<div class="empty-state"><h3>No sample profiles match.</h3><p>Try another language, interest or travel mode.</p></div>';
  }

  document.addEventListener("click",function(event){
    var node=event.target.closest("[data-action]"); if(!node)return;
    var action=node.dataset.action;
    if(action==="menu"){var nav=document.getElementById("main-nav");var open=nav.classList.toggle("open");node.setAttribute("aria-expanded",String(open));}
    if(action==="filter"){currentCategory=node.dataset.category;document.querySelectorAll(".filter-chip").forEach(function(x){x.classList.toggle("active",x.dataset.category===currentCategory);});renderPlaces(currentCategory,document.getElementById("place-search").value,document.getElementById("place-sort").value);}
    if(action==="favourite"){var fav=[];try{fav=JSON.parse(localStorage.getItem("vairagi.favourites")||"[]");}catch(error){}var id=node.dataset.id;var has=fav.indexOf(id)>=0;if(has)fav=fav.filter(function(x){return x!==id;});else fav.push(id);localStorage.setItem("vairagi.favourites",JSON.stringify(fav));if(routeInfo().path==="explore"){renderPlaces(currentCategory,document.getElementById("place-search").value,document.getElementById("place-sort").value);}else if(routeInfo().path==="dashboard"){render();}else{node.textContent=has?"♡ Save place":"♥ Saved";node.classList.toggle("saved",!has);}notify(has?"Removed from saved places.":"Saved to your places.");}
    if(action==="add-stop"){var list=[];try{list=JSON.parse(localStorage.getItem("vairagi.plannerStops")||"[]");}catch(error){}if(list.indexOf(node.dataset.id)<0)list.push(node.dataset.id);localStorage.setItem("vairagi.plannerStops",JSON.stringify(list));notify("Added to your trip planner.");}
    if(action==="planner-next"){var checked=Array.from(document.querySelectorAll('input[name="stop"]:checked')).map(function(x){return x.value;});if(!checked.length){notify("Choose at least one place first.");return;}selected=checked;localStorage.setItem("vairagi.plannerStops",JSON.stringify(selected));sessionStorage.setItem("vairagi.plannerStep","2");plannerStep();}
    if(action==="planner-back"){var step=Number(sessionStorage.getItem("vairagi.plannerStep")||2);sessionStorage.setItem("vairagi.plannerStep",String(Math.max(1,step-1)));plannerStep();}
    if(action==="save-plan"){var draft=JSON.parse(sessionStorage.getItem("vairagi.tripDraft")||"{}");createBooking({title:"My Gwalior trip outline",places:selected,date:draft.date,people:draft.people,mode:draft.mode,price:0,partnerId:""});}
    if(action==="auth-role"){var path=routeInfo().path;go(path+"?role="+encodeURIComponent(node.dataset.role));}
    if(action==="logout"){localStorage.removeItem("vairagi.user");notify("Logged out of this browser demo.");go("");}
    if(action==="book-partner"){var p=allPartners().find(function(x){return x.id===node.dataset.id;});var user=getUser();if(!user){go("login?role=traveller");return;}createBooking({title:"Demo companion request: "+(p?p.name:"Local companion"),partnerId:node.dataset.id,places:selected,date:"",people:1,mode:p&&p.modes[0]||"Walking",price:p?p.rate:0});}
    if(action==="booking-status"){var list=bookings();var item=list.find(function(x){return x.id===node.dataset.id;});if(item){item.status=node.dataset.status;setBookings(list);notify("Demo request marked "+item.status.toLowerCase()+".");render();}}
    if(action==="partner-status"){var statuses=partnerOverrides();statuses[node.dataset.id]=node.dataset.status;localStorage.setItem("vairagi.partnerStatus",JSON.stringify(statuses));notify("Demo partner status updated.");render();}
    if(action==="choose-package"){var pkg=app.packages.find(function(x){return x.id===node.dataset.id;});if(pkg){selected=pkg.places.slice();localStorage.setItem("vairagi.plannerStops",JSON.stringify(selected));sessionStorage.setItem("vairagi.plannerStep","3");sessionStorage.setItem("vairagi.tripDraft",JSON.stringify({days:pkg.days,people:2,mode:pkg.mode,date:"",price:pkg.price}));go("planner");}}
    if(action==="remove-place"){var own=[];try{own=JSON.parse(localStorage.getItem("vairagi.extraPlaces")||"[]");}catch(error){}own=own.filter(function(p){return p.id!==node.dataset.id;});localStorage.setItem("vairagi.extraPlaces",JSON.stringify(own));notify("Removed local demo entry.");render();}
  });
  document.addEventListener("input",function(event){
    if(event.target.id==="place-search")renderPlaces(currentCategory,event.target.value,document.getElementById("place-sort").value);
    if(event.target.id==="partner-search")renderPartners(event.target.value,document.getElementById("partner-mode").value);
    if(event.target.name==="stop"){var checked=Array.from(document.querySelectorAll('input[name="stop"]:checked')).map(function(x){return x.value;});selected=checked;var counter=document.getElementById("selection-count");if(counter)counter.textContent=checked.length+" selected";event.target.closest(".planner-choice").classList.toggle("chosen",event.target.checked);}
  });
  document.addEventListener("change",function(event){
    if(event.target.id==="place-sort")renderPlaces(currentCategory,document.getElementById("place-search").value,event.target.value);
    if(event.target.id==="partner-mode")renderPartners(document.getElementById("partner-search").value,event.target.value);
  });
  document.addEventListener("submit",function(event){
    var form=event.target.closest("form[data-form]");if(!form)return;event.preventDefault();var type=form.dataset.form;var data=Object.fromEntries(new FormData(form).entries());
    if(type==="search"){go("explore");return;}
    if(type==="auth"){var role=form.dataset.role;var user={role:role,email:data.email||"",name:data.name||((data.email||role).split("@")[0]),city:data.city||"Gwalior",intro:data.intro||"",verification:"pending"};if(role==="partner" && form.dataset.kind==="signup"){user.partnerId="partner-"+Date.now();var extra=[];try{extra=JSON.parse(localStorage.getItem("vairagi.extraPartners")||"[]");}catch(error){}extra.push({id:user.partnerId,name:user.name,city:user.city,intro:user.intro||"New demo profile.",languages:["Hindi"],experience:"New demo profile",modes:["Walking"],rate:699,status:"pending",isDemo:true,expertise:["Local experiences"]});localStorage.setItem("vairagi.extraPartners",JSON.stringify(extra));}else if(role==="partner"){user.partnerId=data.partnerId;var selectedPartner=allPartners().find(function(p){return p.id===user.partnerId;});if(selectedPartner){user.name=selectedPartner.name;user.city=selectedPartner.city;user.verification=selectedPartner.status;}}setUser(user);notify("Demo profile ready. No password was created.");go("dashboard");return;}
    if(type==="planner-details"){sessionStorage.setItem("vairagi.tripDraft",JSON.stringify(data));sessionStorage.setItem("vairagi.plannerStep","3");plannerStep();return;}
    if(type==="contact"){notify("Message previewed. No message was sent.");form.reset();return;}
    if(type==="edit-profile"){var user=getUser();user.name=data.name;user.city=data.city;user.intro=data.intro;setUser(user);notify("Demo profile updated.");go("dashboard");return;}
    if(type==="add-place"){var extras=[];try{extras=JSON.parse(localStorage.getItem("vairagi.extraPlaces")||"[]");}catch(error){}var id="demo-"+Date.now();extras.push({id:id,name:data.name,category:data.category,area:data.area,summary:data.summary,history:"Demo entry added locally. Research and verify historical details before publication.",duration:"Information to be verified",best:"Information to be verified",nearby:[],mode:"Information to be verified"});localStorage.setItem("vairagi.extraPlaces",JSON.stringify(extras));notify("Added as a local-only demo entry.");form.reset();render();}
  });
  function createBooking(details){
    var user=getUser();var list=bookings();var item=Object.assign({id:"demo-booking-"+Date.now(),title:"Gwalior experience request",status:"Requested",traveller:user?user.email:"demo traveller",createdAt:new Date().toISOString()},details);list.unshift(item);setBookings(list);notify("Demo request created. No partner was contacted.");go("booking?id="+encodeURIComponent(item.id));
  }
  window.addEventListener("hashchange",render);
  render();
})();
