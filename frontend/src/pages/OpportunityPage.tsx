import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { apiGet, apiPost, errorMessage } from "../services/api";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { usePageStyles } from "../hooks/usePageStyles";
import { ErrorState, LoadingState } from "../components/PageState";
import VoteButtons from "../components/VoteButtons";
import type { OpportunityDetail, VoteResult, VoteValue } from "../types";

const asText = (value: string[] | string | undefined): string =>
  Array.isArray(value) ? value.join(", ") : value || "";

const asList = (value: string[] | string | undefined): string[] => {
  if (Array.isArray(value)) return value;
  return value ? [value] : [];
};

export default function OpportunityPage() {
  const { id = "" } = useParams();
  const navigate = useNavigate();

  usePageStyles("opportunity.css");

  const [data, setData] = useState<OpportunityDetail | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useDocumentTitle(data ? `Scholar Find - ${data.title}` : "Scholar Find - Opportunity");

  useEffect(() => {
    let active = true;
    setError("");

    apiGet<OpportunityDetail>(`/opportunities/${id}`)
      .then((result) => {
        if (active) setData(result);
      })
      .catch((reason) => {
        if (active) setError(errorMessage(reason));
      });

    return () => {
      active = false;
    };
  }, [id]);

  const handleVote = async (value: VoteValue) => {
    setBusy(true);
    setError("");

    try {
      const result = await apiPost<VoteResult>(`/opportunities/${id}/vote`, {
        vote: value,
        returnTo: `/opportunity/${id}`
      });

      if (result.outcome === "deleted") {
        navigate(result.redirectTo, { replace: true });
        return;
      }

      setData((previous) =>
        previous
          ? {
              ...previous,
              myVote: value,
              trustScore: result.trustScore ?? previous.trustScore
            }
          : previous
      );
    } catch (reason) {
      setError(errorMessage(reason));
    } finally {
      setBusy(false);
    }
  };

  if (error && !data) return <ErrorState message={error} />;
  if (!data) return <LoadingState />;

  return (
    <div className="container">
      <div className="title-container">
        <h1>{data.title}</h1>
        <p className="title-description">{data.type}</p>
      </div>

      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}

      <div className="row">
        {/* left space */}
        <div className="col-0 col-lg-1"></div>

        {/* left column: image + trust */}
        <div className="col-12 col-lg-7 left-column">
          <h2>OVERVIEW</h2>
          <div className="card shadow card-margin">
            <div className="card-body d-flex flex-column">
              <div className="row">
                <div className="col-4">
                  <img
                    src={data.image || "/images/pfp.png"}
                    alt="Opportunity image"
                    className="card-img"
                  />
                </div>
                <div className="col-8">
                  <h3>{data.title}</h3>
                  <p>{data.description}</p>
                </div>
              </div>

              <h4 className="mt-3">Current Community Trust Score</h4>
              <div className="progress">
                <div
                  className="progress-bar bg-success"
                  style={{ width: `${data.trustScore || 0}%` }}
                >
                  {data.trustScore || 0}%
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* right column: contribute details */}
        <div className="col-12 col-lg-4">
          <h2>DETAILS</h2>
          <div className="card shadow card-margin">
            <div className="card-body d-flex flex-column">
              <h5>TYPE</h5>
              <p className="detail-value">{data.type}</p>

              <h5>AREA</h5>
              <p className="detail-value">{asText(data.area)}</p>

              <h5>GRADE LEVEL</h5>
              <p className="detail-value">{asText(data.gradeLevels)}</p>

              <h5>DEADLINE</h5>
              <p className="detail-value">{data.deadline || ""}</p>

              <h5>LOCATION</h5>
              <p className="detail-value">{data.location || ""}</p>

              <h5>URL</h5>
              {data.url ? (
                <a href={data.url} target="_blank" rel="noopener">
                  {data.url}
                </a>
              ) : (
                <p className="detail-value"></p>
              )}

              <h5>KEYWORDS/TAGS</h5>
              <div>
                {asList(data.tags).map((tag) => (
                  <span className="badge bg-success tag-badge" key={tag}>
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="card shadow card-margin mt-3">
            <div className="card-body d-flex flex-column">
              <VoteButtons
                myVote={data.myVote}
                busy={busy}
                onVote={(value) => void handleVote(value)}
              />
              {error && (
                <Link to="/login" className="small mt-2">
                  Log in to vote
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
