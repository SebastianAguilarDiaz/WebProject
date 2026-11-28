/**
 * FILE: requireAuthJwt.js
 * PURPOSE: Protects the legacy JWT endpoints by validating the Bearer token from the Authorization header with the JWT_SECRET environment variable. On success it attaches a minimal req.user object containing the token's subject id, which downstream handlers use to resolve the account. On any failure it responds with a uniform JSON 401 instead of exposing verification details.
 * CONTEXT: Middleware layer. It is imported by authJwtRoutes.js and runs before the GET /api/auth-jwt/me handler.
 */
import jwt from "jsonwebtoken";

/**
 * requireAuthJwt
 * Objective: Authenticates a request without a server session by verifying the signed JWT supplied by the client and making the user id available to later handlers. It keeps token-validation errors from leaking by mapping every failure to the same Unauthorized response.
 * Input: req — Express request; req.headers.authorization must be exactly "Bearer <jwt>", and the verified token's sub claim is assigned to req.user.id; res — Express response; next — next middleware, called only after a valid token is verified.
 * Output: void — sends 401 JSON { error: "Unauthorized" } for a missing, malformed or invalid/expired token, otherwise calls next() with no response body.
 */
export const requireAuthJwt = (req, res, next) => {
  const header = req.headers.authorization || "";
  const parts = header.split(" ");

  if (parts.length !== 2 || parts[0] !== "Bearer") {
    return res.status(401).json({ error: "Unauthorized" });
  }

  try {
    const payload = jwt.verify(parts[1], process.env.JWT_SECRET);
    req.user = { id: payload.sub };
    next();
  } catch (err) {
    return res.status(401).json({ error: "Unauthorized" });
  }
};
