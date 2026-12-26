var bookingForm = document.getElementById("bookingForm");
var bookings = [];
var editId = null;

// Load bookings of the current trip.
async function displayBookings() {
    var list = document.getElementById("bookingList");
    list.innerHTML = "";
    try {
        var tripId = await getCurrentTripId();
        if (!tripId) {
            list.innerHTML = "<p class='empty-message'>Create a trip first.</p>";
            return;
        }
        bookings = await callApi("/api/trips/" + tripId + "/bookings", "GET");
        if (bookings.length === 0) {
            list.innerHTML = "<p class='empty-message'>No bookings added yet.</p>";
            return;
        }
        bookings.forEach(function (b, index) {
            var item = document.createElement("div");
            item.className = "trip-item";
            item.innerHTML =
                "<h3>" + b.title + " (" + b.booking_type + ")</h3>" +
                "<p>Provider: " + (b.provider || "-") + " | Cost: PKR " + (b.cost || 0) + "</p>" +
                "<p>Date: " + dateOnly(b.booking_date) + " | Reference: " + (b.reference_code || "-") + "</p>" +
                "<button class='button' onclick='startEdit(" + index + ")'>Edit</button> " +
                "<button class='delete-button' onclick='deleteBooking(" + b.id + ")'>Delete</button>";
            list.appendChild(item);
        });
    } catch (error) {
        list.innerHTML = "<p class='empty-message'>" + error.message + "</p>";
    }
}

// Fill the form with a booking so it can be changed.
function startEdit(index) {
    var b = bookings[index];
    document.getElementById("bookingType").value = b.booking_type;
    document.getElementById("bookingTitle").value = b.title;
    document.getElementById("bookingProvider").value = b.provider || "";
    document.getElementById("bookingCost").value = b.cost || "";
    document.getElementById("bookingDate").value = dateOnly(b.booking_date);
    document.getElementById("bookingReference").value = b.reference_code || "";
    editId = b.id;
    setEditing("bookingForm", true);
}

// Add a booking, or save changes to the one being edited.
bookingForm.addEventListener("submit", async function (event) {
    event.preventDefault();
    try {
        var tripId = await getCurrentTripId();
        if (!tripId) {
            showText("bookingMessage", "Create a trip first.");
            return;
        }
        var body = {
            booking_type: document.getElementById("bookingType").value,
            title: document.getElementById("bookingTitle").value,
            provider: clean(document.getElementById("bookingProvider").value),
            cost: clean(document.getElementById("bookingCost").value),
            booking_date: clean(document.getElementById("bookingDate").value),
            reference_code: clean(document.getElementById("bookingReference").value)
        };
        if (editId) {
            await callApi("/api/trips/" + tripId + "/bookings/" + editId, "PUT", body);
            showText("bookingMessage", "Booking updated.");
        } else {
            await callApi("/api/trips/" + tripId + "/bookings", "POST", body);
            showText("bookingMessage", "Booking added.");
        }
        editId = null;
        bookingForm.reset();
        setEditing("bookingForm", false);
        displayBookings();
    } catch (error) {
        showText("bookingMessage", error.message);
    }
});

// Delete a booking.
async function deleteBooking(id) {
    try {
        var tripId = await getCurrentTripId();
        await callApi("/api/trips/" + tripId + "/bookings/" + id, "DELETE");
        displayBookings();
    } catch (error) {
        showText("bookingMessage", error.message);
    }
}

displayBookings();
