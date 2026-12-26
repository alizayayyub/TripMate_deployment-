var tripForm = document.getElementById("tripForm");
var tripList = document.getElementById("tripList");
var trips = [];
var editId = null;

// Load trips and show them with Use, Edit and Delete buttons.
async function displayTrips() {
    tripList.innerHTML = "";
    try {
        trips = await callApi("/api/trips", "GET");
        if (trips.length === 0) {
            tripList.innerHTML = "<p class='empty-message'>No trips saved yet.</p>";
            return;
        }
        trips.forEach(function (trip, index) {
            var item = document.createElement("div");
            item.className = "trip-item";
            item.innerHTML =
                "<h3>" + trip.trip_name + "</h3>" +
                "<p>Destination: " + (trip.destination || "") + "</p>" +
                "<p>" + dateOnly(trip.start_date) + " to " + dateOnly(trip.end_date) + "</p>" +
                "<button class='button' onclick='useTrip(" + trip.id + ")'>Use this trip</button> " +
                "<button class='button' onclick='startEdit(" + index + ")'>Edit</button> " +
                "<button class='delete-button' onclick='deleteTrip(" + trip.id + ")'>Delete</button>";
            tripList.appendChild(item);
        });
    } catch (error) {
        tripList.innerHTML = "<p class='empty-message'>" + error.message + "</p>";
    }
}

// Choose which trip the expenses, companions, itinerary and reviews pages use.
function useTrip(id) {
    localStorage.setItem("tripMateCurrentTrip", id);
    showText("tripMessage", "This trip is now selected for the other pages.");
}

// Fill the form with a trip so it can be changed.
function startEdit(index) {
    var trip = trips[index];
    document.getElementById("tripName").value = trip.trip_name;
    document.getElementById("destination").value = trip.destination || "";
    document.getElementById("startDate").value = dateOnly(trip.start_date);
    document.getElementById("endDate").value = dateOnly(trip.end_date);
    editId = trip.id;
    setEditing("tripForm", true);
}

// Add a new trip, or save changes to the trip being edited.
tripForm.addEventListener("submit", async function (event) {
    event.preventDefault();
    var body = {
        trip_name: document.getElementById("tripName").value,
        destination: clean(document.getElementById("destination").value),
        start_date: clean(document.getElementById("startDate").value),
        end_date: clean(document.getElementById("endDate").value)
    };
    try {
        if (editId) {
            await callApi("/api/trips/" + editId, "PUT", body);
            showText("tripMessage", "Trip updated.");
        } else {
            var trip = await callApi("/api/trips", "POST", body);
            localStorage.setItem("tripMateCurrentTrip", trip.id);
            showText("tripMessage", "Your trip has been saved.");
        }
        editId = null;
        tripForm.reset();
        setEditing("tripForm", false);
        displayTrips();
    } catch (error) {
        showText("tripMessage", error.message);
    }
});

// Delete a trip.
async function deleteTrip(id) {
    try {
        await callApi("/api/trips/" + id, "DELETE");
        if (localStorage.getItem("tripMateCurrentTrip") == id) {
            localStorage.removeItem("tripMateCurrentTrip");
        }
        displayTrips();
    } catch (error) {
        showText("tripMessage", error.message);
    }
}

displayTrips();
