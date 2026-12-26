var stayForm = document.getElementById("accommodationForm");
var stays = [];
var editId = null;

// Load accommodation of the current trip.
async function displayStays() {
    var list = document.getElementById("stayList");
    list.innerHTML = "";
    try {
        var tripId = await getCurrentTripId();
        if (!tripId) {
            list.innerHTML = "<p class='empty-message'>Create a trip first.</p>";
            return;
        }
        stays = await callApi("/api/trips/" + tripId + "/accommodation", "GET");
        if (stays.length === 0) {
            list.innerHTML = "<p class='empty-message'>No stays added yet.</p>";
            return;
        }
        stays.forEach(function (s, index) {
            var item = document.createElement("div");
            item.className = "trip-item";
            item.innerHTML =
                "<h3>" + s.name + "</h3>" +
                "<p>Check-in: " + dateOnly(s.check_in) + " | Check-out: " + dateOnly(s.check_out) + "</p>" +
                "<p>Cost per night: PKR " + (s.cost_per_night || 0) + " | Reference: " + (s.booking_reference || "-") + "</p>" +
                "<button class='button' onclick='startEdit(" + index + ")'>Edit</button> " +
                "<button class='delete-button' onclick='deleteStay(" + s.id + ")'>Delete</button>";
            list.appendChild(item);
        });
    } catch (error) {
        list.innerHTML = "<p class='empty-message'>" + error.message + "</p>";
    }
}

// Fill the form with a stay so it can be changed.
function startEdit(index) {
    var s = stays[index];
    document.getElementById("stayName").value = s.name;
    document.getElementById("stayCheckIn").value = dateOnly(s.check_in);
    document.getElementById("stayCheckOut").value = dateOnly(s.check_out);
    document.getElementById("stayCost").value = s.cost_per_night || "";
    document.getElementById("stayReference").value = s.booking_reference || "";
    editId = s.id;
    setEditing("accommodationForm", true);
}

// Add a stay, or save changes to the one being edited.
stayForm.addEventListener("submit", async function (event) {
    event.preventDefault();
    try {
        var tripId = await getCurrentTripId();
        if (!tripId) {
            showText("stayMessage", "Create a trip first.");
            return;
        }
        var body = {
            name: document.getElementById("stayName").value,
            check_in: clean(document.getElementById("stayCheckIn").value),
            check_out: clean(document.getElementById("stayCheckOut").value),
            cost_per_night: clean(document.getElementById("stayCost").value),
            booking_reference: clean(document.getElementById("stayReference").value)
        };
        if (editId) {
            await callApi("/api/trips/" + tripId + "/accommodation/" + editId, "PUT", body);
            showText("stayMessage", "Stay updated.");
        } else {
            await callApi("/api/trips/" + tripId + "/accommodation", "POST", body);
            showText("stayMessage", "Stay added.");
        }
        editId = null;
        stayForm.reset();
        setEditing("accommodationForm", false);
        displayStays();
    } catch (error) {
        showText("stayMessage", error.message);
    }
});

// Delete a stay.
async function deleteStay(id) {
    try {
        var tripId = await getCurrentTripId();
        await callApi("/api/trips/" + tripId + "/accommodation/" + id, "DELETE");
        displayStays();
    } catch (error) {
        showText("stayMessage", error.message);
    }
}

displayStays();
