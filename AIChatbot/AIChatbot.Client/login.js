const API_BASE_URL = "https://localhost:7001/api";


// ============================================================
// ELEMENTS
// ============================================================

const loginForm =
    document.getElementById("loginForm");

const emailInput =
    document.getElementById("email");

const passwordInput =
    document.getElementById("password");

const loginBtn =
    document.getElementById("loginBtn");

const messageBox =
    document.getElementById("message");

const emailError =
    document.getElementById("emailError");

const passwordError =
    document.getElementById("passwordError");

const passwordToggle =
    document.getElementById("passwordToggle");


// ============================================================
// MESSAGE
// ============================================================

function showMessage(
    text,
    type = "error"
) {

    messageBox.textContent = text;

    messageBox.className =
        `message ${type}`;

    messageBox.hidden = false;
}


function clearMessage() {

    messageBox.textContent = "";

    messageBox.className =
        "message";

    messageBox.hidden = true;
}


// ============================================================
// CLEAR ERRORS
// ============================================================

function clearErrors() {

    emailError.textContent = "";

    passwordError.textContent = "";

    emailInput.classList.remove(
        "input-error"
    );

    passwordInput.classList.remove(
        "input-error"
    );
}


// ============================================================
// VALIDATE
// ============================================================

function validateForm() {

    clearErrors();

    let valid = true;

    const email =
        emailInput.value.trim();

    const password =
        passwordInput.value;


    // Email
    if (!email) {

        emailError.textContent =
            "Email is required.";

        emailInput.classList.add(
            "input-error"
        );

        valid = false;

    } else {

        const emailPattern =
            /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailPattern.test(email)) {

            emailError.textContent =
                "Enter a valid email address.";

            emailInput.classList.add(
                "input-error"
            );

            valid = false;
        }
    }


    // Password
    if (!password) {

        passwordError.textContent =
            "Password is required.";

        passwordInput.classList.add(
            "input-error"
        );

        valid = false;
    }


    return valid;
}


// ============================================================
// API ERROR
// ============================================================

async function getApiError(response) {

    if (!response) {
        return "No response from server.";
    }

    try {

        const text =
            await response.text();

        if (!text) {

            return (
                `Login failed (${response.status}).`
            );
        }

        try {

            const data =
                JSON.parse(text);


            if (data.message) {
                return data.message;
            }


            if (data.errors) {

                const errors = [];

                Object.values(data.errors)
                    .forEach(value => {

                        if (Array.isArray(value)) {

                            errors.push(
                                ...value
                            );

                        } else if (
                            typeof value ===
                            "string"
                        ) {

                            errors.push(
                                value
                            );
                        }
                    });


                if (errors.length > 0) {
                    return errors.join(" ");
                }
            }


            if (data.title) {
                return data.title;
            }


            if (data.error) {
                return data.error;
            }


            return (
                `Login failed (${response.status}).`
            );

        }
        catch {

            return text;
        }

    }
    catch {

        return (
            `Login failed (${response.status}).`
        );
    }
}


// ============================================================
// EXTRACT TOKEN
// ============================================================

function extractToken(data) {

    return (
        data?.token ||
        data?.accessToken ||
        data?.jwt ||
        data?.access_token ||
        null
    );
}


// ============================================================
// LOGIN
// ============================================================

async function login() {

    clearMessage();

    if (!validateForm()) {
        return;
    }


    const email =
        emailInput.value.trim();

    const password =
        passwordInput.value;


    loginBtn.disabled = true;

    loginBtn.textContent =
        "Logging in...";


    try {

        const response =
            await fetch(
                `${API_BASE_URL}/Auth/login`,
                {
                    method: "POST",

                    headers: {
                        "Content-Type":
                            "application/json"
                    },

                    body:
                        JSON.stringify({
                            email: email,
                            password: password
                        })
                }
            );


        if (!response.ok) {

            const error =
                await getApiError(
                    response
                );

            showMessage(
                error,
                "error"
            );

            return;
        }


        const data =
            await response.json();


        const token =
            extractToken(data);


        if (!token) {

            console.error(
                "Login response:",
                data
            );

            showMessage(
                "Login succeeded, but no authentication token was returned.",
                "error"
            );

            return;
        }


        // ----------------------------------------------------
        // Save authentication
        // ----------------------------------------------------

        localStorage.setItem(
            "token",
            token
        );


        // ----------------------------------------------------
        // Save user information
        // ----------------------------------------------------

        const user =
            data.user ||
            data.userInfo ||
            data.profile;


        if (user) {

            localStorage.setItem(
                "user",
                JSON.stringify(user)
            );
        }


        // ----------------------------------------------------
        // Success
        // ----------------------------------------------------

        showMessage(
            "Login successful. Opening your chatbot...",
            "success"
        );


        setTimeout(
            () => {

                window.location.href =
                    "index.html";

            },
            500
        );

    }
    catch (error) {

        console.error(
            "Login error:",
            error
        );

        showMessage(
            "Unable to connect to the server. Please try again.",
            "error"
        );

    }
    finally {

        loginBtn.disabled = false;

        loginBtn.textContent =
            "Log in";
    }
}


// ============================================================
// PASSWORD VISIBILITY
// ============================================================

passwordToggle.addEventListener(
    "click",
    () => {

        if (
            passwordInput.type ===
            "password"
        ) {

            passwordInput.type =
                "text";

            passwordToggle.textContent =
                "Hide";

            passwordToggle.setAttribute(
                "aria-label",
                "Hide password"
            );

        } else {

            passwordInput.type =
                "password";

            passwordToggle.textContent =
                "Show";

            passwordToggle.setAttribute(
                "aria-label",
                "Show password"
            );
        }
    }
);


// ============================================================
// FORM SUBMIT
// ============================================================

loginForm.addEventListener(
    "submit",
    event => {

        event.preventDefault();

        login();
    }
);


// ============================================================
// ENTER KEY
// ============================================================

emailInput.addEventListener(
    "input",
    () => {

        emailError.textContent = "";

        emailInput.classList.remove(
            "input-error"
        );

        clearMessage();
    }
);


passwordInput.addEventListener(
    "input",
    () => {

        passwordError.textContent = "";

        passwordInput.classList.remove(
            "input-error"
        );

        clearMessage();
    }
);