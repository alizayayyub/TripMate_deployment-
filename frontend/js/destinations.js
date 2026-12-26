var destinationForm = document.getElementById("destinationForm");
var placeForm = document.getElementById("placeForm");
var destinations = [];
var places = [];
var editDestId = null;
var editPlaceId = null;

// Load destinations and places of the current trip.
async function displayDestinations() {
    var list = document.getElementById("destList");
    var select = document.getElementById("placeDestination");
    list.innerHTML = "";
    select.innerHTML = "";
    try {
        var tripId = await getCurrentTripId();
        if (!tripId) {
            list.innerHTML = "<p class='empty-message'>Create a trip first.</p>";
            return;
        }
        destinations = await callApi("/api/trips/" + tripId + "/destinations", "GET");
        if (destinations.length === 0) {
            list.innerHTML = "<p class='empty-message'>No destinations added yet.</p>";
        }
        destinations.forEach(function (d, index) {
            var option = document.createElement("option");
            option.value = d.id;
            option.textContent = d.name;
            select.appendChild(option);

            var item = document.createElement("div");
            item.className = "trip-item";
            item.innerHTML =
                "<h3>" + d.name + "</h3>" +
                "<p>Location: " + (d.location || "-") + " | Budget: PKR " + (d.estimated_budget || 0) + "</p>" +
                "<p>" + dateOnly(d.start_date) + " to " + dateOnly(d.end_date) + "</p>" +
                "<button class='button' onclick='startEditDestination(" + index + ")'>Edit</button> " +
                "<button class='delete-button' onclick='deleteDestination(" + d.id + ")'>Delete</button>";
            list.appendChild(item);
        });
        await displayPlaces(tripId);
    } catch (error) {
        list.innerHTML = "<p class='empty-message'>" + error.message + "</p>";
    }
}

// Load places of the current trip.
async function displayPlaces(tripId) {
    var list = document.getElementById("placeList");
    list.innerHTML = "";
    places = await callApi("/api/trips/" + tripId + "/places", "GET");
    if (places.length === 0) {
        list.innerHTML = "<p class='empty-message'>No places added yet.</p>";
        return;
    }
    places.forEach(function (p, index) {
        var item = document.createElement("div");
        item.className = "trip-item";
        item.innerHTML =
            "<h3>" + p.name + "</h3>" +
            "<p>Type: " + (p.place_type || "-") + "</p>" +
            "<button class='button' onclick='startEditPlace(" + index + ")'>Edit</button> " +
            "<button class='delete-button' onclick='deletePlace(" + p.id + ")'>Delete</button>";
        list.appendChild(item);
    });
}

// Fill the destination form for editing.
function startEditDestination(index) {
    var d = destinations[index];
    document.getElementById("destName").value = d.name;
    document.getElementById("destLocation").value = d.location || "";
    document.getElementById("destStart").value = dateOnly(d.start_date);
    document.getElementById("destEnd").value = dateOnly(d.end_date);
    document.getElementById("destBudget").value = d.estimated_budget || "";
    editDestId = d.id;
    setEditing("destinationForm", true);
}

// Fill the place form for editing.
function startEditPlace(index) {
    var p = places[index];
    document.getElementById("placeDestination").value = p.destination_id;
    document.getElementById("placeName").value = p.name;
    document.getElementById("placeType").value = p.place_type || "";
    editPlaceId = p.id;
    setEditing("placeForm", true);
}

// Add a destination, or save changes to the one being edited.
destinationForm.addEventListener("submit", async function (event) {
    event.preventDefault();
    try {
        var tripId = await getCurrentTripId();
        if (!tripId) {
            showText("destMessage", "Create a trip first.");
            return;
        }
        var body = {
            name: document.getElementById("destName").value,
            location: clean(document.getElementById("destLocation").value),
            start_date: clean(document.getElementById("destStart").value),
            end_date: clean(document.getElementById("destEnd").value),
            estimated_budget: clean(document.getElementById("destBudget").value)
        };
        if (editDestId) {
            await callApi("/api/trips/" + tripId + "/destinations/" + editDestId, "PUT", body);
            showText("destMessage", "Destination updated.");
        } else {
            await callApi("/api/trips/" + tripId + "/destinations", "POST", body);
            showText("destMessage", "Destination added.");
        }
        editDestId = null;
        destinationForm.reset();
        setEditing("destinationForm", false);
        displayDestinations();
    } catch (error) {
        showText("destMessage", error.message);
    }
});

// Add a place, or save changes to the one being edited.
placeForm.addEventListener("submit", async function (event) {
    event.preventDefault();
    try {
        var tripId = await getCurrentTripId();
        var body = {
            destination_id: document.getElementById("placeDestination").value,
            name: document.getElementById("placeName").value,
            place_type: clean(document.getElementById("placeType").value)
        };
        if (editPlaceId) {
            await callApi("/api/trips/" + tripId + "/places/" + editPlaceId, "PUT", body);
            showText("placeMessage", "Place updated.");
        } else {
            await callApi("/api/trips/" + tripId + "/places", "POST", body);
            showText("placeMessage", "Place added.");
        }
        editPlaceId = null;
        placeForm.reset();
        setEditing("placeForm", false);
        displayDestinations();
    } catch (error) {
        showText("placeMessage", error.message);
    }
});

// Delete a destination.
async function deleteDestination(id) {
    try {
        var tripId = await getCurrentTripId();
        await callApi("/api/trips/" + tripId + "/destinations/" + id, "DELETE");
        displayDestinations();
    } catch (error) {
        showText("destMessage", error.message);
    }
}

// Delete a place.
async function deletePlace(id) {
    try {
        var tripId = await getCurrentTripId();
        await callApi("/api/trips/" + tripId + "/places/" + id, "DELETE");
        displayDestinations();
    } catch (error) {
        showText("placeMessage", error.message);
    }
}

displayDestinations();
