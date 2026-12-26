
// Find the login form and registration form.
var loginForm = document.getElementById("loginForm");
var registerForm = document.getElementById("registerForm");

// Show a message on the page.
function showMessage(message) {
    var messageBox = document.getElementById("formMessage");
    if (messageBox) {
        messageBox.textContent = message;
    }
}

// Register a new account in the backend.
if (registerForm) {
    registerForm.addEventListener("submit", async function (event) {
        event.preventDefault();
        try {
            await callApi("/api/auth/register", "POST", {
                name: document.getElementById("name").value,
                email: document.getElementById("email").value,
                password: document.getElementById("password").value
            });
            showMessage("Account created! You can now log in.");
            registerForm.reset();
        } catch (error) {
            showMessage(error.message);
        }
    });
}

// Log in with the backend and save the token.
if (loginForm) {
    loginForm.addEventListener("submit", async function (event) {
        event.preventDefault();
        try {
            var data = await callApi("/api/auth/login", "POST", {
                email: document.getElementById("email").value,
                password: document.getElementById("password").value
            });
            // The token is what proves who is logged in for every later request.
            localStorage.setItem("tripMateToken", data.token);
            localStorage.setItem("tripMateUser", JSON.stringify({ id: data.user.id, name: data.user.name, email: data.user.email }));
            window.location.href = "dashboard.html";
        } catch (error) {
            showMessage(error.message);
        }
    });
}
