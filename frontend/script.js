async function loadSubjects() {
    const response = await fetch(
        "http://localhost:5000/api/subjects"
    );

    const subjects = await response.json();

    console.log(subjects);
}
console.log("Welcome to Educational Hub!");

// Home page welcome message
window.addEventListener("load", function () {
    console.log("Educational Hub loaded successfully.");
});



// Login form
const loginForm = document.getElementById("loginForm");

if (loginForm) {
    loginForm.addEventListener("submit", function(event) {
        event.preventDefault();

        const email = document.getElementById("loginEmail").value;
        const password = document.getElementById("loginPassword").value;
        const role = document.getElementById("loginRole").value;

        if (email === "" || password === "") {
            alert("Please fill all fields.");
            return;
        }

        alert("Login form is working! Backend connection is pending.");
    });
}

// Registration form
const registerForm = document.getElementById("registerForm");

if (registerForm) {
    registerForm.addEventListener("submit", function(event) {
        event.preventDefault();

        const password = document.getElementById("registerPassword").value;
        const confirmPassword = document.getElementById("confirmPassword").value;

        if (password !== confirmPassword) {
            alert("Passwords do not match!");
            return;
        }

        alert("Registration form is working! Backend connection is pending.");
    });
}



/* Forgot Password Functionality */

const loginSection =
    document.getElementById("loginSection");

const forgotSection =
    document.getElementById("forgotSection");

const forgotPasswordLink =
    document.getElementById("forgotPasswordLink");

const backToLogin =
    document.getElementById("backToLogin");

const resetEmail =
    document.getElementById("resetEmail");

const loginEmail =
    document.getElementById("loginEmail");

const resetMessage =
    document.getElementById("resetMessage");

// Open Forgot Password

if (forgotPasswordLink) {
    forgotPasswordLink.addEventListener("click", function () {

        loginSection.hidden = true;
        forgotSection.hidden = false;

        resetEmail.value = loginEmail.value.trim();

        resetMessage.textContent = "";

        resetEmail.focus();
    });
}

// Back to Login

if (backToLogin) {
    backToLogin.addEventListener("click", function () {

        forgotSection.hidden = true;
        loginSection.hidden = false;

        resetMessage.textContent = "";
    });
}

// Submit Reset Request

const forgotPasswordForm =
    document.getElementById("forgotPasswordForm");

if (forgotPasswordForm) {

    forgotPasswordForm.addEventListener("submit", function (event) {

        event.preventDefault();

        const email = resetEmail.value.trim();

        if (email === "") {
            resetMessage.textContent =
                "Please enter your email address.";

            resetMessage.classList.add("error");
            return;
        }

        resetMessage.classList.remove("error");

        resetMessage.textContent =
            "Reset request received! Backend connection is pending.";

    });
}
