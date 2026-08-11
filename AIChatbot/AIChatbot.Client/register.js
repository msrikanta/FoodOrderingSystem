const API_BASE_URL = "https://localhost:7001/api";


// ============================================================
// ELEMENTS
// ============================================================

const registerForm =
    document.getElementById("registerForm");

const nameInput =
    document.getElementById("name");

const emailInput =
    document.getElementById("email");

const passwordInput =
    document.getElementById("password");

const confirmPasswordInput =
    document.getElementById("confirmPassword");

const registerBtn =
    document.getElementById("registerBtn");

const message =
    document.getElementById("message");

const nameError =
    document.getElementById("nameError");

const emailError =
    document.getElementById("emailError");

const passwordError =
    document.getElementById("passwordError");

const confirmPasswordError =
    document.getElementById("confirmPasswordError");


// ============================================================
// SHOW MESSAGE
// ============================================================

function showMessage(text) {

    message.textContent = text;
    message.hidden = false;
}

function clearMessage() {

    message.textContent = "";
    message.hidden = true;
}


// ============================================================
// CLEAR FIELD ERRORS
// ============================================================

function clearErrors() {

    nameError.textContent = "";
    emailError.textContent = "";
    passwordError.textContent = "";
    confirmPasswordError.textContent = "";
}


// ============================================================
// PASSWORD SHOW / HIDE
// ============================================================

document
    .querySelectorAll(".password-toggle")
    .forEach(button => {

        button.addEventListener(
            "click",
            () => {

                const targetId =
                    button.dataset.target;

                const input =
                    document.getElementById(
                        targetId
                    );

                if (!input) {
                    return;
                }

                if (input.type === "password") {

                    input.type = "text";

                    button.textContent =
                        "Hide";

                }
                else {

                    input.type = "password";

                    button.textContent =
                        "Show";
                }
            }
        );
    });


// ============================================================
// REGISTER
// ============================================================

registerForm.addEventListener(
    "submit",
    async event => {

        event.preventDefault();

        clearMessage();
        clearErrors();


        // ----------------------------------------------------
        // VALUES
        // ----------------------------------------------------

        const name =
            nameInput.value.trim();

        const email =
            emailInput.value.trim();

        const password =
            passwordInput.value;

        const confirmPassword =
            confirmPasswordInput.value;


        // ----------------------------------------------------
        // VALIDATION
        // ----------------------------------------------------

        let valid = true;


        if (!name) {

            nameError.textContent =
                "Name is required.";

            valid = false;
        }


        if (!email) {

            emailError.textContent =
                "Email is required.";

            valid = false;
        }
        else if (
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
                email
            )
        ) {

            emailError.textContent =
                "Enter a valid email address.";

            valid = false;
        }


        if (!password) {

            passwordError.textContent =
                "Password is required.";

            valid = false;
        }
        else if (password.length < 6) {

            passwordError.textContent =
                "Password must be at least 6 characters.";

            valid = false;
        }


        if (!confirmPassword) {

            confirmPasswordError.textContent =
                "Please confirm your password.";

            valid = false;
        }
        else if (
            password !== confirmPassword
        ) {

            confirmPasswordError.textContent =
                "Passwords do not match.";

            valid = false;
        }


        if (!valid) {
            return;
        }


        // ----------------------------------------------------
        // DISABLE BUTTON
        // ----------------------------------------------------

        registerBtn.disabled = true;

        registerBtn.textContent =
            "Creating account...";


        try {

            // ------------------------------------------------
            // API REQUEST
            // ------------------------------------------------

            const response =
                await fetch(
                    `${API_BASE_URL}/Auth/register`,
                    {
                        method: "POST",

                        headers: {
                            "Content-Type":
                                "application/json"
                        },

                        body:
                            JSON.stringify({
                                name: name,
                                email: email,
                                password: password
                            })
                    }
                );


            const responseText =
                await response.text();


            let data = {};

            try {

                data =
                    responseText
                        ? JSON.parse(
                            responseText
                        )
                        : {};

            }
            catch {

                data = {
                    message:
                        responseText
                };
            }


            // ------------------------------------------------
            // REGISTRATION FAILED
            // ------------------------------------------------

            if (!response.ok) {

                showMessage(
                    data.message ||
                    data.title ||
                    "Registration failed."
                );

                return;
            }


            // ------------------------------------------------
            // AUTOMATIC LOGIN
            //
            // Your backend must return:
            //
            // token
            // user
            //
            // after registration.
            // ------------------------------------------------

            const token =
                data.token ||
                data.accessToken ||
                data.jwtToken;


            if (!token) {

                showMessage(
                    "Registration succeeded, but automatic login could not be completed."
                );

                return;
            }


            // ------------------------------------------------
            // SAVE TOKEN
            // ------------------------------------------------

            localStorage.setItem(
                "token",
                token
            );


            // ------------------------------------------------
            // SAVE USER
            // ------------------------------------------------

            if (data.user) {

                localStorage.setItem(
                    "user",
                    JSON.stringify(
                        data.user
                    )
                );

            }
            else {

                localStorage.setItem(
                    "user",
                    JSON.stringify({
                        name: name,
                        email: email
                    })
                );
            }


            // ------------------------------------------------
            // OPEN CHAT
            // ------------------------------------------------

            window.location.href =
                "index.html";

        }
        catch (error) {

            console.error(
                "Registration error:",
                error
            );

            showMessage(
                "Unable to connect to the server."
            );
        }
        finally {

            registerBtn.disabled =
                false;

            registerBtn.textContent =
                "Create account";
        }
    }
);

