var expenseForm = document.getElementById("expenseForm");
var expenseList = document.getElementById("expenseList");
var expenses = [];
var editId = null;

// Load expenses of the current trip, with the total.
async function displayExpenses() {
    expenseList.innerHTML = "";
    try {
        var tripId = await getCurrentTripId();
        if (!tripId) {
            expenseList.innerHTML = "<p class='empty-message'>Create a trip first.</p>";
            return;
        }
        expenses = await callApi("/api/trips/" + tripId + "/expenses", "GET");
        var total = 0;
        if (expenses.length === 0) {
            expenseList.innerHTML = "<p class='empty-message'>No expenses added yet.</p>";
        }
        expenses.forEach(function (expense, index) {
            total = total + Number(expense.amount);
            var item = document.createElement("div");
            item.className = "trip-item";
            item.innerHTML =
                "<h3>" + expense.category + "</h3>" +
                "<p>Amount: PKR " + expense.amount + "</p>" +
                "<p>Date: " + dateOnly(expense.expense_date) + "</p>" +
                "<button class='button' onclick='startEdit(" + index + ")'>Edit</button> " +
                "<button class='delete-button' onclick='deleteExpense(" + expense.id + ")'>Delete</button>";
            expenseList.appendChild(item);
        });
        document.getElementById("expenseTotal").textContent = total;
    } catch (error) {
        expenseList.innerHTML = "<p class='empty-message'>" + error.message + "</p>";
    }
}

// Fill the form with an expense so it can be changed.
function startEdit(index) {
    var expense = expenses[index];
    document.getElementById("expenseName").value = expense.category;
    document.getElementById("expenseAmount").value = expense.amount;
    document.getElementById("expenseDate").value = dateOnly(expense.expense_date);
    editId = expense.id;
    setEditing("expenseForm", true);
}

// Add an expense, or save changes to the one being edited.
expenseForm.addEventListener("submit", async function (event) {
    event.preventDefault();
    try {
        var tripId = await getCurrentTripId();
        if (!tripId) {
            showText("expenseMessage", "Create a trip first.");
            return;
        }
        var body = {
            category: document.getElementById("expenseName").value,
            amount: document.getElementById("expenseAmount").value,
            expense_date: clean(document.getElementById("expenseDate").value)
        };
        if (editId) {
            await callApi("/api/trips/" + tripId + "/expenses/" + editId, "PUT", body);
            showText("expenseMessage", "Expense updated.");
        } else {
            await callApi("/api/trips/" + tripId + "/expenses", "POST", body);
            showText("expenseMessage", "Expense added.");
        }
        editId = null;
        expenseForm.reset();
        setEditing("expenseForm", false);
        displayExpenses();
    } catch (error) {
        showText("expenseMessage", error.message);
    }
});

// Delete an expense.
async function deleteExpense(id) {
    try {
        var tripId = await getCurrentTripId();
        await callApi("/api/trips/" + tripId + "/expenses/" + id, "DELETE");
        displayExpenses();
    } catch (error) {
        showText("expenseMessage", error.message);
    }
}

displayExpenses();
