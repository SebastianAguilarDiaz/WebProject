/**
 * FILE: login-jwt.js
 * PURPOSE: Wires the legacy JWT login and registration forms to the /api/auth-jwt endpoints. It reads the two forms with FormData, validates that the password fields match on registration, posts JSON, stores a returned token and redirects to the home page. It also exposes a global logout helper that clears the token and navigates home.
 * CONTEXT: Legacy browser script served as a static ES module under /js by server.js; it imports token-store.js and is intended for the legacy JWT pages, not the main React app.
 */
import { setToken, clearToken, getToken } from "./token-store.js";

const loginForm = document.getElementById("jwt-login-form");
const registerForm = document.getElementById("jwt-register-form");
const loginMsg = document.getElementById("jwt-login-msg");
const regMsg = document.getElementById("jwt-register-msg");

// If already logged in with JWT, just go home
if (getToken()) {
  // keep it simple
}

// Login
if (loginForm) {
  /**
   * jwt-login-form submit handler
   * Objective: Submits the legacy login form to POST /api/auth-jwt/login so the user can obtain a JWT, then saves it and returns to the home page. It prevents the browser's default form navigation and shows inline errors instead.
   * Input: DOM element #jwt-login-form read with FormData for the "email" and "password" fields, plus #jwt-login-msg used for status text; fetch options are method POST, a JSON Content-Type header and a JSON body built from those fields.
   * Output: side effects — clears and may fill #jwt-login-msg with the server error, "Login failed" or "Something went wrong"; on success writes the token via setToken and redirects with window.location.href = "/".
   */
  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (loginMsg) loginMsg.textContent = "";

    const formData = new FormData(loginForm);
    const body = {
      email: formData.get("email"),
      password: formData.get("password")
    };

    try {
      const res = await fetch("/api/auth-jwt/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        if (loginMsg) loginMsg.textContent = data.error || "Login failed";
        return;
      }

      if (data.token) {
        setToken(data.token);
        window.location.href = "/";
      }
    } catch (err) {
      if (loginMsg) loginMsg.textContent = "Something went wrong";
    }
  });
}

// Register
if (registerForm) {
  /**
   * jwt-register-form submit handler
   * Objective: Submits the legacy registration form to POST /api/auth-jwt/register so a new account receives a JWT immediately. It checks password confirmation in the browser before calling the API and reports validation or network failures inline.
   * Input: DOM element #jwt-register-form read with FormData for the "name", "email", "password" and "confirmPassword" fields, plus #jwt-register-msg for status text; fetch options are method POST, a JSON Content-Type header and a JSON body containing only name, email and password.
   * Output: side effects — clears and may fill #jwt-register-msg with "Passwords do not match", the server error, "Register failed" or "Something went wrong"; on success writes the token via setToken and redirects with window.location.href = "/".
   */
  registerForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (regMsg) regMsg.textContent = "";

    const formData = new FormData(registerForm);
    const name = formData.get("name");
    const email = formData.get("email");
    const password = formData.get("password");
    const confirmPassword = formData.get("confirmPassword");

    if (password !== confirmPassword) {
      if (regMsg) regMsg.textContent = "Passwords do not match";
      return;
    }

    const body = { name, email, password };

    try {
      const res = await fetch("/api/auth-jwt/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        if (regMsg) regMsg.textContent = data.error || "Register failed";
        return;
      }

      if (data.token) {
        setToken(data.token);
        window.location.href = "/";
      }
    } catch (err) {
      if (regMsg) regMsg.textContent = "Something went wrong";
    }
  });
}

// Logout helper if needed
/**
 * jwtLogout
 * Objective: Gives legacy pages a single global function to log out by discarding the stored JWT and returning to the home page, since the JWT flow has no server session to destroy.
 * Input: no arguments; reads the token indirectly through clearToken, which removes the localStorage key "scholarfind_jwt_token".
 * Output: side effects — removes the token from localStorage via clearToken and redirects with window.location.href = "/".
 */
window.jwtLogout = () => {
  clearToken();
  window.location.href = "/";
};
