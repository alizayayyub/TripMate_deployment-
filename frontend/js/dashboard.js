// Show the logged in user's trips (view only).
async function showDashboardTrips() {
    var box = document.getElementById("dashboardTrips");
    try {
        var trips = await callApi("/api/trips", "GET");
        if (trips.length === 0) {
            box.innerHTML = "<p class='empty-message'>You have not added any trips yet.</p>";
            return;
        }
        trips.forEach(function (trip) {
            var item = document.createElement("div");
            item.className = "trip-item";
            item.innerHTML =
                "<h3>" + trip.trip_name + "</h3>" +
                "<p>Destination: " + (trip.destination || "") + "</p>" +
                "<p>" + dateOnly(trip.start_date) + " to " + dateOnly(trip.end_date) + "</p>";
            box.appendChild(item);
        });
    } catch (error) {
        box.innerHTML = "<p class='empty-message'>" + error.message + " Please log in first.</p>";
    }
}

showDashboardTrips();
