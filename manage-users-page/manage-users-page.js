// Essentials Hub Manage-Users Page
// CMSC 447 - Principles of Software Engineering
// Section 6 Team 5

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

    const accountData = {
        email: email.value.trim(),
        access_role: roleDisplay.textContent
    };

    try {
        const response = await fetch(
            "http://127.0.0.1:8000/api/users/invite",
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
                errorMessage.textContent = "Unable to create account.";
            }

            return;
        }
        
        alert('Success! An email invitation has been sent to ' + email.value.trim() + '.');

        // Reset the invitation options
        form.reset();
        roleDisplay.textContent = "Select role";
        inviteButton.disabled = true;

    } catch (error) {
        console.error("Create account error:", error);

        errorMessage.textContent =
            "Unable to connect to the server.";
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