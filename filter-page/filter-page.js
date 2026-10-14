// Essentials Hub Filter Page
// CMSC 447 - Principles of Software Engineering
// Section 6 Team 5

// Gets the filtering options, input fields, and error messages from the HTML
const table = document.getElementById("filter-table");
const errorMessage = document.getElementById("error-message");

// Show the chart dropdown menu when the user clicks it
function selectChart() {
    let chartDropdown = document.getElementById("chart-option");
    if (chartDropdown.style.display == "block") {
        chartDropdown.style.display = "none";
    } else {
        chartDropdown.style.display = "block";
    }
}

// Show the date-range dropdown menu when the user clicks it
function selectDateRange() {
    let dateRangeDropdown = document.getElementById("date-range-option");
    if (dateRangeDropdown.style.display == "block") {
        dateRangeDropdown.style.display = "none";
    } else {
        dateRangeDropdown.style.display = "block";
    }
}

// Re-checks a flagged field as the user types and clears its error once it's valid
function recheck(input, isValid) {
    if (!input.classList.contains("invalid")) return;

    if (isValid()) {
        input.classList.remove("invalid");
    }

    // Remove the message once neither field is flagged anymore
    if (!username.classList.contains("invalid") && !password.classList.contains("invalid")) {
        errorMessage.textContent = "";
    }
}

// Checks the username and password again whenever the user types
username.addEventListener("input", () => recheck(username, isUsernameValid));
password.addEventListener("input", () => recheck(password, isPasswordValid));

form.addEventListener("submit", function (e) {
    e.preventDefault();

    // Reset previous errors
    username.classList.remove("invalid");
    password.classList.remove("invalid");
    errorMessage.textContent = "";

    let hasError = false;

    if (!isUsernameValid()) {
        username.classList.add("invalid"); // Adds the CSS class that highlights the field
        hasError = true;
    }

    if (!isPasswordValid()) {
        password.classList.add("invalid");
        hasError = true;
    }

    // Error Message
    if (hasError) {
        errorMessage.textContent = "Invalid credentials; please try again";
        return;
    }
});