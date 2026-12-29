window.VAIRAGI = window.VAIRAGI || {};
window.VAIRAGI.getTrips = function () {
  try { return JSON.parse(localStorage.getItem("vairagi.trips") || "[]"); }
  catch (error) { return []; }
};
window.VAIRAGI.saveTrips = function (trips) {
  localStorage.setItem("vairagi.trips", JSON.stringify(trips));
};
window.VAIRAGI.makeItinerary = function (ids, days) {
  var places = window.VAIRAGI.places.filter(function (place) { return ids.indexOf(place.id) >= 0; });
  if (!places.length) places = window.VAIRAGI.places.filter(function (place) { return place.featured; });
  var count = Math.max(1, Number(days) || 1);
  var perDay = Math.ceil(places.length / count);
  return Array.from({length:count}, function (_, index) {
    return {day:index + 1, places:places.slice(index * perDay, (index + 1) * perDay)};
  }).filter(function (day) { return day.places.length; });
};
