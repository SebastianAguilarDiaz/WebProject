/**
 * FILE: HomePage.tsx
 * PURPOSE: Renders the public landing page of Scholar Find. It sets the document title and the index stylesheet, fetches the home payload from the API, and shows a hero with links to search or share opportunities plus a grid of featured opportunity cards containing image, title, description and a "View More" link. A loading state covers the pending request, an error state with a reload button covers failures, and a short message appears when there are no featured opportunities.
 * CONTEXT: Page component rendered by the "/" route under MainLayout in App.tsx, with the shared navbar and footer supplied by that layout.
 */

import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiGet, errorMessage } from "../services/api";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { usePageStyles } from "../hooks/usePageStyles";
import { ErrorState, LoadingState } from "../components/PageState";
import type { HomeData } from "../types";

/**
 * HomePage
 * Objective: Welcome visitors and surface the opportunities the backend marks as featured, with clear calls to action.
 * Input: none — it takes no props and reads no route params; it uses apiGet plus the document-title and page-style hooks
 * Output: JSX.Element — a hero with "Search opportunities" and "Share an opportunity" links, featured opportunity cards, or a loading/error/empty message
 * Data flow: GET /home via apiGet<HomeData> stores the response in data; failures are stored in error, and data.featuredOpportunities supplies the cards
 */
export default function HomePage() {
  useDocumentTitle("Scholar Find - Home");
  usePageStyles("index.css");

  const [data, setData] = useState<HomeData | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    apiGet<HomeData>("/home")
      .then((result) => {
        if (active) setData(result);
      })
      .catch((reason) => {
        if (active) setError(errorMessage(reason));
      });

    return () => {
      active = false;
    };
  }, []);

  if (error) return <ErrorState message={error} onRetry={() => window.location.reload()} />;
  if (!data) return <LoadingState />;

  return (
    <div className="container">
      <div className="row">
        <div className="col-12 principal-info">
          <h1>FIND YOUR</h1>
          <h1>EDUCATIONAL OPPORTUNITY</h1>
          <p className="subtitle">Scholarships, Competitions and More for Students in Mexico.</p>
          <div className="row">
            <div className="col-6">
              <Link to="/explore" className="btn btn-search-opportunities float-end">
                Search opportunities
              </Link>
            </div>
            <div className="col-6">
              <Link to="/contribute" className="btn btn-success btn-share-an-oportunity">
                Share an opportunity
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="row">
        <div className="col-12">
          <h2>FEATURED OPPORTUNITIES</h2>
        </div>
      </div>

      <div className="row">
        {/* left space */}
        <div className="col-0 col-lg-3"></div>

        {/* cards row */}
        <div className="col-12 col-lg-6">
          <div className="row">
            {data.featuredOpportunities.map((opportunity) => (
              <div className="col-6 col-lg-4 card-margin" key={opportunity._id}>
                <div className="card h-100">
                  <div className="card-body d-flex flex-column">
                    <img
                      className="card-images"
                      src={opportunity.imageUrl || "/images/pfp.png"}
                      alt={opportunity.title}
                    />
                    <h5 className="card-title">{opportunity.title}</h5>
                    <p className="card-text">{opportunity.description}</p>
                    <Link
                      to={`/opportunity/${opportunity._id}`}
                      className="btn btn-primary mt-auto"
                    >
                      View More
                    </Link>
                  </div>
                </div>
              </div>
            ))}
            {!data.featuredOpportunities.length && (
              <p>There are no featured opportunities yet.</p>
            )}
          </div>
        </div>

        {/* right space */}
        <div className="col-0 col-lg-3"></div>
      </div>
    </div>
  );
}
