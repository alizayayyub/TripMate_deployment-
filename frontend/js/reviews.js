var reviewForm = document.getElementById("reviewForm");
var reviewList = document.getElementById("reviewList");
var rows = [];
var editRow = null;

// Load reviews of the current trip. The place name comes from the destinations table.
async function displayReviews() {
    reviewList.innerHTML = "";
    try {
        var tripId = await getCurrentTripId();
        if (!tripId) {
            reviewList.innerHTML = "<p class='empty-message'>Create a trip first.</p>";
            return;
        }
        var places = await callApi("/api/trips/" + tripId + "/destinations", "GET");
        var reviews = await callApi("/api/trips/" + tripId + "/reviews", "GET");

        rows = reviews.map(function (review) {
            var place = places.find(function (p) { return p.id === review.destination_id; }) || {};
            return { review: review, place: place };
        });
        if (rows.length === 0) {
            reviewList.innerHTML = "<p class='empty-message'>No reviews posted yet.</p>";
            return;
        }
        rows.forEach(function (row, index) {
            var item = document.createElement("div");
            item.className = "trip-item";
            item.innerHTML =
                "<h3>" + (row.place.name || "Place") + "</h3>" +
                "<p>Rating: " + row.review.rating + " out of 5</p>" +
                "<p>" + (row.review.review_text || "") + "</p>" +
                "<button class='button' onclick='startEdit(" + index + ")'>Edit</button> " +
                "<button class='delete-button' onclick='deleteReview(" + row.review.id + ")'>Delete</button>";
            reviewList.appendChild(item);
        });
    } catch (error) {
        reviewList.innerHTML = "<p class='empty-message'>" + error.message + "</p>";
    }
}

// Fill the form with a review so it can be changed.
function startEdit(index) {
    var row = rows[index];
    document.getElementById("reviewPlace").value = row.place.name || "";
    document.getElementById("reviewRating").value = row.review.rating;
    document.getElementById("reviewText").value = row.review.review_text || "";
    editRow = row;
    setEditing("reviewForm", true);
}

// Add a review (place first, then review), or save changes to the one being edited.
reviewForm.addEventListener("submit", async function (event) {
    event.preventDefault();
    try {
        var tripId = await getCurrentTripId();
        if (!tripId) {
            showText("reviewMessage", "Create a trip first.");
            return;
        }
        var placeName = document.getElementById("reviewPlace").value;
        var reviewBody = {
            rating: Number(document.getElementById("reviewRating").value),
            review_text: clean(document.getElementById("reviewText").value)
        };
        if (editRow) {
            if (editRow.place.id) {
                await callApi("/api/trips/" + tripId + "/destinations/" + editRow.place.id, "PUT", { name: placeName });
            }
            await callApi("/api/trips/" + tripId + "/reviews/" + editRow.review.id, "PUT", reviewBody);
            showText("reviewMessage", "Review updated.");
        } else {
            var place = await callApi("/api/trips/" + tripId + "/destinations", "POST", { name: placeName });
            reviewBody.destination_id = place.id;
            await callApi("/api/trips/" + tripId + "/reviews", "POST", reviewBody);
            showText("reviewMessage", "Your review has been posted.");
        }
        editRow = null;
        reviewForm.reset();
        setEditing("reviewForm", false);
        displayReviews();
    } catch (error) {
        showText("reviewMessage", error.message);
    }
});

// Delete a review.
async function deleteReview(id) {
    try {
        var tripId = await getCurrentTripId();
        await callApi("/api/trips/" + tripId + "/reviews/" + id, "DELETE");
        displayReviews();
    } catch (error) {
        showText("reviewMessage", error.message);
    }
}

displayReviews();
