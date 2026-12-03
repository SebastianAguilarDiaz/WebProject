/**
 * FILE: auth-jwt-fetch.js
 * PURPOSE: Wraps the browser fetch API for the legacy JWT flow so callers automatically send the stored bearer 
   token and do not have to handle expired credentials themselves. It merges the Authorization header into any 
   supplied options without mutating the caller's objects, issues the request, and clears the token when the 
   server answers 401. The response is returned untouched so callers can still read its status and body.
 * CONTEXT: Legacy browser script served as a static ES module under /js by server.js; it imports token-store.js 
   and is used by legacy clients that call JWT-protected endpoints.
 */
import { getToken, clearToken } from "./token-store.js";

// Wrapper for fetch with JWT
/**
 * authJwtFetch
 * Objective: Performs a fetch request with the current JWT attached, removing the token when the API rejects it 
   so the user is not left with stale credentials. It preserves the caller's headers and other fetch options by 
   copying them instead of mutating them.
 * Input: url — the request URL passed to fetch; options — optional fetch options such as method, headers and body; 
   the token is read from browser localStorage through getToken under key "scholarfind_jwt_token".
 * Output: Promise<Response> — resolves to the unmodified fetch Response; side effects are an Authorization: 
   Bearer <token> header added to the request and a localStorage write removing the token via clearToken only when 
   the response status is 401.
 */
export const authJwtFetch = async (url, options = {}) => {
  const token = getToken();
  const headers = Object.assign({}, options.headers || {});

  if (token) {
    headers["Authorization"] = "Bearer " + token;
  }

  const res = await fetch(url, Object.assign({}, options, { headers }));

  // If token is invalid/expired just clear it
  if (res.status === 401) {
    clearToken();
  }

  return res;
};
