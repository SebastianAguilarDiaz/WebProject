/**
 * FILE: parseExploreFilters.js
 * PURPOSE: Translates the Explore page's URL query string into a predictable filter object attached to req.filters. Checkbox controls can send a single value as a string or several values as an array, so area, level and type are always normalized to arrays and the free-text query is trimmed. Downstream handlers then pass req.filters to buildOpportunityFilter without worrying about query-string shapes.
 * CONTEXT: Middleware layer. It runs before the GET /api/explore handler in principalRoutes.js; a small local toArray helper does the string-to-array normalization.
 */
// Express gives a string when one checkbox is checked and an array when
// several are checked, so this normalizes them to arrays.
const toArray = (value) => (value === undefined ? [] : [].concat(value));

// Reads the Explore query string and stores the normalized filters in req.filters.
/**
 * parseExploreFilters
 * Objective: Produces a uniform req.filters object from the request query so the Explore handler can build a MongoDB filter consistently. Trimming the search text also prevents whitespace-only searches from being treated as meaningful input.
 * Input: req — Express request; req.query.area, req.query.level and req.query.type are optional checkbox values that may be strings or arrays, and req.query.q is the optional search text; res — Express response, unused; next — next middleware, always called so the route handler runs.
 * Output: void — assigns { area: string[], level: string[], type: string[], q: string } to req.filters and calls next() without sending a response.
 */
export const parseExploreFilters = (req, res, next) => {
  req.filters = {
    area: toArray(req.query.area),
    level: toArray(req.query.level),
    type: toArray(req.query.type),
    // The search text is trimmed to avoid empty searches.
    q: (req.query.q || '').trim()
  };

  next();
};
