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


//Authentication
async function initAuthUI() {
    try {
        const response = await fetch(
            "http://localhost:8000/api/auth/me",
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


async function loadProfile() {
    const userId =
        sessionStorage.getItem("user_id");

    if (!userId) {
        document.location.href =
            "../login-page/login-page.html";

        return;
    }

    try {
        const response = await fetch(
            `http://localhost:8000/api/profile/${userId}`,
            {
                credentials: "include"
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.detail ||
                "Unable to retrieve profile."
            );
        }

        firstName.value =
            data.first_name;

        lastName.value =
            data.last_name;

        username.value =
            data.email;

        position.value =
            data.position || "";

        roleDisplay.textContent =
            data.access_role.charAt(0).toUpperCase()
            + data.access_role.slice(1);

        password.value = "";

        if (data.department_id !== null) {
            const departmentResponse =
                await fetch(
                    `http://localhost:8000/api/departments/${data.department_id}`,
                    {
                        credentials: "include"
                    }
                );

            const departmentData =
                await departmentResponse.json();

            if (departmentResponse.ok) {
                department.value =
                    departmentData.department_name;
            }
        } else {
            department.value = "";
        }

    } catch (error) {
        console.error(
            "Profile load error:",
            error
        );

        errorMessage.textContent =
            "Unable to load profile.";
    }
}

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
        password: password.value || null,
        department_name: department.value.trim() || null,
        position: position.value.trim() || null
    };

    try {
        const userId =
            sessionStorage.getItem("user_id");

        const response = await fetch(
            `http://localhost:8000/api/profile/${userId}`,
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

loadProfile();