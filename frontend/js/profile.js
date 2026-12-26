var profileForm = document.getElementById("profileForm");

// Load the logged in user from the backend.
async function loadProfile() {
    try {
        var user = await callApi("/api/users/me", "GET");
        document.getElementById("profileName").value = user.name || "";
        document.getElementById("profileEmail").value = user.email || "";
        document.getElementById("profileEmail").readOnly = true;
        document.getElementById("profileCity").value = user.city || "";
        document.getElementById("profileAbout").value = user.about || "";
    } catch (error) {
        showText("profileMessage", error.message + " Please log in first.");
    }
}

// Save name, city and about.
profileForm.addEventListener("submit", async function (event) {
    event.preventDefault();
    try {
        await callApi("/api/users/me", "PUT", {
            name: document.getElementById("profileName").value,
            city: clean(document.getElementById("profileCity").value),
            about: clean(document.getElementById("profileAbout").value)
        });
        showText("profileMessage", "Your profile has been saved.");
    } catch (error) {
        showText("profileMessage", error.message);
    }
});

// Delete the account and all its trips.
profileForm.insertAdjacentHTML("afterend",
    "<section class='panel'><h2>Delete Account</h2><p>This removes your account and all your trips.</p>" +
    "<button class='delete-button' id='deleteAccountButton' type='button'>Delete My Account</button>" +
    "<p id='deleteMessage' class='message'></p></section>");

document.getElementById("deleteAccountButton").addEventListener("click", async function () {
    if (!confirm("Delete your account and all trips? This cannot be undone.")) {
        return;
    }
    try {
        await callApi("/api/users/me", "DELETE");
        localStorage.removeItem("tripMateToken");
        localStorage.removeItem("tripMateUser");
        localStorage.removeItem("tripMateCurrentTrip");
        window.location.href = "index.html";
    } catch (error) {
        showText("deleteMessage", error.message);
    }
});

loadProfile();
