window.VAIRAGI = window.VAIRAGI || {};
window.VAIRAGI.mountMap = function (elementId, records, onSelect) {
  var node = document.getElementById(elementId);
  if (!node) return;
  if (!window.L) {
    node.innerHTML = '<div class="map-fallback">The map could not load. The place list and directions links are still available.</div>';
    return;
  }
  var map = L.map(node, {scrollWheelZoom:false}).setView([26.2183,78.1828], 12);
  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 18,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
  }).addTo(map);
  records.forEach(function (place) {
    if (typeof place.lat !== "number" || typeof place.lng !== "number") return;
    var marker = L.marker([place.lat, place.lng]).addTo(map);
    marker.bindPopup('<strong>' + escapeHtml(place.name) + '</strong><br><span>Indicative pin — verify exact access point.</span>');
    marker.on("click", function () { if (onSelect) onSelect(place); });
  });
  setTimeout(function () { map.invalidateSize(); }, 120);
};
function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, function (char) {
    return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char];
  });
}
