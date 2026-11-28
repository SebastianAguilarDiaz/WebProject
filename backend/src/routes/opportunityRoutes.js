/**
 * FILE: opportunityRoutes.js
 * PURPOSE: Defines the write endpoints for opportunities: creating a new opportunity from the Contribute form and casting, changing or removing a verification vote. Creation uses the session author and normalizes tags through middleware, while voting delegates the 100-vote promotion and deletion rule to the vote service and returns fresh counts to the React client. Both endpoints answer with JSON redirect targets instead of rendering pages.
 * CONTEXT: Route layer. server.js mounts this router at /api; the routes call opportunity-service.js, vote-service.js and the safeRedirect helper and are protected by requireLogin, with parseOpportunity on the create route.
 */
import express from "express";
import { parseOpportunity } from "../middleware/parseOpportunity.js";
import { requireLogin } from "../middleware/requireLogin.js";
import { createOpportunity, findOpportunity } from "../../services/opportunity-service.js";
import { castVote } from "../../services/vote-service.js";
import { safeRedirect } from "../../services/auth-service.js";

const router = express.Router();

// Creates an opportunity from the Contribute form.
/**
 * POST /opportunities handler
 * Objective: Handles POST /api/opportunities and creates a pending opportunity using data submitted by the Contribute form. It whitelists the accepted fields, derives an avatar image from the title when none is supplied, normalizes tags through parseOpportunity, and returns the page the client should open next.
 * Input: req — Express request; req.body contains title, type, area, gradeLevels, imageUrl, description, deadline, location, url and tags (tags already normalized by parseOpportunity), and req.session.userId supplies createdBy; res — Express response; next — next middleware, called with any service error.
 * Output: Promise<void> | void — sends 400 JSON { error: "Could not create opportunity" } on a database failure, otherwise 201 JSON { outcome: "success", opportunity, redirectTo: "/opportunity/<id>" }; forwards errors to next(err).
 */
router.post("/opportunities", requireLogin, parseOpportunity, async (req, res, next) => {
  try {
    // Whitelist only the fields accepted by the schema.
    const { title, type, area, gradeLevels, imageUrl, description, deadline, location, url, tags } = req.body;

    // If no image is provided, generate one from the program name.
    const avatarUrl = `https://ui-avatars.com/api/?name=${encodeURIComponent(title || 'Opportunity')}&background=random&color=fff&size=256`;

    const created = await createOpportunity({
      title: title || undefined,
      type: type || undefined,
      area: !area ? undefined : (Array.isArray(area) ? area : [area]),
      gradeLevels: !gradeLevels ? undefined : (Array.isArray(gradeLevels) ? gradeLevels : [gradeLevels]),
      imageUrl: (imageUrl && imageUrl.trim()) || avatarUrl,
      description: description || undefined,
      deadline: deadline || undefined,
      location: location || undefined,
      url: url || undefined,
      tags,
      createdBy: req.session.userId
    });

    if (!created) {
      return res.status(400).json({ error: "Could not create opportunity" });
    }

    return res.status(201).json({
      outcome: "success",
      opportunity: created,
      redirectTo: `/opportunity/${created._id}`
    });
  } catch (err) {
    next(err);
  }
});

// Receives a valid or invalid vote for an opportunity.
/**
 * POST /opportunities/:id/vote handler
 * Objective: Handles POST /api/opportunities/:id/vote and records the signed-in user's valid or invalid vote, allowing it to be changed or the opportunity to be removed by the service's 100-vote rule. It translates service outcomes into precise status codes and re-reads the opportunity so React can refresh trust scores without another request.
 * Input: req — Express request; req.params.id is the opportunity MongoDB id, req.body.vote is "valid" or "invalid", req.body.returnTo is an optional destination validated by safeRedirect, and req.session.userId identifies the voter; res — Express response; next — next middleware, called with any service error.
 * Output: Promise<void> | void — sends 404 JSON when the opportunity is missing, 400 JSON for an invalid vote value, 200 JSON { outcome: "deleted", statusBefore, redirectTo } when the opportunity is removed, or 200 JSON { outcome, statusBefore, trustScore, validVotes, invalidVotes, redirectTo } otherwise; forwards errors to next(err).
 */
router.post("/opportunities/:id/vote", requireLogin, async (req, res, next) => {
  try {
    const { vote, returnTo } = req.body || {};
    const result = await castVote(req.session.userId, req.params.id, vote);

    if (result.outcome === "not_found") {
      return res.status(404).json({ error: "Opportunity not found" });
    }
    if (result.outcome === "invalid_value") {
      return res.status(400).json({ error: "Invalid vote" });
    }

    // Deleted: Verified opportunities go back to Explore, Pending to the queue.
    if (result.outcome === "deleted") {
      return res.json({
        outcome: "deleted",
        statusBefore: result.statusBefore,
        redirectTo: result.statusBefore === "Verified" ? "/explore" : "/verify"
      });
    }

    // Return the updated numbers so React can refresh without an extra call.
    const updated = await findOpportunity(req.params.id);

    return res.json({
      outcome: result.outcome,
      statusBefore: result.statusBefore,
      trustScore: updated ? updated.trustScore : null,
      validVotes: updated ? updated.validVotes || 0 : 0,
      invalidVotes: updated ? updated.invalidVotes || 0 : 0,
      redirectTo: safeRedirect(returnTo, `/opportunity/${req.params.id}`)
    });
  } catch (err) {
    next(err);
  }
});

export default router;
