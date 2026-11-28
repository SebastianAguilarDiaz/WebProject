import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { apiGet, apiPatch, errorMessage } from "../services/api";
import { normalizeUser, useAuth } from "../context/AuthContext";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { usePageStyles } from "../hooks/usePageStyles";
import { ErrorState, LoadingState } from "../components/PageState";
import RankProgress from "../components/RankProgress";
import type { ProfileData, UpdateNameResult } from "../types";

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
