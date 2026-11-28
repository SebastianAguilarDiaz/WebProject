import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiGet, apiPost, errorMessage } from "../services/api";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { usePageStyles } from "../hooks/usePageStyles";
import { ErrorState, LoadingState } from "../components/PageState";
import RankProgress from "../components/RankProgress";
import VoteButtons from "../components/VoteButtons";
import type { VerifyData, VoteResult, VoteValue } from "../types";

const CONTRIBUTOR_IMAGE =
  "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS2ObzdRfagDjC5sknqcooLXPC8HgumALrtPYj0JOXOMd-_-Ntv_P6TCOE&s=10";

export default function VerifyPage() {
  useDocumentTitle("Scholar Find - Verify");
  usePageStyles("verify.css");

  const [data, setData] = useState<VerifyData | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(() => {
    setError("");
    return apiGet<VerifyData>("/verify")
      .then((result) => setData(result))
      .catch((reason) => setError(errorMessage(reason)));
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const handleVote = async (id: string, value: VoteValue) => {
    setBusyId(id);
    setError("");
    setNotice("");

    try {
      const result = await apiPost<VoteResult>(`/opportunities/${id}/vote`, {
        vote: value,
        returnTo: "/verify"
      });

      if (result.outcome === "deleted") {
        setNotice("This opportunity was removed after reaching 100 votes with a low trust score.");
      }
      await load();
    } catch (reason) {
      setError(errorMessage(reason));
    } finally {
      setBusyId(null);
    }
  };

  if (error && !data) return <ErrorState message={error} onRetry={() => void load()} />;
  if (!data) return <LoadingState />;

  const stats = data.stats;

  return (
    <div className="container">
      <div className="title-container">
        <h1>VERIFICATION PANEL: COMMUNITY VALIDATION</h1>
        <p className="title-description">
          Help the community ensure accuracy. Review and vote on contributions
        </p>
      </div>

      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}
      {notice && (
        <div className="alert alert-info" role="status">
          {notice}
        </div>
      )}

      <div className="row">
        {/* left space */}
        <div className="col-0 col-lg-1"></div>

        {/* left column */}
        <div className="col-12 col-lg-7 left-column">
          <h2>QUEUE OF PENDING CONTRIBUTIONS</h2>

          {data.pendingOpportunities.map((opportunity) => {
            const id = String(opportunity._id);
            return (
              <div className="card shadow card-margin" key={id}>
                <div className="card-body d-flex flex-column">
                  <div className="d-flex">
                    <h3>
                      [{opportunity.type}] {opportunity.title}
                    </h3>
                  </div>
                  <div className="row">
                    {/* left row */}
                    <div className="col-7">
                      <div className="row">
                        {/* opportunity img */}
                        <div className="col-4">
                          <img
                            src={opportunity.imageUrl || "/images/pfp.png"}
                            alt={opportunity.title}
                            className="card-img"
                          />
                        </div>

                        {/* title and description */}
                        <div className="col-8">
                          <h4>{opportunity.title}</h4>
                          <p>{opportunity.description}</p>
                        </div>
                      </div>

                      <div className="row">
                        <div className="col-12 col-lg-4">
                          <Link to={`/opportunity/${id}`} className="btn btn-success">
                            Details &amp; Review
                          </Link>
                        </div>
                        <div className="col-12 col-lg-5">
                          <p>
                            <span className="bi bi-calendar"></span>{" "}
                            {opportunity.deadline
                              ? new Date(opportunity.deadline).toLocaleDateString()
                              : ""}
                          </p>
                          <p>
                            <span className="bi bi-geo-alt"></span> {opportunity.location || ""}
                          </p>
                        </div>
                      </div>
                      <h4>Current Community Trust Score</h4>
                      <div className="progress">
                        <div
                          className="progress-bar bg-success"
                          style={{ width: `${opportunity.trustScore || 0}%` }}
                        >
                          {opportunity.trustScore || 0}%
                        </div>
                      </div>
                    </div>

                    {/* right row */}
                    <div className="col-5">
                      <h3>Verification Veredict</h3>
                      <VoteButtons
                        myVote={data.myVotes[id] || null}
                        busy={busyId === id}
                        onVote={(value) => void handleVote(id, value)}
                      />
                    </div>
                  </div>
                </div>
              </div>
            );
          })}

          {!data.pendingOpportunities.length && <p>There are no pending contributions.</p>}
        </div>

        {/* right column */}
        <div className="col-12 col-lg-4">
          {stats && (
            <>
              <h2>OVERVIEW OF YOUR VERIFICATION IMPACT</h2>
              <div className="row">
                <div className="col-6">
                  <div className="card shadow card-margin card-h-margin">
                    <div className="card-body d-flex flex-column">
                      <p className="card-text">
                        CONTRIBUTIONS YOU'VE VERIFIED (VALID): [{stats.validVotes}]
                      </p>
                    </div>
                  </div>
                </div>

                <div className="col-6">
                  <div className="card shadow card-margin card-h-margin">
                    <div className="card-body d-flex flex-column">
                      <p className="card-text">
                        CONTRIBUTIONS YOU'VE FLAGGED (INVALID): [{stats.invalidVotes}]
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="card shadow card-margin card-h-margin">
                <div className="card-body d-flex flex-column">
                  <p className="card-text">YOUR VERIFIER RANK: {stats.rank}</p>
                  <RankProgress
                    badges={stats.badges}
                    filled={stats.squaresFilled}
                    rank={stats.currentRank}
                  />
                </div>
              </div>
            </>
          )}

          <h2>COMMUNITY VERIFICATION LEADERBOARD</h2>
          <div className="card shadow card-margin card-h-margin">
            <div className="card-body d-flex flex-column">
              <h4>Top 5 for highest-contributing verifiers</h4>

              {data.leaderboard.length ? (
                data.leaderboard.map((user, index) => (
                  <div className="row d-flex row-alignment" key={user._id}>
                    <div className="col-1 contribution-row">
                      <p className="contributors-text">{index + 1}</p>
                    </div>
                    <div className="col-2 contribution-row d-flex">
                      <img src={CONTRIBUTOR_IMAGE} alt="Persona" className="contributors-img" />
                    </div>
                    <div className="col-9 contribution-row">
                      <p className="contributors-text">{user.name}</p>
                    </div>
                  </div>
                ))
              ) : (
                <p>No contributors yet.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
