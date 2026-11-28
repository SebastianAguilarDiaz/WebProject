/**
 * FILE: OpportunityPage.tsx
 * PURPOSE: Renders the detail screen for a single educational opportunity. It reads the :id route parameter, loads the opportunity from the API, and shows an overview with image, description and trust score plus type, area, grade levels, deadline, location, URL and keyword badges. It also offers valid/invalid voting, shows a login hint when voting returns an error, and updates the document title with the opportunity name once the data arrives.
 * CONTEXT: Page component rendered by the "/opportunity/:id" route under MainLayout in App.tsx, reached from the cards on HomePage and ExplorePage.
 */

import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { apiGet, apiPost, errorMessage } from "../services/api";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { usePageStyles } from "../hooks/usePageStyles";
import { ErrorState, LoadingState } from "../components/PageState";
import VoteButtons from "../components/VoteButtons";
import type { OpportunityDetail, VoteResult, VoteValue } from "../types";

/**
 * asText
 * Objective: Display an API field that may arrive as either an array or a single string as readable text.
 * Input: value: string[] | string | undefined — the raw detail field, such as area or gradeLevels
 * Output: string — array entries joined with ", ", the string itself, or an empty string when it is missing
 * Data flow: no API calls; used only while rendering data.area and data.gradeLevels
 */
const asText = (value: string[] | string | undefined): string =>
  Array.isArray(value) ? value.join(", ") : value || "";

/**
 * asList
 * Objective: Normalize a tag field so it can always be rendered as a list of badges.
 * Input: value: string[] | string | undefined — the raw tags value from the detail response
 * Output: string[] — the array unchanged, a one-element array for a single string, or an empty array when it is missing
 * Data flow: no API calls; the result is mapped to badge elements from data.tags
 */
const asList = (value: string[] | string | undefined): string[] => {
  if (Array.isArray(value)) return value;
  return value ? [value] : [];
};

/**
 * OpportunityPage
 * Objective: Give a visitor the full information about one opportunity and let them vote on its accuracy.
 * Input: none — it takes no props; it reads the id from useParams and uses useNavigate plus data/error/busy state
 * Output: JSX.Element — overview and detail cards, vote buttons, a login link when an error is present, or loading/error states
 * Data flow: GET /opportunities/:id via apiGet<OpportunityDetail> fills data; POST /opportunities/:id/vote via apiPost<VoteResult> with { vote, returnTo: "/opportunity/:id" } updates myVote/trustScore locally or navigates to result.redirectTo when the opportunity is deleted
 */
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

  /**
   * handleVote
   * Objective: Record the user's vote while staying on the detail page unless the opportunity is removed.
   * Input: value: VoteValue — the valid or invalid vote selected in VoteButtons
   * Output: side effect — sets busy/error, patches local data with the new vote and trust score, or navigates away on deletion
   * Data flow: POST /opportunities/:id/vote with the vote and returnTo the current detail URL; result.outcome === "deleted" triggers navigate(result.redirectTo, { replace: true }), otherwise result.trustScore updates data.trustScore
   */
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
