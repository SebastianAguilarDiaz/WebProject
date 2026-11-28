/**
 * FILE: ExplorePage.tsx
 * PURPOSE: Renders the search and filter page for educational opportunities. It reads q, area, level and type filters from the URL query string, displays a text search box and checkbox groups built from option lists returned by the API, and lists matching opportunities with type badges, image, description and a details link. Submitting the form writes the current filters back to the URL, which triggers a fresh request, while loading and error states cover data that is unavailable.
 * CONTEXT: Page component rendered by the "/explore" route under MainLayout in App.tsx, linked from the home page's "Search opportunities" button.
 */

import { useEffect, useState, type FormEvent } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { apiGet, errorMessage } from "../services/api";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { usePageStyles } from "../hooks/usePageStyles";
import { ErrorState, LoadingState } from "../components/PageState";
import type { ExploreData, ExploreFilters } from "../types";

/**
 * parseFilters
 * Objective: Turn the URL query string into the filter object used by the search form.
 * Input: params: URLSearchParams — the current query string, with a trimmed q and repeated area, level and type values
 * Output: ExploreFilters — the q text plus the three string arrays that drive the checkbox groups
 * Data flow: no API calls; the function runs on first render and whenever the query string changes, and its result is stored in the filters state
 */
const parseFilters = (params: URLSearchParams): ExploreFilters => ({
  q: (params.get("q") || "").trim(),
  area: params.getAll("area"),
  level: params.getAll("level"),
  type: params.getAll("type")
});

/**
 * ExplorePage
 * Objective: Let users search and filter opportunities and open the ones that interest them.
 * Input: none — it takes no props; it reads search parameters through useSearchParams and uses the derived search string plus filters/data/error state
 * Output: JSX.Element — a filter form with a search box and checkbox groups, a list of result cards, or a loading/error/empty message
 * Data flow: GET /explore with the current query string fills data: ExploreData, whose OPPORTUNITY_AREAS, OPPORTUNITY_GRADE_LEVELS and OPPORTUNITY_TYPES populate the checkboxes and whose opportunities populate the results; failures go into error
 */
