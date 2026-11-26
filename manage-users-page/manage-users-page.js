// Essentials Hub Manage-Users Page
// CMSC 447 - Principles of Software Engineering
// Section 6 Team 5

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
        const role = (user.access_role || "").toLowerCase();

        // Show navigation links allowed for this user's role
        document.querySelectorAll("[data-roles]").forEach((navlink) => {
            const allowedRoles = navlink.dataset.roles
                .split(",")
                .map((r) => r.trim().toLowerCase());

            if (allowedRoles.includes(role)) {
                navlink.style.display = ""; // unhide the associated link
            }
        });

    } catch (error) {
        console.error("Failed to verify session:", error);
    }
}

document.addEventListener("DOMContentLoaded", initAuthUI);

// ----- INVITATION: ROLE SELECT -----

// Get information from the HTML
const roleTrigger = document.getElementById("role-button");
const roleOption = document.getElementById("role-option");
const roleDisplay = document.getElementById("role-display");
let isRoleOpen = false; // is the role dropdown open?
let isRoleSelected = false; // has a role been selected?

// Opens the role dropdown
function openRole() {
    isRoleOpen = true;
    roleOption.classList.add("open");
    roleTrigger.classList.add("open");
}

// Closes the role dropdown
function closeRole() {
    isRoleOpen = false;
    roleOption.classList.remove("open");
    roleTrigger.classList.remove("open");
}

// Toggles between opening and closing the role dropdown on click
roleTrigger.addEventListener("click", () => { isRoleOpen ? closeRole() : openRole(); });

// Updates the role-button display with the role selected
function updateRoleButton(roleTitle) {
    roleDisplay.textContent = roleTitle;
    isRoleSelected = true;
    closeRole(); // close the dropdown
    enableInviteButton(); // attempt to enable the invite-user button
}


// ----- INVITATION: EMAIL INPUT -----

// Get information from the HTML
const form = document.getElementById("invite-user-form");
const email = document.getElementById("email");
const errorMessage = document.getElementById("error-message");
const successMessage = document.getElementById("success-message");
let hasEmailError = false;

// Email address: must end with @umbc.edu
function isEmailValid() {
    return /^[^\s@]+@umbc\.edu$/i.test(email.value.trim());
}

// Re-checks the email field as the user types and clears the error once valid
function recheckCredentials(input, isValid) {
    if (!input.classList.contains("invalid")) return;

    if (isValid()) {
        input.classList.remove("invalid");
        hasEmailError = false;
    }

    // Remove the message once neither field is flagged anymore
    if (!email.classList.contains("invalid")) {
        errorMessage.textContent = "";
    }
}

// Checks the email again whenever the user types
email.addEventListener("input", () => recheckCredentials(email, isEmailValid));

form.addEventListener("submit", async function (e) {
    e.preventDefault();

    // Reset previous errors
    email.classList.remove("invalid");
    errorMessage.textContent = "";

    if (!isEmailValid()) {
        email.classList.add("invalid");
        errorMessage.textContent = "Invalid email; please try again.";
        hasEmailError = true;
        return;
    }

    // TODO: Add call to backend to send email invitation and add user to the database
    alert('Success! An email invitation has been sent to ' + email.value.trim() + '.');
    
    // Reset the invitation options
    form.reset();
    roleDisplay.textContent = "Select role";
    inviteButton.disabled = true;
});


// ----- INVITATION: EMAIL SEND -----

// Get information from the HTML
const inviteButton = document.getElementById("invite-button");

// Enable the invite-user button if all options have been selected
function enableInviteButton() {
    if (isRoleSelected) {
        inviteButton.disabled = false;
    } else {
        inviteButton.disabled = true;
    }
}

// Closes the dropdown when the user clicks outside of it
document.addEventListener("click", (event) => {
    const path = event.composedPath();

    if (isRoleOpen &&
        !path.includes(roleTrigger) &&
        !path.includes(roleOption)) {

        closeRole();
    }
});


// ----- ROLE UPDATE -----

// Displays an alert when the user updates a user's role, then updates the database
document.querySelectorAll(".role-button").forEach(button => {
    button.addEventListener("change", function () {
        const row = this.closest("tr");
        const user = row.cells[1].textContent;
        const newRole = this.value;

        // Display a warning message
        alert(`${user}'s role was changed to ${newRole}.`);
        
        // TODO: Update the user's role in the database
    })
})


// ----- USER REMOVAL -----

// Displays a specific warning when the user clicks a remove button, then removes the selected user
document.querySelectorAll(".remove-button").forEach(button => {
    button.addEventListener("click", function () {
        // Find the row and user for the clicked button
        const row = this.closest("tr");
        const user = row.cells[1].textContent;

        // Display a warning message
        const confirmed = confirm(`Warning: You cannot undo a deletion.\nAre you sure you want to remove ${user}?`);
        if (confirmed) {
            row.remove();

            // TODO: Delete the user from the database
        }
    })
})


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