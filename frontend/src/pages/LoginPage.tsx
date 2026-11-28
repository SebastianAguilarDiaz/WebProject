/**
 * FILE: LoginPage.tsx
 * PURPOSE: Renders the login form for existing users. It collects an email and password, passes them with an optional redirect query parameter to the auth context's login function, and navigates to the destination returned by the backend after success. Failed attempts display the error in an alert, the submit button is disabled while the request runs, and a link offers registration to users without an account.
 * CONTEXT: Page component rendered by the "/login" route under AuthLayout in App.tsx, wrapped in GuestRoute so already authenticated users are redirected away.
 */

import { useState, type FormEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { errorMessage } from "../services/api";
import { useAuth } from "../context/AuthContext";
import { useDocumentTitle } from "../hooks/useDocumentTitle";

/**
 * LoginPage
 * Objective: Let a returning user sign in and continue to the page they originally wanted.
 * Input: none — it takes no props; it reads the redirect query parameter via useSearchParams and uses useNavigate and useAuth().login
 * Output: JSX.Element — a card with the email/password form, hidden redirect field, error alert, submit button and a registration link
 * Data flow: login(email, password, redirect) is delegated to AuthContext, which performs the authentication request; result.redirectTo drives navigate(..., { replace: true }), and failures populate error
 */
export default function LoginPage() {
  useDocumentTitle("Scholar Find - Log In");

  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirect = searchParams.get("redirect") || "";
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  /**
   * handleSubmit
   * Objective: Submit the credentials and move the user to the destination returned by the auth flow.
   * Input: event: FormEvent<HTMLFormElement> — the submit event, whose default browser behavior is prevented
   * Output: side effect — sets busy/error, calls login with the form values and redirect, then navigates on success
   * Data flow: calls the auth context login(email, password, redirect) rather than an API helper in this file; result.redirectTo is used by navigate, and catch stores errorMessage(reason)
   */
  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true);
    setError("");

    try {
      const result = await login(email, password, redirect);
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
              <h1 className="h3 mb-4 text-center">Log In</h1>

              {error && (
                <div className="alert alert-danger" role="alert">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit}>
                {redirect && <input type="hidden" name="redirect" value={redirect} />}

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
                    required
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                  />
                </div>

                <button type="submit" className="btn btn-success w-100" disabled={busy}>
                  Log In
                </button>
              </form>

              <p className="text-center mt-3 mb-0">
                Don't have an account? <Link to="/register">Create one</Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
