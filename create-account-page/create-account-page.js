// Essentials Hub Create Account Page
// CMSC 447 - Principles of Software Engineering
// Section 6 Team 5

// Get information from the HTML
const form = document.getElementById("create-account-form");
const firstName = document.getElementById("first-name");
const lastName = document.getElementById("last-name");
const username = document.getElementById("username");
const password = document.getElementById("password");
const errorMessage = document.getElementById("error-message");

// Username: must end with @umbc.edu
function isUsernameValid() {
    return /^[^\s@]+@umbc\.edu$/i.test(username.value.trim());
}

// Password: 8+ characters, at least one number and one special character
function isPasswordValid() {
    const p = password.value;
    return p.length >= 8 && /\d/.test(p) && /[^A-Za-z0-9]/.test(p);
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
    firstName.classList.remove("invalid");
    lastName.classList.remove("invalid");
    username.classList.remove("invalid");
    password.classList.remove("invalid");
    errorMessage.textContent = "";

    let hasError = false;

    if (!firstName.value) {
        firstName.classList.add("invalid"); // Adds the CSS class that highlights the field
        hasError = true;
    }

    if (!lastName.value) {
        lastName.classList.add("invalid"); // Adds the CSS class that highlights the field
        hasError = true;
    }

    if (!isUsernameValid()) {
        username.classList.add("invalid");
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

    // TODO: Replace this with a real request to backend
    let name = firstName.value + " " + lastName.value; // concatenate first name and last name
    console.log("Account created for:", username);

    // Transition to login page
    document.location.href = "../login-page/login-page.html";
});
