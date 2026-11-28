/**
 * FILE: parseOpportunity.js
 * PURPOSE: Normalizes the tags submitted by the Contribute form before the create handler writes an opportunity to the database. It accepts a single string, an array or a comma-separated string, trims and lowercases entries, removes empties and duplicates, and stores undefined when no usable tag remains. This keeps tag data consistent regardless of how many values the form sent.
 * CONTEXT: Middleware layer. It is placed between requireLogin and the POST /api/opportunities handler in opportunityRoutes.js, mutating req.body.tags in place.
 */
// Normalizes the tags field sent by the Contribute form.
/**
 * parseOpportunity
 * Objective: Converts the raw tags field into a clean array, or undefined, so the opportunity schema never receives empty, padded or duplicated tags. It also creates req.body when no body was parsed at all.
 * Input: req — Express request; req.body.tags may be undefined, null, an empty string, a single tag string, an array of tags or a comma-separated string, and req.body is created if missing; res — Express response, unused; next — next middleware, always called so the create handler runs.
 * Output: void — writes the normalized array to req.body.tags, or undefined when there are no usable tags, and calls next() without sending a response.
 */
export const parseOpportunity = (req, res, next) => {
  if (!req.body) req.body = {};

  const raw = req.body.tags;

  // No tags: leave the field undefined so the database does not store an empty list.
  if (raw === undefined || raw === null || raw === '') {
    req.body.tags = undefined;
    return next();
  }

  // A single tag arrives as a string; several tags can arrive as an array
  // or as a comma-separated string.
  const list = Array.isArray(raw) ? raw : String(raw).split(',');
  const cleaned = [];
  for (const item of list) {
    // Trim, lowercase and skip empty or duplicated tags.
    const tag = String(item).trim().toLowerCase();
    if (tag === '') continue;
    if (!cleaned.includes(tag)) cleaned.push(tag);
  }

  req.body.tags = cleaned.length ? cleaned : undefined;
  next();
};
