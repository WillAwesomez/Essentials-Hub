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
const roleDisplay = document.getElementById("role");

let currentUser = null;

const MAX_NAME_LENGTH = 100;
const MAX_DEPARTMENT_LENGTH = 100;
const MAX_POSITION_LENGTH = 100;

// Populates the profile form with the current user's data.
// This function is shared by initial page loading, Cancel, and Save.
function populateProfile(user) {
    firstName.value =
        user.first_name;

    lastName.value =
        user.last_name;

    username.value =
        user.email;

    department.value =
        user.department_name || "";

    position.value =
        user.position || "";

    roleDisplay.textContent =
        user.access_role;

    password.value = "";
}

//Authentication
async function initAuthUI() {
    try {
        const response = await fetch(
            `${window.ESSENTIALS_API_BASE}/api/auth/me`,
            {
                credentials: "include"
            }
        );

        if (response.status === 401) {
            window.location.replace(
                "../login-page/login-page.html"
            );

            return null;
        }

        if (!response.ok) {
            throw new Error(
                `Unexpected status: ${response.status}`
            );
        }

        const user = await response.json();

        currentUser = user;

        const role =
            (user.access_role || "")
                .toLowerCase();

        document
            .querySelectorAll("[data-roles]")
            .forEach((navLink) => {
                const allowedRoles =
                    navLink.dataset.roles
                        .split(",")
                        .map(
                            (item) =>
                                item.trim()
                                    .toLowerCase()
                        );

                if (
                    allowedRoles.includes(role)
                ) {
                    navLink.style.display = "";
                }
            });

        populateProfile(user);

        return user;

    } catch (error) {
        console.error(
            "Failed to verify session:",
            error
        );

        return null;
    }
}

document.addEventListener(
    "DOMContentLoaded",
    initAuthUI
);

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
    return p.length >= 8 && /\d/.test(p) && /[^A-Za-z0-9]/.test(p);
}

function isNameValid(input) {
    const value = input.value.trim();

    return (
        value.length > 0
        && value.length <= MAX_NAME_LENGTH
    );
}

function isDepartmentValid() {
    return (
        department.value.trim().length
        <= MAX_DEPARTMENT_LENGTH
    );
}

function isPositionValid() {
    return (
        position.value.trim().length
        <= MAX_POSITION_LENGTH
    );
}

// Re-checks the first-name and last-name fields as the user types and clears the error once valid
function recheckName(input) {
    if (!input.classList.contains("invalid")) return;

    if (isNameValid(input)) {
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

department.addEventListener("input", () => {
    if (isDepartmentValid()) {
        department.classList.remove("invalid");

        if (
            !firstName.classList.contains("invalid")
            && !lastName.classList.contains("invalid")
        ) {
            errorMessage.textContent = "";
        }
    }
});

position.addEventListener("input", () => {
    if (isPositionValid()) {
        position.classList.remove("invalid");
    }
});

username.addEventListener("input", () => recheckCredentials(username, isUsernameValid));
password.addEventListener("input", () => recheckCredentials(password, isPasswordValid));

// Enable the save button when the user changes an input
form.addEventListener("change", () => {
    saveButton.disabled = false;
})

// Reset the form when the user clicks the cancel button
cancelButton.addEventListener("click", () => {
    if (currentUser) {
        populateProfile(currentUser);
    }
    firstName.disabled = true;
    lastName.disabled = true;
    department.disabled = true;
    position.disabled = true;
    username.disabled = true;
    password.disabled = true;
    saveButton.disabled = true;
    cancelButton.disabled = true;
    department.classList.remove("invalid");
    position.classList.remove("invalid");
    errorMessage.textContent = "";
})

form.addEventListener("submit", async function (e) {
    e.preventDefault();

    // Reset previous errors
    firstName.classList.remove("invalid");
    lastName.classList.remove("invalid");
    username.classList.remove("invalid");
    password.classList.remove("invalid");
    department.classList.remove("invalid");
    errorMessage.textContent = "";

    let hasNameError = false;
    let hasDepartmentError = false;
    let hasPositionError = false;
    let hasCredentialsError = false;

    if (!isNameValid(firstName)) {
        firstName.classList.add("invalid");
        hasNameError = true;
    }

    if (!isNameValid(lastName)) {
        lastName.classList.add("invalid");
        hasNameError = true;
    }

    if (!isDepartmentValid()) {
        department.classList.add("invalid");
        hasDepartmentError = true;
    }

    if (!isPositionValid()) {
        position.classList.add("invalid");
        hasPositionError = true;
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
        errorMessage.textContent =
            "Invalid name; first and last names must be between 1 and 100 characters.";
        return;
    } else if (hasDepartmentError) {
        errorMessage.textContent =
            "Invalid department; department name must be 100 characters or fewer.";
        return;
    } else if (hasPositionError) {
        errorMessage.textContent =
            "Invalid position; position must be 100 characters or fewer.";
        return;
    }

    const accountData = {
        first_name: firstName.value.trim(),
        last_name: lastName.value.trim(),
        password: password.value || null,
        department_name: department.value.trim() || null,
        position: position.value.trim() || null
    };

    try {
        const response = await fetch(
            `${window.ESSENTIALS_API_BASE}/api/profile`,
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

        const currentUserResponse = await fetch(
            `${window.ESSENTIALS_API_BASE}/api/auth/me`,
            {
                credentials: "include"
            }
        );

        if (currentUserResponse.ok) {
            currentUser =
                await currentUserResponse.json();

            populateProfile(currentUser);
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

// Logs the current user out and clears the session
const logoutLink =
    document.getElementById("logout-link");

logoutLink.addEventListener(
    "click",
    async function (event) {
        event.preventDefault();

        try {
            const response = await fetch(
                `${window.ESSENTIALS_API_BASE}/api/auth/logout`,
                {
                    method: "POST",
                    credentials: "include"
                }
            );

            if (!response.ok) {
                throw new Error(
                    "Unable to log out."
                );
            }

            // Temporary cleanup while some pages still use sessionStorage
            sessionStorage.removeItem(
                "user_id"
            );

            window.location.replace(
                "../login-page/login-page.html"
            );

        } catch (error) {
            console.error(
                "Logout error:",
                error
            );

            alert(
                "Unable to log out. Please try again."
            );
        }
    }
);
