/**
 * FILE: ContributePage.tsx
 * PURPOSE: Renders a protected form that lets a logged-in user submit a new educational opportunity for review. It collects title, type, areas, grade level, image URL, description, deadline, location, website URL and comma-separated tags, using local constants for the allowed types, areas and levels. On submit it posts the whole form to the backend and navigates to the redirect path returned by the API; failures appear in an alert and the submit button is disabled while the request is in flight.
 * CONTEXT: Page component rendered by the "/contribute" route under MainLayout in App.tsx, wrapped in ProtectedRoute so only authenticated users can see it.
 */

import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { apiPost, errorMessage } from "../services/api";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { usePageStyles } from "../hooks/usePageStyles";
import type { CreateOpportunityResult } from "../types";

const OPPORTUNITY_TYPES = [
  "Scholarships & Financial Aid",
  "Competitions & Contests",
  "Internships & Work Experiences",
  "Research Programs",
  "Conferences & Workshops",
  "Summer Programs & Camps",
  "Exchange & Study Abroad",
  "Courses & Certifications"
];

const AREAS = [
  { value: "Mathematics", id: "math" },
  { value: "Computer Science", id: "cs" },
  { value: "Arts & Design", id: "arts" },
  { value: "Engineering", id: "eng" }
];

const GRADE_LEVELS = [
  "Middle School",
  "High School",
  "Undergraduate",
  "Postgraduate / Master's",
  "Doctorate / PhD",
  "Open to all levels"
];

interface ContributeForm {
  title: string;
  type: string;
  area: string[];
  gradeLevels: string;
  imageUrl: string;
  description: string;
  deadline: string;
  location: string;
  url: string;
  tags: string;
}

const emptyForm: ContributeForm = {
  title: "",
  type: "",
  area: [],
  gradeLevels: "",
  imageUrl: "",
  description: "",
  deadline: "",
  location: "",
  url: "",
  tags: ""
};

/**
 * ContributePage
 * Objective: Let an authenticated user share an opportunity and send it into the verification queue.
 * Input: none — it takes no props and reads no route params; it uses useNavigate, the form/error/busy state and the auth-protected route
 * Output: JSX.Element — a two-step form of controlled inputs with a submit button and an error alert when submission fails
 * Data flow: POST /opportunities via apiPost<CreateOpportunityResult> with the form state; result.redirectTo drives navigation, and failures populate error
 */
