/**
 * FILE: api.ts
 * PURPOSE: Centralizes every HTTP request made by the React application behind a small typed wrapper over fetch. It builds URLs from VITE_API_URL plus /api, sends cookies for the session, parses JSON or text responses, and converts non-OK responses into ApiError instances. Exported helpers cover GET, POST, PATCH, and DELETE as well as URL construction and user-facing error message extraction.
 * CONTEXT: HTTP client service used by contexts, hooks, and pages
 */
// Single entry point for every HTTP request made by the React app.
// In development VITE_API_URL is empty, so requests go to /api and Vite proxies
// them to http://localhost:3000. In production VITE_API_URL is the backend origin.

const API_ORIGIN = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");

/**
 * ApiError
 * Objective: Represents a failed API response with the HTTP status and the parsed response body attached for callers.
 * Input: constructor(status: number, message: string, payload?: unknown) — status is the HTTP status code, message is the error text extracted from the response, payload is the parsed body.
 * Output: Error subclass instance exposing readonly status and payload properties and the name "ApiError".
 * Data flow: Thrown by apiFetch for any response with !response.ok; consumed by errorMessage and page-level catch blocks.
 */
export class ApiError extends Error {
  readonly status: number;
  readonly payload: unknown;

  /**
   * constructor
   * Objective: Initializes an ApiError with the response status, message, and optional parsed payload.
   * Input: status — number HTTP status; message — string error message; payload — optional unknown parsed response body.
   * Output: ApiError instance with its name, status, and payload fields set.
   * Data flow: Called by apiFetch when the server returns a non-OK response.
   */
  constructor(status: number, message: string, payload?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.payload = payload;
  }
}

/**
 * apiPath
 * Objective: Builds the full API URL for a route-relative path.
 * Input: path — string such as "/auth/login"; a leading slash is added when missing.
 * Output: string combining API_ORIGIN (derived from VITE_API_URL with a trailing slash removed) and the "/api" prefix.
 * Data flow: Uses only module-level configuration; called by apiFetch before every request.
 */
export function apiPath(path: string): string {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${API_ORIGIN}/api${normalized}`;
}

/**
 * apiFetch
 * Objective: Performs a credentialed fetch against the API, parses the body, and either returns typed data or throws an ApiError.
 * Input: path — string route passed through apiPath; options — RequestInit defaulting to {}, including method, headers, and body.
 * Output: Promise<T> resolving to the parsed response payload cast to T, or rejecting with ApiError.
 * Data flow: Sets JSON Content-Type for non-FormData bodies, sends cookies with credentials: "include", reads response.text(), tries JSON.parse, and extracts payload.error for the error message.
 */
export async function apiFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers);

  if (options.body !== undefined && !(options.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(apiPath(path), {
    ...options,
    credentials: "include",
    headers
  });

  const text = await response.text();
  let payload: unknown = null;

  if (text) {
    try {
      payload = JSON.parse(text) as unknown;
    } catch {
      payload = text;
    }
  }

  if (!response.ok) {
    const message =
      typeof payload === "object" && payload !== null && "error" in payload
        ? String((payload as { error: unknown }).error)
        : `Request failed with status ${response.status}`;

    throw new ApiError(response.status, message, payload);
  }

  return payload as T;
}

/**
 * apiGet
 * Objective: Issues a GET request through the shared fetch wrapper.
 * Input: path — string API route.
 * Output: Promise<T>, the parsed response body typed by the caller.
 * Data flow: Delegates to apiFetch with method "GET"; used by pages and AuthContext to load data.
 */
export function apiGet<T>(path: string): Promise<T> {
  return apiFetch<T>(path, { method: "GET" });
}

/**
 * apiPost
 * Objective: Issues a POST request, JSON-serializing a body when one is provided.
 * Input: path — string API route; body — optional unknown value serialized with JSON.stringify.
 * Output: Promise<T>, the parsed response body typed by the caller.
 * Data flow: Delegates to apiFetch with method "POST"; used for login, register, logout, votes, and opportunity creation.
 */
export function apiPost<T>(path: string, body?: unknown): Promise<T> {
  return apiFetch<T>(path, {
    method: "POST",
    body: body === undefined ? undefined : JSON.stringify(body)
  });
}

/**
 * apiPatch
 * Objective: Issues a PATCH request, JSON-serializing a body when one is provided.
 * Input: path — string API route; body — optional unknown value serialized with JSON.stringify.
 * Output: Promise<T>, the parsed response body typed by the caller.
 * Data flow: Delegates to apiFetch with method "PATCH"; used for profile updates such as changing the display name.
 */
export function apiPatch<T>(path: string, body?: unknown): Promise<T> {
  return apiFetch<T>(path, {
    method: "PATCH",
    body: body === undefined ? undefined : JSON.stringify(body)
  });
}

/**
 * apiDelete
 * Objective: Issues a DELETE request through the shared fetch wrapper.
 * Input: path — string API route.
 * Output: Promise<T>, the parsed response body typed by the caller.
 * Data flow: Delegates to apiFetch with method "DELETE".
 */
export function apiDelete<T>(path: string): Promise<T> {
  return apiFetch<T>(path, { method: "DELETE" });
}

/**
 * errorMessage
 * Objective: Converts an unknown thrown value into a short message suitable for display in the UI.
 * Input: error — unknown value caught by a caller.
 * Output: string; the message of an ApiError or Error, or the generic "Something went wrong. Please try again." fallback.
 * Data flow: Reads only the caught value; used by pages when presenting failed requests.
 */
export function errorMessage(error: unknown): string {
  if (error instanceof ApiError) return error.message;
  if (error instanceof Error) return error.message;
  return "Something went wrong. Please try again.";
}
