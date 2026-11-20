// Essentials Hub Profile Page
// CMSC 447 - Principles of Software Engineering
// Section 6 Team 5

// Get information from the HTML
const form = document.getElementById("profile-form");
const editButton = document.getElementById("edit-button");
const firstName = document.getElementById("first-name");
const lastName = document.getElementById("last-name");
const username = document.getElementById("username");
const password = document.getElementById("password");
const department = document.getElementById("department");
const position = document.getElementById("position");
const errorMessage = document.getElementById("error-message");
const saveButton = document.getElementById("save-btn");
const cancelButton = document.getElementById("cancel-btn");

// Enables form input fields when the user clicks the edit icon
editButton.addEventListener("click", () => {
    firstName.disabled = false;
    lastName.disabled = false;
    department.disabled = false;
    position.disabled = false;
    username.disabled = false;
    password.disabled = false;
    cancelButton.disabled = false;
})

// Username: must end with @umbc.edu
function isUsernameValid() {
    return /^[^\s@]+@umbc\.edu$/i.test(username.value.trim());
}

// Password: 8+ characters, at least one number and one special character
function isPasswordValid() {
    const p = password.value;
    return p.length >= 8 && /\d/.test(p) && /[^A-Za-z0-9]/.test(p);
}

// Re-checks the first-name and last-name fields as the user types and clears the error once valid
function recheckName(input) {
    if (!input.classList.contains("invalid")) return;

    if (input.value.trim()) {
        input.classList.remove("invalid");
    }

    // Remove the message once neither field is flagged anymore
    if (!firstName.classList.contains("invalid") && !lastName.classList.contains("invalid")) {
        errorMessage.textContent = "";
    }
}

// Re-checks the username and password fields as the user types and clears the error once valid
function recheckCredentials(input, isValid) {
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
firstName.addEventListener("input", () => recheckName(firstName));
lastName.addEventListener("input", () => recheckName(lastName));
username.addEventListener("input", () => recheckCredentials(username, isUsernameValid));
password.addEventListener("input", () => recheckCredentials(password, isPasswordValid));

// Enable the save button when the user changes an input
form.addEventListener("change", () => {
    saveButton.disabled = false;
})

// Reset the form when the user clicks the cancel button
cancelButton.addEventListener("click", () => {
    form.reset();
    firstName.disabled = true;
    lastName.disabled = true;
    department.disabled = true;
    position.disabled = true;
    username.disabled = true;
    password.disabled = true;
    saveButton.disabled = true;
    cancelButton.disabled = true;
})

form.addEventListener("submit", async function (e) {
    e.preventDefault();

    // Reset previous errors
    firstName.classList.remove("invalid");
    lastName.classList.remove("invalid");
    username.classList.remove("invalid");
    password.classList.remove("invalid");
    errorMessage.textContent = "";

    let hasNameError = false;
    let hasCredentialsError = false;

    if (!firstName.value.trim()) {
        firstName.classList.add("invalid"); // Adds the CSS class that highlights the field
        hasNameError = true;
    }

    if (!lastName.value.trim()) {
        lastName.classList.add("invalid"); // Adds the CSS class that highlights the field
        hasNameError = true;
    }

    if (!isUsernameValid()) {
        username.classList.add("invalid");
        hasCredentialsError = true;
    }

    if (!isPasswordValid()) {
        password.classList.add("invalid");
        hasCredentialsError = true;
    }

    // Error messages
    if (hasCredentialsError) {
        errorMessage.textContent = "Invalid credentials; please try again.";
        return;
    } else if (hasNameError) {
        errorMessage.textContent = "Invalid name; please try again.";
        return;
    }

    const accountData = {
        first_name: firstName.value.trim(),
        last_name: lastName.value.trim(),
        email: username.value.trim(),
        password: password.value,
        department: department.value.trim(),
        position: position.value.trim()
    };

    // TODO: Convert to API call to update account details in USER table
    try {
        const response = await fetch(
            "http://127.0.0.1:8000/api/users",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(accountData)
            }
        );

        const data = await response.json();

        if (!response.ok) {
            if (typeof data.detail === "string") {
                errorMessage.textContent = data.detail;
            } else {
                errorMessage.textContent = "Unable to update profile.";
            }

            return;
        }

        // Disable all the inputs again
        firstName.disabled = true;
        lastName.disabled = true;
        department.disabled = true;
        position.disabled = true;
        username.disabled = true;
        password.disabled = true;
        saveButton.disabled = true;
        cancelButton.disabled = true;

    } catch (error) {
        console.error("Profile-update error:", error);

        errorMessage.textContent =
            "Unable to connect to the server.";
    }
});