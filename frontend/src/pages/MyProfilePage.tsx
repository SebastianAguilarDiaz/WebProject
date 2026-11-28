/**
 * FILE: MyProfilePage.tsx
 * PURPOSE: Renders the protected account overview for the signed-in user. It fetches the profile, offers an editable name field with a save button, shows the user's email, contribution counts, trust score and verifier rank, lists the opportunities they have shared, and provides a log-out button. Success and failure messages appear in alerts, and loading/error states cover the initial profile request.
 * CONTEXT: Page component rendered by the "/myProfile" route under MainLayout in App.tsx, wrapped in ProtectedRoute; it consumes AuthProvider for user updates and logout and uses the shared RankProgress component.
 */

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { apiGet, apiPatch, errorMessage } from "../services/api";
import { normalizeUser, useAuth } from "../context/AuthContext";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { usePageStyles } from "../hooks/usePageStyles";
import { ErrorState, LoadingState } from "../components/PageState";
import RankProgress from "../components/RankProgress";
import type { ProfileData, UpdateNameResult } from "../types";

/**
 * MyProfilePage
 * Objective: Let the logged-in user review their account, edit their name and sign out.
 * Input: none — it takes no props and reads no route params; it uses useNavigate, useAuth (setUser, logout) and local state
 * Output: JSX.Element — a profile/name form, contribution statistics, shared-opportunity cards, a log-out button, and loading/error/notice messages
 * Data flow: GET /myProfile via apiGet<ProfileData> fills data and the name field; PATCH /users/me/name via apiPatch<UpdateNameResult> updates the auth context user and local data; logout() from AuthContext ends the session
 */
export default function MyProfilePage() {
  useDocumentTitle("Scholar Find - My Profile");
  usePageStyles("myProfile.css");

  const navigate = useNavigate();
  const { setUser, logout } = useAuth();

  const [data, setData] = useState<ProfileData | null>(null);
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  /**
   * load
   * Objective: Fetch the current profile and initialize the editable name field.
   * Input: none — a useCallback with no parameters that uses only the apiGet helper
   * Output: Promise<void> — resolves after writing the profile to data and result.user.name to name, or writes a message to error
   * Data flow: GET /myProfile via apiGet<ProfileData>; it clears error first and is called both on mount and by the error-state retry button
   */
  const load = useCallback(() => {
    setError("");
    return apiGet<ProfileData>("/myProfile")
      .then((result) => {
        setData(result);
        setName(result.user.name);
      })
      .catch((reason) => setError(errorMessage(reason)));
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  /**
   * handleSaveName
   * Objective: Persist a changed display name and keep the UI and auth context in sync.
   * Input: event: FormEvent<HTMLFormElement> — the name form submit event, whose default behavior is prevented
   * Output: side effect — sets busy/error/notice, patches the name and shows "Name updated." on success
   * Data flow: PATCH /users/me/name via apiPatch<UpdateNameResult> with { name }; result.user is normalized into the auth context through setUser and copied into data.user
   */
  const handleSaveName = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");

    try {
      const result = await apiPatch<UpdateNameResult>("/users/me/name", { name });
      setUser(normalizeUser(result.user));
      setData((previous) => (previous ? { ...previous, user: result.user } : previous));
      setNotice("Name updated.");
    } catch (reason) {
      setError(errorMessage(reason));
    } finally {
      setBusy(false);
    }
  };

  /**
   * handleLogout
   * Objective: End the current session and return to the home page.
   * Input: none — it uses the logout function from useAuth and the navigate function
   * Output: side effect — calls logout(), navigates to "/", or stores an error message if logout fails
   * Data flow: this file calls no API endpoint directly; logout() comes from AuthContext and any failure is stored in error
   */
  const handleLogout = async () => {
    try {
      await logout();
      navigate("/");
    } catch (reason) {
      setError(errorMessage(reason));
    }
  };

  if (error && !data) return <ErrorState message={error} onRetry={() => void load()} />;
  if (!data) return <LoadingState />;

  const stats = data.stats;

  return (
    <div className="container">
      <div className="title-container">
        <h1>MY PROFILE: ACCOUNT OVERVIEW</h1>
      </div>

      {error && (
        <div className="alert alert-danger py-1 small w-100" role="alert">
          {error}
        </div>
      )}
      {notice && (
        <div className="alert alert-success py-1 small w-100" role="status">
          {notice}
        </div>
      )}

      <div className="row">
        {/* left column */}
        <div className="col-10 my-4 mx-auto col-lg-3 mx-lg-0">
          <div className="card shadow">
            <div className="card-body d-flex flex-column">
              <div className="row">
                <img className="mx-auto my-2 pfp-img" src="/images/pfp.png" alt="Profile picture" />

                <form onSubmit={handleSaveName} className="w-100">
                  <label htmlFor="name" className="form-label small mb-1">
                    Name
                  </label>
                  <input
                    type="text"
                    className="form-control mb-2"
                    id="name"
                    name="name"
                    value={name}
                    maxLength={80}
                    required
                    onChange={(event) => setName(event.target.value)}
                  />

                  <button type="submit" className="btn btn-success w-100" disabled={busy}>
                    Save name
                  </button>
                </form>

                <p className="mb-3 mt-2">{data.user.email}</p>

                <div className="col-12">
                  <button
                    type="button"
                    className="btn btn-outline-danger w-100 mt-2"
                    onClick={() => void handleLogout()}
                  >
                    Log Out
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* middle column */}
        <div className="col-12 col-lg-5">
          <h2>MY CONTRIBUTIONS</h2>

          <div className="card shadow my-3">
            <div className="card-body d-flex flex-column">
              <p className="card-text">OPPORTUNITIES SHARED: [{stats.shared}]</p>
              <p className="card-text">OPPORTUNITIES VERIFIED: [{stats.verified}]</p>
              <p className="card-text">COMMUNITY TRUST SCORE:</p>
              <div className="progress">
                <div
                  className="progress-bar bg-success"
                  style={{ width: `${stats.trustScore}%` }}
                >
                  {stats.trustScore}%
                </div>
              </div>
              <p className="card-text mt-3">VERIFIER RANK: [Level {stats.rank}]</p>

              <RankProgress
                badges={stats.badges}
                filled={stats.squaresFilled}
                rank={stats.currentRank}
              />
            </div>
          </div>
        </div>

        {/* right column */}
        <div className="col-12 col-lg-4">
          <h2>MY SHARED OPPORTUNITIES</h2>

          {data.sharedOpportunities.length ? (
            data.sharedOpportunities.map((opportunity) => (
              <div className="card shadow card-margin mb-2" key={opportunity._id}>
                <div className="card-body d-flex flex-column">
                  <div className="col">
                    <div className="d-flex align-items-center">
                      <img
                        className="activity-img"
                        src={opportunity.imageUrl || "/images/pfp.png"}
                        alt={opportunity.title}
                      />
                      <div className="ms-3">
                        <h3 className="h6 mb-0">{opportunity.title}</h3>
                        <p className="card-text small mb-0">
                          {opportunity.description ? opportunity.description.substring(0, 60) : ""}...
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <p className="text-muted">You haven't shared any opportunities yet.</p>
          )}
        </div>
      </div>
    </div>
  );
}
