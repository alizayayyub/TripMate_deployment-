var itineraryForm = document.getElementById("itineraryForm");
var itineraryList = document.getElementById("itineraryList");
var rows = [];
var editRow = null;

// Load activities of the current trip. Each activity belongs to a day (itinerary item).
async function displayActivities() {
    itineraryList.innerHTML = "";
    try {
        var tripId = await getCurrentTripId();
        if (!tripId) {
            itineraryList.innerHTML = "<p class='empty-message'>Create a trip first.</p>";
            return;
        }
        var days = await callApi("/api/trips/" + tripId + "/itinerary", "GET");
        var activities = await callApi("/api/trips/" + tripId + "/activities", "GET");

        // Pair each activity with its day.
        rows = activities.map(function (activity) {
            var day = days.find(function (d) { return d.id === activity.itinerary_id; }) || {};
            return { activity: activity, day: day };
        });
        if (rows.length === 0) {
            itineraryList.innerHTML = "<p class='empty-message'>No activities added yet.</p>";
            return;
        }
        rows.forEach(function (row, index) {
            var item = document.createElement("div");
            item.className = "trip-item";
            item.innerHTML =
                "<h3>" + row.activity.name + "</h3>" +
                "<p>Date: " + dateOnly(row.day.item_date) + " | Time: " + (row.activity.start_time || "") + "</p>" +
                "<p>" + (row.day.notes || "") + "</p>" +
                "<button class='button' onclick='startEdit(" + index + ")'>Edit</button> " +
                "<button class='delete-button' onclick='deleteActivity(" + index + ")'>Delete</button>";
            itineraryList.appendChild(item);
        });
    } catch (error) {
        itineraryList.innerHTML = "<p class='empty-message'>" + error.message + "</p>";
    }
}

// Fill the form with an activity so it can be changed.
function startEdit(index) {
    var row = rows[index];
    document.getElementById("activityName").value = row.activity.name;
    document.getElementById("activityDate").value = dateOnly(row.day.item_date);
    document.getElementById("activityTime").value = row.activity.start_time || "";
    document.getElementById("activityNotes").value = row.day.notes || "";
    editRow = row;
    setEditing("itineraryForm", true);
}

// Add an activity (day first, then activity), or save changes to the one being edited.
itineraryForm.addEventListener("submit", async function (event) {
    event.preventDefault();
    try {
        var tripId = await getCurrentTripId();
        if (!tripId) {
            showText("itineraryMessage", "Create a trip first.");
            return;
        }
        var day = {
            item_date: document.getElementById("activityDate").value,
            notes: clean(document.getElementById("activityNotes").value)
        };
        var activity = {
            name: document.getElementById("activityName").value,
            start_time: clean(document.getElementById("activityTime").value)
        };
        if (editRow) {
            await callApi("/api/trips/" + tripId + "/itinerary/" + editRow.day.id, "PUT", day);
            await callApi("/api/trips/" + tripId + "/activities/" + editRow.activity.id, "PUT", activity);
            showText("itineraryMessage", "Activity updated.");
        } else {
            var newDay = await callApi("/api/trips/" + tripId + "/itinerary", "POST", day);
            activity.itinerary_id = newDay.id;
            await callApi("/api/trips/" + tripId + "/activities", "POST", activity);
            showText("itineraryMessage", "Activity added to your itinerary.");
        }
        editRow = null;
        itineraryForm.reset();
        setEditing("itineraryForm", false);
        displayActivities();
    } catch (error) {
        showText("itineraryMessage", error.message);
    }
});

// Delete an activity and its day.
async function deleteActivity(index) {
    try {
        var tripId = await getCurrentTripId();
        var row = rows[index];
        await callApi("/api/trips/" + tripId + "/activities/" + row.activity.id, "DELETE");
        await callApi("/api/trips/" + tripId + "/itinerary/" + row.day.id, "DELETE");
        displayActivities();
    } catch (error) {
        showText("itineraryMessage", error.message);
    }
}

displayActivities();
