var companionForm = document.getElementById("companionForm");
var companionList = document.getElementById("companionList");
var companions = [];
var editId = null;

// Load companions of the current trip.
async function displayCompanions() {
    companionList.innerHTML = "";
    try {
        var tripId = await getCurrentTripId();
        if (!tripId) {
            companionList.innerHTML = "<p class='empty-message'>Create a trip first.</p>";
            return;
        }
        companions = await callApi("/api/trips/" + tripId + "/companions", "GET");
        if (companions.length === 0) {
            companionList.innerHTML = "<p class='empty-message'>No companions added yet.</p>";
            return;
        }
        companions.forEach(function (companion, index) {
            var item = document.createElement("div");
            item.className = "trip-item";
            item.innerHTML =
                "<h3>" + companion.name + "</h3>" +
                "<p>Email: " + (companion.email || "") + "</p>" +
                "<p>Phone: " + (companion.phone || "") + "</p>" +
                "<button class='button' onclick='startEdit(" + index + ")'>Edit</button> " +
                "<button class='delete-button' onclick='deleteCompanion(" + companion.id + ")'>Delete</button>";
            companionList.appendChild(item);
        });
    } catch (error) {
        companionList.innerHTML = "<p class='empty-message'>" + error.message + "</p>";
    }
}

// Fill the form with a companion so it can be changed.
function startEdit(index) {
    var companion = companions[index];
    document.getElementById("companionName").value = companion.name;
    document.getElementById("companionEmail").value = companion.email || "";
    document.getElementById("companionPhone").value = companion.phone || "";
    editId = companion.id;
    setEditing("companionForm", true);
}

// Add a companion, or save changes to the one being edited.
companionForm.addEventListener("submit", async function (event) {
    event.preventDefault();
    try {
        var tripId = await getCurrentTripId();
        if (!tripId) {
            showText("companionMessage", "Create a trip first.");
            return;
        }
        var body = {
            name: document.getElementById("companionName").value,
            email: clean(document.getElementById("companionEmail").value),
            phone: clean(document.getElementById("companionPhone").value)
        };
        if (editId) {
            await callApi("/api/trips/" + tripId + "/companions/" + editId, "PUT", body);
            showText("companionMessage", "Companion updated.");
        } else {
            await callApi("/api/trips/" + tripId + "/companions", "POST", body);
            showText("companionMessage", "Companion added.");
        }
        editId = null;
        companionForm.reset();
        setEditing("companionForm", false);
        displayCompanions();
    } catch (error) {
        showText("companionMessage", error.message);
    }
});

// Delete a companion.
async function deleteCompanion(id) {
    try {
        var tripId = await getCurrentTripId();
        await callApi("/api/trips/" + tripId + "/companions/" + id, "DELETE");
        displayCompanions();
    } catch (error) {
        showText("companionMessage", error.message);
    }
}

displayCompanions();
