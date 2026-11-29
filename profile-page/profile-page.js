// Essentials Hub Profile Page
// CMSC 447 - Principles of Software Engineering
// Section 6 Team 5

// Get information from the HTML
const form = document.getElementById("profile-form");
const editButton = document.getElementById("edit-button");
let userRole = document.getElementById("role")
let firstName = document.getElementById("first-name");
let lastName = document.getElementById("last-name");
let username = document.getElementById("username");
let password = document.getElementById("password");
let department = document.getElementById("department");
let position = document.getElementById("position");
const errorMessage = document.getElementById("error-message");
const saveButton = document.getElementById("save-btn");
const cancelButton = document.getElementById("cancel-btn");
let currentUser = null;

// Populate profile form with user information
function populateProfile(user) {
    userRole.textContent = user.access_role;
    firstName.value = user.first_name;
    lastName.value = user.last_name;
    department.value = user.department_name ?? "";
    position.value = user.position ?? "";
    username.value = user.email;
    password.value = "";
    password.placeholder = "New password";
}

// Check user access role
async function initAuthUI() {
    try {
        const response = await fetch(
            "http://localhost:8000/api/auth/me",
            {
                method: "GET",
                credentials: "include"
            }
        );

        // If not logged in, redirect to login page
        if (response.status === 401) {
            window.location.replace("../login-page/login-page.html");
            return;
        }

        if (!response.ok) {
            throw new Error(`Unexpected status: ${response.status}`)
        }

        // Get the user
        const user = await response.json();
        currentUser = user;

        // Show navigation links allowed for this user's role
        const role = (user.access_role || "").toLowerCase();
        document.querySelectorAll("[data-roles]").forEach((navlink) => {
            const allowedRoles = navlink.dataset.roles
                .split(",")
                .map((r) => r.trim().toLowerCase());

            if (allowedRoles.includes(role)) {
                navlink.style.display = ""; // unhide the associated link
            }
        });

        // Update profile information based on user info
        populateProfile(user)

    } catch (error) {
        console.error("Failed to verify session:", error);
    }
}

document.addEventListener("DOMContentLoaded", initAuthUI);

// Enables form input fields when the user clicks the edit icon
editButton.addEventListener("click", () => {
    firstName.disabled = false;
    lastName.disabled = false;
    department.disabled = false;
    position.disabled = false;
    username.disabled = true;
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
    if (p.length == 0) return true;
    else return p.length >= 8 && /\d/.test(p) && /[^A-Za-z0-9]/.test(p);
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
    // form.reset();
    populateProfile(currentUser)
    firstName.disabled = true;
    lastName.disabled = true;
    department.disabled = true;
    position.disabled = true;
    username.disabled = true;
    password.disabled = true;
    saveButton.disabled = true;
    cancelButton.disabled = true;
    errorMessage.textContent = "";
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

    if (password.value && !isPasswordValid()) {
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
        password: password.value || null,
        department_name: department.value.trim() || null,
        position: position.value.trim() || null
    };

    try {
        const response = await fetch(
            "http://localhost:8000/api/profile",
            {
                method: "PATCH",
                credentials: "include",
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


// Call backend to logout
document.addEventListener("click", async (event) => {
    const logoutLink = event.target.closest("#logout-link")
    if (!logoutLink) return;

    event.preventDefault(); // pause immediate link navigation

    try {
        const response = await fetch(
            "http://localhost:8000/api/auth/logout",
            {
                method: "POST",
                credentials: "include"
            }
        );

        if (!response.ok) {
            console.error("Logout failed:", response.status);
        }

        // Redirect to login page, preventing the user from returning to the previous session
        window.location.replace("../login-page/login-page.html");

    } catch (error) {
        console.error("Logout error:", error);

        showError(
            "Unable to connect to the server."
        );
    }
}, true);