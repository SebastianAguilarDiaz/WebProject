import { Link } from "react-router-dom";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { usePageStyles } from "../hooks/usePageStyles";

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
