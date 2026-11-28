/**
 * FILE: userRoutes.js
 * PURPOSE: Exposes the small user-account API used by the React profile page, currently a single endpoint for changing the display name. It accepts a JSON body, lets user-service.js own all validation and persistence, and returns the updated public user so the client can refresh immediately. Anonymous callers are rejected before the handler runs.
 * CONTEXT: Route layer. server.js mounts this router at /api/users; the handler calls updateUserName from user-service.js and is guarded by the requireLogin middleware.
 */
import express from "express";
import { requireLogin } from "../middleware/requireLogin.js";
import { updateUserName } from "../../services/user-service.js";

const router = express.Router();

// Replaces POST /profile/name. The validation stays in updateUserName.
/**
 * PATCH /me/name handler
 * Objective: Handles PATCH /api/users/me/name and updates the display name of the signed-in user, replacing the old POST /profile/name form action. Validation such as trimming, maximum length and existence checks stays in updateUserName.
 * Input: req — Express request; req.body.name is the requested new name and req.session.userId identifies the user to update, with requireLogin rejecting anonymous callers before this handler runs; res — Express response; next — next middleware, called with any unexpected service error.
 * Output: Promise<void> | void — sends 400 JSON { error } when validation fails or the user cannot be found, otherwise 200 JSON { outcome: "success", user } with the updated public user; forwards unexpected errors to next(err).
 */
router.patch("/me/name", requireLogin, async (req, res, next) => {
  try {
    const { name } = req.body || {};
    const result = await updateUserName(req.session.userId, name);

    if (result.error) {
      return res.status(400).json({ error: result.error });
    }

    return res.json({ outcome: "success", user: result.user });
  } catch (err) {
    next(err);
  }
});

export default router;
