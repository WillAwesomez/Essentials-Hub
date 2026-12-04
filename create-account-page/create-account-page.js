// Essentials Hub Create Account Page
// CMSC 447 - Principles of Software Engineering
// Section 6 Team 5

// Get information from the HTML
const form = document.getElementById("create-account-form");
const firstName = document.getElementById("first-name");
const lastName = document.getElementById("last-name");
const username = document.getElementById("username");
const password = document.getElementById("password");
const department = document.getElementById("department");
const position = document.getElementById("position");
const errorMessage = document.getElementById("error-message");

const MAX_NAME_LENGTH = 100;
const MAX_DEPARTMENT_LENGTH = 100;
const MAX_POSITION_LENGTH = 100;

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
    }
});

position.addEventListener("input", () => {
    if (isPositionValid()) {
        position.classList.remove("invalid");
    }
});

username.addEventListener("input", () => recheckCredentials(username, isUsernameValid));
password.addEventListener("input", () => recheckCredentials(password, isPasswordValid));

form.addEventListener("submit", async function (e) {
    e.preventDefault();

    // Reset previous errors
    firstName.classList.remove("invalid");
    lastName.classList.remove("invalid");
    username.classList.remove("invalid");
    password.classList.remove("invalid");
    department.classList.remove("invalid");
    position.classList.remove("invalid");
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
        email: username.value.trim(),
        password: password.value,
        department_name: department.value.trim(),
        position: position.value.trim()
    };

    try {
        const response = await fetch(
            `${window.ESSENTIALS_API_BASE}/api/users/create-account`,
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

        document.location.href =
            "../login-page/login-page.html";

    } catch (error) {
        console.error("Create account error:", error);

        errorMessage.textContent =
            "Unable to connect to the server.";
    }
});