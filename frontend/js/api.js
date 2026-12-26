// ---- Shared helpers: every page uses these (written only in this file) ----
var API_URL = "";

// The login token saved after login.
function getToken() {
    return localStorage.getItem("tripMateToken");
}

// Sends a request to the backend and returns the JSON answer.
async function callApi(path, method, body) {
    var options = { method: method || "GET", headers: { "Content-Type": "application/json" } };
    if (getToken()) {
        options.headers["Authorization"] = "Bearer " + getToken();
    }
    if (body) {
        options.body = JSON.stringify(body);
    }
    var response = await fetch(API_URL + path, options);
    var data = await response.json();
    if (!response.ok) {
        throw new Error(data.error || "Something went wrong");
    }
    return data;
}

// Empty form fields are sent as null.
function clean(value) {
    return value === "" ? null : value;
}

// "2027-03-01T00:00:00.000Z" becomes "2027-03-01".
function dateOnly(value) {
    return value ? String(value).slice(0, 10) : "";
}

// Show a message in an element by its id.
function showText(id, message) {
    var box = document.getElementById(id);
    if (box) {
        box.textContent = message;
    }
}

// Switch a form between "add" and "edit" mode (changes the button text).
function setEditing(formId, on) {
    var button = document.getElementById(formId).querySelector("button[type=submit]");
    if (!button.dataset.original) {
        button.dataset.original = button.textContent;
    }
    button.textContent = on ? "Save Changes" : button.dataset.original;
}

// The trip the other pages work on. Saved when a trip is created or chosen.
async function getCurrentTripId() {
    var saved = localStorage.getItem("tripMateCurrentTrip");
    if (saved) {
        return saved;
    }
    var trips = await callApi("/api/trips", "GET");
    if (trips.length === 0) {
        return null;
    }
    localStorage.setItem("tripMateCurrentTrip", trips[0].id);
    return trips[0].id;
}
// ---- End of shared helpers ----
