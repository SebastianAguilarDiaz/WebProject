/**
 * FILE: Navbar.tsx
 * PURPOSE: Renders the shared top navigation bar for every page of the single-page app, reproducing the markup and link order of the original EJS navbar. It owns a local search input that stays synchronized with the current "q" query parameter and turns submissions into client-side navigation to /explore instead of a server GET. The six navigation links use React Router NavLink so the active route receives the "active" CSS class without a page reload.
 * CONTEXT: shared UI component used by the application layout
 */
import { useEffect, useState, type FormEvent } from "react";
import { NavLink, useNavigate, useSearchParams } from "react-router-dom";

// Same markup and link order as the navbar shared by every original EJS view.
// The only change is client-side navigation and a search form that pushes the
// query string to /explore instead of submitting a GET request to the server.
/**
 * Navbar
 * Objective: Provides the persistent site header with brand link, responsive collapse toggle, search form, and links to Home, Explore, Contribute, Verify, My Profile, and About.
 * Input: none
 * Output: JSX.Element containing the Bootstrap navbar, search form, and navigation list.
 * Data flow: Reads the "q" parameter through useSearchParams into local query state (kept in sync by an effect), and calls useNavigate on form submission to push /explore?q=<encoded query> (or /explore when empty).
 */
export default function Navbar() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const currentQuery = searchParams.get("q") || "";
  const [query, setQuery] = useState(currentQuery);

  useEffect(() => {
    setQuery(currentQuery);
  }, [currentQuery]);

  /**
   * handleSearch
   * Objective: Prevents the browser's default form submission and navigates to the explore page with the trimmed search term encoded in the query string.
   * Input: event — FormEvent<HTMLFormElement>, the search form's submit event.
   * Output: void; the side effect is a client-side navigation.
   * Data flow: Reads the local query state initialized from the URL's "q" parameter and calls navigate("/explore?q=...") or navigate("/explore") when the term is empty.
   */
  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const clean = query.trim();
    navigate(clean ? `/explore?q=${encodeURIComponent(clean)}` : "/explore");
  };

  /**
   * navClass
   * Objective: Computes the CSS class string for a NavLink based on whether its route is active.
   * Input: { isActive } — object with isActive: boolean supplied by React Router's NavLink.
   * Output: string, either "nav-link active" or "nav-link".
   * Data flow: Consumes only the isActive flag passed by NavLink; no context, state, or API call.
   */
  const navClass = ({ isActive }: { isActive: boolean }) =>
    isActive ? "nav-link active" : "nav-link";

  return (
    <nav className="navbar navbar-expand-lg navbar-color">
      <div className="container">
        <NavLink className="navbar-brand" to="/">
          Scholar Find
        </NavLink>

        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#sdgNav"
          aria-controls="sdgNav"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse" id="sdgNav">
          <form className="d-flex search-bar" role="search" onSubmit={handleSearch}>
            <input
              className="form-control me-2"
              id="search-bar"
              name="q"
              type="search"
              placeholder="Search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />

            <button className="btn btn-success" type="submit">
              Search
            </button>
          </form>

          <ul className="navbar-nav me-auto">
            <li className="nav-item">
              <NavLink className={navClass} to="/" end>
                Home
              </NavLink>
            </li>

            <li className="nav-item">
              <NavLink className={navClass} to="/explore">
                Explore
              </NavLink>
            </li>

            <li className="nav-item">
              <NavLink className={navClass} to="/contribute">
                Contribute
              </NavLink>
            </li>

            <li className="nav-item">
              <NavLink className={navClass} to="/verify">
                Verify
              </NavLink>
            </li>

            <li className="nav-item">
              <NavLink className={navClass} to="/myProfile">
                My Profile
              </NavLink>
            </li>

            <li className="nav-item">
              <NavLink className={navClass} to="/about">
                About
              </NavLink>
            </li>
          </ul>
        </div>
      </div>
    </nav>
  );
}