export default function ContributePage() {
  useDocumentTitle("Scholar Find - Contribute");
  usePageStyles("contribute.css");

  const navigate = useNavigate();
  const [form, setForm] = useState<ContributeForm>(emptyForm);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  /**
   * setField
   * Objective: Keep one form input synchronized with component state.
   * Input: field: K extends keyof ContributeForm — the property to update; value: ContributeForm[K] — the new value for that property
   * Output: side effect — replaces the chosen field in the form state while preserving all other fields
   * Data flow: no API calls; the updated form object is what handleSubmit later sends to POST /opportunities
   */
  const setField = <K extends keyof ContributeForm>(field: K, value: ContributeForm[K]) => {
    setForm((previous) => ({ ...previous, [field]: value }));
  };

  /**
   * toggleArea
   * Objective: Add or remove an area selection from the multi-select checkboxes.
   * Input: value: string — the area option to toggle
   * Output: side effect — updates form.area by adding the value or filtering it out
   * Data flow: no API calls; the resulting area array becomes part of the payload posted to /opportunities
   */
  const toggleArea = (value: string) => {
    setForm((previous) => ({
      ...previous,
      area: previous.area.includes(value)
        ? previous.area.filter((item) => item !== value)
        : [...previous.area, value]
    }));
  };

  /**
   * handleSubmit
   * Objective: Submit the completed form and move the user to the page chosen by the backend.
   * Input: event: FormEvent<HTMLFormElement> — the submit event, whose default browser behavior is prevented
   * Output: side effect — sets busy/error state, posts the form, and navigates to result.redirectTo on success
   * Data flow: POST /opportunities with the current form state via apiPost<CreateOpportunityResult>; failures populate error and busy is always reset in finally
   */
  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true);
    setError("");

    try {
      const result = await apiPost<CreateOpportunityResult>("/opportunities", form);
      navigate(result.redirectTo);
    } catch (reason) {
      setError(errorMessage(reason));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="container">
      <div className="title-container">
        <h1>CONTRIBUTE: SHARE AN OPPORTUNITY</h1>
        <p className="title-description">Help build the database by sharing educational opportunities.</p>
      </div>

      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="row justify-content-center">
          {/* basic information */}
          <div className="col-lg-5">
            <h2 className="text-center text-lg-start">STEP 1: Basic Information</h2>

            <h5>TITLE</h5>
            <input
              type="text"
              name="title"
              className="form-control element"
              placeholder="Enter title"
              value={form.title}
              onChange={(event) => setField("title", event.target.value)}
            />

            <div className="row">
              <div className="col-12">
                <h5>TYPE</h5>
                <select
                  name="type"
                  className="form-select btn-dropdown-custom element w-100"
                  value={form.type}
                  onChange={(event) => setField("type", event.target.value)}
                >
                  <option value="">Select opportunity type</option>
                  {OPPORTUNITY_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="row">
              <div className="col-lg-4">
                <h5>AREA</h5>
                <div className="row">
                  <div className="col-12">
                    <div className="row">
                      <div className="col-6 col-md-12">
                        {AREAS.map((area) => (
                          <div className="form-check" key={area.id}>
                            <input
                              className="form-check-input"
                              type="checkbox"
                              name="area"
                              value={area.value}
                              id={area.id}
                              checked={form.area.includes(area.value)}
                              onChange={() => toggleArea(area.value)}
                            />
                            <label className="form-check-label" htmlFor={area.id}>
                              {area.value}
                            </label>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="col-lg-8">
                <h5>GRADE LEVEL</h5>
                <select
                  name="gradeLevels"
                  className="form-select btn-dropdown-custom element w-100"
                  value={form.gradeLevels}
                  onChange={(event) => setField("gradeLevels", event.target.value)}
                >
                  <option value="">Select grade level</option>
                  {GRADE_LEVELS.map((level) => (
                    <option key={level} value={level}>
                      {level}
                    </option>
                  ))}
                </select>

                <h5 className="mt-3">IMAGE URL</h5>
                <input
                  type="url"
                  name="imageUrl"
                  className="form-control element"
                  placeholder="https://..."
                  value={form.imageUrl}
                  onChange={(event) => setField("imageUrl", event.target.value)}
                />
              </div>
            </div>
          </div>

          {/* details */}
          <div className="col-lg-5">
            <h2 className="text-center text-lg-start">STEP 2: Details & Location</h2>
            <div className="row">
              <div className="col-lg-6 d-flex flex-column">
                <h5>DESCRIPTION</h5>
                <textarea
                  name="description"
                  className="form-control resize-none flex-grow-1 element"
                  placeholder="Write a brief description"
                  value={form.description}
                  onChange={(event) => setField("description", event.target.value)}
                />
              </div>
              <div className="col-lg-6">
                <h5>DEADLINE</h5>
                <input
                  type="date"
                  name="deadline"
                  className="form-control element"
                  value={form.deadline}
                  onChange={(event) => setField("deadline", event.target.value)}
                />

                <h5>LOCATION</h5>
                <input
                  type="text"
                  name="location"
                  className="form-control element"
                  placeholder="City, country or online"
                  value={form.location}
                  onChange={(event) => setField("location", event.target.value)}
                />
              </div>
              <div className="col-lg-6"></div>
            </div>

            <h5>URL</h5>
            <input
              type="text"
              name="url"
              className="form-control element"
              placeholder="Website URL"
              value={form.url}
              onChange={(event) => setField("url", event.target.value)}
            />

            <h5>KEYWORDS/TAGS</h5>
            <input
              type="text"
              name="tags"
              className="form-control element"
              placeholder="Comma-separated tags"
              value={form.tags}
              onChange={(event) => setField("tags", event.target.value)}
            />
          </div>
        </div>

        {/* buttons */}
        <div className="row justify-content-center mt-4">
          <div className="col-auto">
            <button
              type="submit"
              name="status"
              value="Pending"
              className="btn btn-success btn-submit"
              disabled={busy}
            >
              SUBMIT FOR VERIFICATION
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
