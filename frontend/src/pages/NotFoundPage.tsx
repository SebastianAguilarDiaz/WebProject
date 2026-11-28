/**
 * FILE: NotFoundPage.tsx
 * PURPOSE: Renders the fallback 404 screen shown for URLs that match no route. It sets the document title to "404 - Not Found", reuses the home page stylesheet, and displays a short explanation with a "Go Home" link back to the root path. It contains no data fetching and no form, so it always renders the same content.
 * CONTEXT: Page component rendered by the "*" catch-all route in App.tsx, outside both the MainLayout and AuthLayout layout routes, so it appears without the shared navbar and footer.
 */

import { Link } from "react-router-dom";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { usePageStyles } from "../hooks/usePageStyles";

/**
 * NotFoundPage
 * Objective: Tell a visitor that the requested page does not exist and offer a way back.
 * Input: none — it takes no props and uses only the document-title and page-style hooks
 * Output: JSX.Element — a centered 404 heading, explanation text and a "Go Home" link to "/"
 * Data flow: no API endpoints are called and no state is stored; the link is handled by client-side routing
 */
export default function NotFoundPage() {
  useDocumentTitle("404 - Not Found");
  usePageStyles("index.css");

  return (
    <div className="container text-center mt-5">
      <h1>404 - Page not found</h1>
      <p>The page you are looking for does not exist.</p>
      <Link to="/" className="btn btn-success">
        Go Home
      </Link>
    </div>
  );
}
