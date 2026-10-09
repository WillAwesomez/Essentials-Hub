// Essentials Hub Create Account Page
// CMSC 447 - Principles of Software Engineering
// Section 6 Team 5

// Get information from the HTML
const form = document.getElementById("create-account-form");
const username = document.getElementById("username");
const password = document.getElementById("password");
const errorMessage = document.getElementById("error-message");

// Validate the user's input when the form is submitted
form.addEventListener("submit", function (e) {
  e.preventDefault();

  let hasError = false;
 
  // Username Check: must end with @umbc.edu
  if (!/^[^\s@]+@umbc\.edu$/i.test(username.value.trim())) {
    username.classList.add("invalid");
    hasError = true;
  }
 
  // Password: 8+ characters, at least one number and one special character
  const p = password.value;
  if (p.length < 8 || !/\d/.test(p) || !/[^A-Za-z0-9]/.test(p)) {
    password.classList.add("invalid");
    hasError = true;
  }

  // Error message
  if (hasError) {
    errorMessage.textContent = "Invalid credentials; please try again";
    return;
  }
});