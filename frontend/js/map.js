// Search places with the backend (OpenStreetMap) and show them on a map.
document.getElementById("mapForm").addEventListener("submit", async function (event) {
    event.preventDefault();
    var message = document.getElementById("mapMessage");
    var list = document.getElementById("mapResults");
    list.innerHTML = "";
    try {
        var query = document.getElementById("mapQuery").value;
        var places = await callApi("/api/maps/search?query=" + encodeURIComponent(query), "GET");
        if (places.length === 0) {
            message.textContent = "No places found. Try another name.";
            document.getElementById("mapFrame").src = "";
            return;
        }
        message.textContent = "Found " + places.length + " places.";

        // Show the first result on the map.
        var first = places[0];
        var d = 0.05;
        document.getElementById("mapFrame").src =
            "https://www.openstreetmap.org/export/embed.html?bbox=" +
            (first.lng - d) + "," + (first.lat - d) + "," + (first.lng + d) + "," + (first.lat + d) +
            "&layer=mapnik&marker=" + first.lat + "," + first.lng;

        places.forEach(function (place) {
            var item = document.createElement("div");
            item.className = "trip-item";
            item.innerHTML = "<h3>" + place.name + "</h3><p>Lat: " + place.lat + " | Lng: " + place.lng + "</p>";
            list.appendChild(item);
        });
    } catch (error) {
        message.textContent = error.message;
    }
});
