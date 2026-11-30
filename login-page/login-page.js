// Essentials Hub Login Page
// CMSC 447 - Principles of Software Engineering
// Section 6 Team 5

// Gets the login form, input fields, and error messages from the HTML
const form = document.getElementById("login-form");
const usernameInput = document.getElementById("username");
const passwordInput = document.getElementById("password");
const errorMessage = document.getElementById("error-message");

// Displays an error message and highlights the invalid fields
function showError(message, ...fields) {
    errorMessage.textContent = message;
    [usernameInput, passwordInput].forEach((f) => f.classList.remove("invalid"));
    fields.forEach((f) => f.classList.add("invalid"));
}

// Clears the error message and invalid field styles
function clearError() {
    errorMessage.textContent = "";
    [usernameInput, passwordInput].forEach((f) => f.classList.remove("invalid"));
}

// Runs when the user submits the login form
form.addEventListener("submit", async (event) => {
    event.preventDefault(); // Prevents the browser from refreshing or submitting the form normally

    const username = usernameInput.value.trim(); // Removes extra spaces
    const password = passwordInput.value;

    if (!username && !password) {
        showError("Please enter your username and password.", usernameInput, passwordInput);
        usernameInput.focus();
        return;
    }

    if (!username) {
        showError("Please enter your username.", usernameInput);
        usernameInput.focus();
        return;
    }

    if (!password) {
        showError("Please enter your password.", passwordInput);
        passwordInput.focus();
        return;
    }

    clearError(); // Clears any previous errors when both fields are filled

    const loginData = {
        email: username,
        password: password
    };

    try {
        const response = await fetch(
            "http://localhost:8000/api/auth/login",
            {
                method: "POST",
                credentials: "include",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(loginData)
            }
        );

        const data = await response.json();

        console.log("Login response status:", response.status);
        console.log("Login response data:", data);

        if (!response.ok) {
            showError(
                data.detail || "Invalid email or password.",
                usernameInput,
                passwordInput
            );
            return;
        }

        console.log("LOGIN ACCEPTED - REDIRECTING");

        sessionStorage.setItem(
            "user_id",
            data.user.user_id
        );
        
        document.location.href =
            "../visualizations-page/visualizations-page.html";

    } catch (error) {
        console.error("Login error:", error);

        showError(
            "Unable to connect to the server.",
            usernameInput,
            passwordInput
        );
    }
});

// Clears the error state as the user starts typing again
[usernameInput, passwordInput].forEach((input) => {
    input.addEventListener("input", clearError);
});