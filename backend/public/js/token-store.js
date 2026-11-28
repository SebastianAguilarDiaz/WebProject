/**
 * FILE: token-store.js
 * PURPOSE: Provides a tiny browser-side storage module for the legacy JWT flow. It reads and writes the signed token under a single localStorage key, removes it on logout, and builds an Authorization header object for fetch calls. Every localStorage access is wrapped in try/catch so privacy modes or disabled storage do not break the page.
 * CONTEXT: Legacy browser script served as a static ES module under /js by server.js; it is imported by login-jwt.js and auth-jwt-fetch.js.
 */
// Simple token storage for JWT + localStorage
const TOKEN_KEY = "scholarfind_jwt_token";

/**
 * getToken
 * Objective: Retrieves the stored JWT so callers can decide whether the user is logged in or attach the token to a request. Storage failures are treated as "no token" instead of throwing.
 * Input: no arguments; reads the browser localStorage key "scholarfind_jwt_token" through localStorage.getItem.
 * Output: string | null — returns the stored token, or null when there is none or storage access throws; performs no localStorage writes, DOM changes, fetch calls or redirects.
 */
export const getToken = () => {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch (err) {
    return null;
  }
};

/**
 * setToken
 * Objective: Persists a newly issued JWT so subsequent page loads and API calls can reuse it. An empty or falsy token is ignored so a meaningless value is never stored.
 * Input: token — the JWT string returned by the login or register endpoint; the write target is the browser localStorage key "scholarfind_jwt_token".
 * Output: void — writes the token to localStorage when it is truthy; silently ignores storage errors and makes no DOM changes, fetch calls or redirects.
 */
export const setToken = (token) => {
  try {
    if (!token) return;
    localStorage.setItem(TOKEN_KEY, token);
  } catch (err) {
    // ignore storage errors
  }
};

/**
 * clearToken
 * Objective: Removes the stored JWT so the browser no longer sends it, which is needed for logout and for discarding a token that the server has rejected.
 * Input: no arguments; removes the browser localStorage key "scholarfind_jwt_token" through localStorage.removeItem.
 * Output: void — deletes the key from localStorage; silently ignores storage errors and makes no DOM changes, fetch calls or redirects.
 */
export const clearToken = () => {
  try {
    localStorage.removeItem(TOKEN_KEY);
  } catch (err) {
    // ignore
  }
};

/**
 * getAuthHeader
 * Objective: Builds the header object that legacy fetch callers spread into their request options, so they do not need to know the storage key or the token format. It returns an empty object when no token is available.
 * Input: no arguments; reads the token through getToken from the browser localStorage key "scholarfind_jwt_token".
 * Output: object — returns {} when there is no token, otherwise { Authorization: "Bearer <token>" }; makes no localStorage writes, DOM changes, fetch calls or redirects.
 */
export const getAuthHeader = () => {
  const token = getToken();
  if (!token) return {};
  return { Authorization: "Bearer " + token };
};
