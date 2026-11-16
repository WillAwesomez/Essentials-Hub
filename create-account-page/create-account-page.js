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

// Re-checks the department and position fields as the user types and clears the error once valid
function recheckProfile(input) {
    if (!input.classList.contains("invalid")) return;

    if (input.value.trim()) {
        input.classList.remove("invalid");
    }

    // Remove the message once neither field is flagged anymore
    if (!department.classList.contains("invalid") && !position.classList.contains("invalid")) {
        errorMessage.textContent = "";
    } else if (errorMessage.textContent === DEPARTMENT_ERROR || errorMessage.textContent === POSITION_ERROR) {
        // Switch to the message for whichever field is still flagged
        errorMessage.textContent = department.classList.contains("invalid") ? DEPARTMENT_ERROR : POSITION_ERROR;
    }
}

// Checks the username and password again whenever the user types
firstName.addEventListener("input", () => recheckName(firstName));
lastName.addEventListener("input", () => recheckName(lastName));
username.addEventListener("input", () => recheckCredentials(username, isUsernameValid));
password.addEventListener("input", () => recheckCredentials(password, isPasswordValid));
department.addEventListener("input", () => recheckProfile(department));
position.addEventListener("input", () => recheckProfile(position));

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
    let hasCredentialsError = false;
    let hasDepartmentError = false;
    let hasPositionError = false;

    if (!firstName.value.trim()) {
        firstName.classList.add("invalid"); // Adds the CSS class that highlights the field
        hasNameError = true;
    }

    if (!lastName.value.trim()) {
        lastName.classList.add("invalid"); // Adds the CSS class that highlights the field
        hasNameError = true;
    }

    if (!department.value.trim()) {
        department.classList.add("invalid");
        hasDepartmentError = true;
    }

    if (!position.value.trim()) {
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
        errorMessage.textContent = "Invalid name; please try again.";
        return;
    } else if (hasDepartmentError) {
        errorMessage.textContent = "Empty input; please try again.";
        return;
    } else if (hasPositionError) {
        errorMessage.textContent = "Empty input; please try again.";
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