export default function ExplorePage() {
  useDocumentTitle("Scholar Find - Explore");
  usePageStyles("Explore.css");

  const [searchParams, setSearchParams] = useSearchParams();
  const search = searchParams.toString();
  const [filters, setFilters] = useState<ExploreFilters>(() =>
    parseFilters(new URLSearchParams(search))
  );
  const [data, setData] = useState<ExploreData | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    setFilters(parseFilters(new URLSearchParams(search)));
  }, [search]);

  // The regex-based search stays on the backend; React only sends the query
  // string to /api/explore and renders the opportunities it returns.
  useEffect(() => {
    let active = true;
    setError("");

    apiGet<ExploreData>(`/explore${search ? `?${search}` : ""}`)
      .then((result) => {
        if (active) setData(result);
      })
      .catch((reason) => {
        if (active) setError(errorMessage(reason));
      });

    return () => {
      active = false;
    };
  }, [search]);

  /**
   * toggle
   * Objective: Add or remove one checkbox value in a filter group.
   * Input: field: "area" | "level" | "type" — which filter array to change; value: string — the option being toggled
   * Output: side effect — updates the filters state, replacing the chosen array with the value added or removed
   * Data flow: no API calls; the new filters are read by the form and later serialized into the URL by handleSubmit
   */
  const toggle = (field: "area" | "level" | "type", value: string) => {
    setFilters((previous) => {
      const current = previous[field];
      return {
        ...previous,
        [field]: current.includes(value)
          ? current.filter((item) => item !== value)
          : [...current, value]
      };
    });
  };

  /**
   * handleSubmit
   * Objective: Apply the chosen filters by placing them in the address bar so the result list updates and stays linkable.
   * Input: event: FormEvent<HTMLFormElement> — the form submit event, whose default browser navigation is prevented
   * Output: side effect — calls setSearchParams with a new URLSearchParams holding the trimmed q and each repeated filter value
   * Data flow: no direct API call; changing the query string triggers the effect that GETs /explore and refreshes data
   */
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const next = new URLSearchParams();

    if (filters.q.trim()) next.set("q", filters.q.trim());
    filters.area.forEach((value) => next.append("area", value));
    filters.level.forEach((value) => next.append("level", value));
    filters.type.forEach((value) => next.append("type", value));

    setSearchParams(next);
  };

  if (error) return <ErrorState message={error} onRetry={() => window.location.reload()} />;
  if (!data) return <LoadingState />;

  /**
   * renderCheckboxGroup
   * Objective: Render one labeled column of checkbox filters for a single field.
   * Input: field: "area" | "level" | "type" — the filters key to read and write; label: string — the visible heading; values: string[] — the options, normally from the API response
   * Output: JSX.Element — a Bootstrap column with one checked/unchecked checkbox and label per value
   * Data flow: no API calls; checked state comes from filters[field], and changes are routed to toggle(field, value)
   */
  const renderCheckboxGroup = (
    field: "area" | "level" | "type",
    label: string,
    values: string[]
  ) => (
    <div className="col-6 col-md-12 mb-3">
      <label className="form-label small fw-bold text-secondary mb-1">{label}</label>
      {values.map((value) => (
        <div className="form-check" key={value}>
          <input
            className="form-check-input"
            type="checkbox"
            name={field}
            value={value}
            id={`${field}-${value}`}
            checked={filters[field].includes(value)}
            onChange={() => toggle(field, value)}
          />
          <label className="form-check-label" htmlFor={`${field}-${value}`}>
            {value}
          </label>
        </div>
      ))}
    </div>
  );

  return (
    <div className="container">
      <form onSubmit={handleSubmit}>
        <nav className="navbar navbar-expand-lg bg-body-tertiary">
          <div className="title-container mb-2">
            <h1>
              EXPLORE
              <br /> EDUCATIONAL OPPORTUNITIES
            </h1>
            <div className="btn-search-opportunities mb-2 ">
              Filter and discover your perfect match
            </div>
            <div className="row mb-3 justify-content-center">
              <div className="col-8 col-md-8">
                <div className="d-flex search-bar">
                  <input
                    className="form-control me-2"
                    id="search-bar"
                    name="q"
                    type="search"
                    placeholder="Search"
                    value={filters.q}
                    onChange={(event) => setFilters({ ...filters, q: event.target.value })}
                  />
                </div>
              </div>

              <div className="col-4 col-md-2">
                <button className="btn btn-explore-filter" type="submit">
                  Explore
                </button>
              </div>
            </div>
          </div>
        </nav>

        <div className="container my-4">
          <div className="row justify-content-center">
            <div className="col-12 col-md-3 col-lg-2">
              <div className="row">
                <h4>Filters</h4>
              </div>

              <div className="row">
                {renderCheckboxGroup("area", "Filter By Subject", data.OPPORTUNITY_AREAS)}
                {renderCheckboxGroup("level", "Filter By Level", data.OPPORTUNITY_GRADE_LEVELS)}
                {renderCheckboxGroup("type", "Filter By Type", data.OPPORTUNITY_TYPES)}
              </div>
            </div>

            <div className="col-9">
              <div className="row">
                <h4>Search Result</h4>
                {data.opportunities.map((opportunity) => (
                  <div
                    className="col-12 col-sm-6 col-lg-3 card-margin"
                    key={opportunity._id}
                  >
                    <div className="card h-70">
                      <div className="card-body d-flex flex-column">
                        <div className="position-relative">
                          <img
                            className="card-images w-100"
                            src={opportunity.imageUrl || "/images/pfp.png"}
                            alt={opportunity.title}
                          />
                          <span className="badge bg-success position-absolute bottom-0 start-0 m-1">
                            [ {opportunity.type} ]
                          </span>
                        </div>

                        <h5 className="card-title fw-bold fs-6 mb-auto">{opportunity.title}</h5>
                        <p className="card-text text small mt-0">{opportunity.description}</p>
                        <Link
                          to={`/opportunity/${opportunity._id}`}
                          className="btn btn-success btn-sm py-0 px-2 fs-7 mt-0 rounded-3 align-self-start"
                        >
                          <small>View details</small>
                        </Link>
                      </div>
                    </div>
                  </div>
                ))}
                {!data.opportunities.length && (
                  <p>
                    There isn't any opportunity yet.
                    <Link to="/contribute"> Clic to share one!</Link>!
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
