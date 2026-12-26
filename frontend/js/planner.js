// Show a message under a form.
function showPlanMessage(id, message) {
    document.getElementById(id).textContent = message;
}

// Plan Tour: split the budget by category and save it to the current trip.
document.getElementById("planForm").addEventListener("submit", async function (event) {
    event.preventDefault();
    var result = document.getElementById("planResult");
    try {
        var tripId = await getCurrentTripId();
        if (!tripId) {
            showPlanMessage("planMessage", "Create a trip first.");
            return;
        }
        var plan = await callApi("/api/trips/" + tripId + "/plan", "POST", {
            budget: document.getElementById("planBudget").value,
            days: document.getElementById("planDays").value,
            luxury_level: document.getElementById("planLevel").value
        });
        result.innerHTML = "<p>Per day budget: PKR " + plan.per_day_budget + "</p>";
        Object.keys(plan.breakdown).forEach(function (category) {
            var part = plan.breakdown[category];
            var item = document.createElement("div");
            item.className = "trip-item";
            item.innerHTML =
                "<h3>" + category + "</h3>" +
                "<p>PKR " + part.amount + " total | PKR " + part.per_day + " per day</p>";
            result.appendChild(item);
        });
        showPlanMessage("planMessage", "Plan saved to your trip.");
    } catch (error) {
        showPlanMessage("planMessage", error.message);
    }
});

// Recommendations: sample destinations filtered by days, budget and style.
document.getElementById("recommendForm").addEventListener("submit", async function (event) {
    event.preventDefault();
    var list = document.getElementById("recList");
    list.innerHTML = "";
    try {
        var params = new URLSearchParams({ days: document.getElementById("recDays").value });
        var maxBudget = document.getElementById("recMaxBudget").value;
        var level = document.getElementById("recLevel").value;
        if (maxBudget) params.append("max_budget", maxBudget);
        if (level) params.append("luxury_level", level);

        var picks = await callApi("/api/recommendations?" + params.toString(), "GET");
        if (picks.length === 0) {
            list.innerHTML = "<p class='empty-message'>No destinations match. Try a bigger budget.</p>";
            return;
        }
        picks.forEach(function (pick) {
            var item = document.createElement("div");
            item.className = "trip-item";
            item.innerHTML =
                "<h3>" + pick.name + "</h3>" +
                "<p>Style: " + pick.luxury_level + "</p>" +
                "<p>Estimated total: USD " + pick.estimated_total + " (USD " + pick.cost_per_day + " per day)</p>";
            list.appendChild(item);
        });
        showPlanMessage("recMessage", "Found " + picks.length + " destinations.");
    } catch (error) {
        showPlanMessage("recMessage", error.message);
    }
});
