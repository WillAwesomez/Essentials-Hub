// Essentials Hub Manage-Users Page
// CMSC 447 - Principles of Software Engineering
// Section 6 Team 5

//Authentication

let currentUserId = null;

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

        const role =
            (user.access_role || "")
                .toLowerCase();

        // only admins may access the manage users page
        if (role !== "administrator") {
            window.location.replace(
                "../visualizations-page/visualizations-page.html"
            );

            return null;
        }

        currentUserId = user.user_id;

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


// ----- INVITATION: ROLE SELECT -----

// Get information from the HTML
const roleTrigger = document.getElementById("role-button");
const roleOption = document.getElementById("role-option");
const roleDisplay = document.getElementById("role-display");
const userTableBody = document.getElementById("user-table-body");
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
            `${window.ESSENTIALS_API_BASE}/api/users/invite`,
            {
                method: "POST",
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

function createRoleOption(
    value,
    currentRole
) {
    const option =
        document.createElement("option");

    option.value = value;
    option.textContent = value;

    if (currentRole === value) {
        option.selected = true;
    }

    return option;
}

function createUserRow(
    user,
    currentUserId
) {
    const row =
        document.createElement("tr");

    row.dataset.userId = user.user_id;

    // Profile image
    const imageCell =
        document.createElement("td");

    const circle =
        document.createElement("div");

    circle.className = "user-circle";

    const image =
        document.createElement("img");

    image.className = "user-img";
    image.src = "profile_default.PNG";
    image.alt = "Profile image";

    circle.appendChild(image);
    imageCell.appendChild(circle);

    // User name
    const nameCell =
        document.createElement("td");

    nameCell.style.fontWeight = "bold";

    const isCurrentUser =
        user.user_id === currentUserId;

    nameCell.textContent =
        `${user.first_name} ${user.last_name}` +
        (isCurrentUser ? " (You)" : "");

    // Position
    const positionCell =
        document.createElement("td");

    const department = user.department_name ?? "N/A";
    const position = user.position ?? "N/A";

    positionCell.textContent =
        `${department}, ${position}`;
        
    // Role
    const roleCell =
        document.createElement("td");

    // Options
    const optionsCell =
        document.createElement("td");

    if (isCurrentUser) {
        roleCell.textContent = user.access_role;

    } else {
        const roleSelect =
            document.createElement("select");

        roleSelect.className =
            "role-button";

        roleSelect.appendChild(
            createRoleOption(
                "Viewer",
                user.access_role
            )
        );

        roleSelect.appendChild(
            createRoleOption(
                "Contributor",
                user.access_role
            )
        );

        roleSelect.appendChild(
            createRoleOption(
                "Administrator",
                user.access_role
            )
        );

        roleSelect.addEventListener(
            "change",
            async function () {
                const previousRole =
                    user.access_role;

                const newRole =
                    this.value;

                try {
                    this.disabled = true;

                    const updatedUser =
                        await updateUserRole(
                            user.user_id,
                            newRole
                        );

                    // Keep our local user object
                    // synchronized with the database.
                    user.access_role =
                        updatedUser.access_role;

                    alert(
                        `${user.first_name} ` +
                        `${user.last_name}'s role ` +
                        `was changed to ` +
                        `${updatedUser.access_role}.`
                    );

                } catch (error) {
                    console.error(
                        "Role update error:",
                        error
                    );

                    // Put the dropdown back to its
                    // database value if the update failed.
                    this.value =
                        previousRole;

                    alert(
                        error.message
                    );

                } finally {
                    this.disabled = false;
                }
            }
        );

        roleCell.appendChild(
            roleSelect
        );

        const removeButton =
            document.createElement("button");

        removeButton.className =
            "remove-button";

        removeButton.textContent =
            "Remove";
        
        removeButton.addEventListener(
            "click",
            async function () {
                const fullName =
                    `${user.first_name} ${user.last_name}`;

                const confirmed = confirm(
                    "Warning: You cannot undo a deletion.\n" +
                    `Are you sure you want to remove ${fullName}?`
                );

                if (!confirmed) {
                    return;
                }

                try {
                    removeButton.disabled = true;

                    const result =
                        await removeUser(
                            user.user_id
                        );

                    row.remove();

                    alert(
                        result.message
                    );

                } catch (error) {
                    console.error(
                        "User removal error:",
                        error
                    );

                    removeButton.disabled = false;

                    alert(
                        error.message
                    );
                }
            }
        );

        optionsCell.appendChild(
            removeButton
        );
    }

    row.appendChild(imageCell);
    row.appendChild(nameCell);
    row.appendChild(positionCell);
    row.appendChild(roleCell);
    row.appendChild(optionsCell);

    return row;
}

async function loadUsers() {
    try {
        const response = await fetch(
            `${window.ESSENTIALS_API_BASE}/api/users`,
            {
                credentials: "include"
            }
        );

        const users =
            await response.json();

        if (!response.ok) {
            throw new Error(
                "Unable to retrieve users."
            );
        }

        userTableBody.innerHTML = "";

        users.forEach(user => {
            const row =
                createUserRow(
                    user,
                    currentUserId
                );

            userTableBody.appendChild(
                row
            );
        });

    } catch (error) {
        console.error(
            "User loading error:",
            error
        );
    }
}

async function updateUserRole(
    userId,
    newRole
) {
    const response = await fetch(
        `${window.ESSENTIALS_API_BASE}/api/users/${userId}/role`,
        {
            method: "PATCH",
            credentials: "include",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                access_role: newRole
            })
        }
    );

    const data = await response.json();

    if (!response.ok) {
        throw new Error(
            data.detail ||
            "Unable to update user role."
        );
    }

    return data;
}

async function removeUser(userId) {
    const response = await fetch(
        `${window.ESSENTIALS_API_BASE}/api/users/${userId}`,
        {
            method: "DELETE",
            credentials: "include"
        }
    );

    const data = await response.json();

    if (!response.ok) {
        throw new Error(
            data.detail ||
            "Unable to remove user."
        );
    }

    return data;
}


async function initializePage() {
    const user = await initAuthUI();

    if (!user) {
        return;
    }

    await loadUsers();
}

document.addEventListener(
    "DOMContentLoaded",
    initializePage
);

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