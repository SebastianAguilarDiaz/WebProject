/**
 * FILE: RegisterPage.tsx
 * PURPOSE: Renders the account creation form for new users. It collects name, email, password and password confirmation with minimum-length constraints, forwards them together with an optional redirect parameter to the auth context's register function, and navigates to the returned destination when registration succeeds. Errors appear in an alert, the submit button is disabled during the request, and a link sends existing users to the login page.
 * CONTEXT: Page component rendered by the "/register" route under AuthLayout in App.tsx, wrapped in GuestRoute so signed-in users cannot see it.
 */

import { useState, type FormEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { errorMessage } from "../services/api";
import { useAuth } from "../context/AuthContext";
import { useDocumentTitle } from "../hooks/useDocumentTitle";

/**
 * RegisterPage
 * Objective: Let a new visitor create an account and continue to their intended destination.
 * Input: none — it takes no props; it reads the redirect query parameter via useSearchParams and uses useNavigate and useAuth().register
 * Output: JSX.Element — a card with the four-field registration form, hidden redirect field, error alert, submit button and a login link
 * Data flow: register(name, email, password, confirmPassword, redirect) is handled by AuthContext; result.redirectTo drives navigate(..., { replace: true }), and failures populate error
 */
export default function RegisterPage() {
  useDocumentTitle("Scholar Find - Register");

  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirect = searchParams.get("redirect") || "";
  const { register } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  /**
   * handleSubmit
   * Objective: Submit the new-account details and navigate to the destination returned by the auth flow.
   * Input: event: FormEvent<HTMLFormElement> — the submit event, whose default browser behavior is prevented
   * Output: side effect — sets busy/error, calls register with the form values and redirect, and navigates on success
   * Data flow: calls the auth context register(...) rather than an API helper in this file; result.redirectTo is used by navigate, and catch stores errorMessage(reason)
   */
  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true);
    setError("");

    try {
      const result = await register(name, email, password, confirmPassword, redirect);
      navigate(result.redirectTo, { replace: true });
    } catch (reason) {
      setError(errorMessage(reason));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-12 col-md-6 col-lg-5">
          <div className="card shadow">
            <div className="card-body p-4">
              <h1 className="h3 mb-4 text-center">Register</h1>

              {error && (
                <div className="alert alert-danger" role="alert">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit}>
                {redirect && <input type="hidden" name="redirect" value={redirect} />}

                <div className="mb-3">
                  <label htmlFor="name" className="form-label">
                    Name
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    id="name"
                    name="name"
                    required
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                  />
                </div>

                <div className="mb-3">
                  <label htmlFor="email" className="form-label">
                    Email
                  </label>
                  <input
                    type="email"
                    className="form-control"
                    id="email"
                    name="email"
                    required
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                  />
                </div>

                <div className="mb-3">
                  <label htmlFor="password" className="form-label">
                    Password
                  </label>
                  <input
                    type="password"
                    className="form-control"
                    id="password"
                    name="password"
                    minLength={6}
                    required
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                  />
                </div>

                <div className="mb-3">
                  <label htmlFor="confirmPassword" className="form-label">
                    Confirm Password
                  </label>
                  <input
                    type="password"
                    className="form-control"
                    id="confirmPassword"
                    name="confirmPassword"
                    minLength={6}
                    required
                    value={confirmPassword}
                    onChange={(event) => setConfirmPassword(event.target.value)}
                  />
                </div>

                <button type="submit" className="btn btn-success w-100" disabled={busy}>
                  Create Account
                </button>
              </form>

              <p className="text-center mt-3 mb-0">
                Already have an account? <Link to="/login">Log in</Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
