/**
 * FILE: principalRoutes.js
 * PURPOSE: Serves the read-only data that the React pages render: featured opportunities for Home, filtered opportunities for Explore, protected profile data for MyProfile, the verification queue with the visitor's votes and leaderboard for Verify, and a single opportunity detail record. The handlers translate query strings, route parameters and the session into service calls and shape results into the same JSON field names the old EJS views received.
 * CONTEXT: Route layer. server.js mounts this router at /api; handlers use opportunity-service.js and user-service.js, the model constants from models/Opportunity.js, and the parseExploreFilters and requireLogin middleware.
 */
import express from "express";
import {
  findOpportunity,
  findOpportunities,
  findFeaturedOpportunities,
  buildOpportunityFilter
} from "../../services/opportunity-service.js";
import {
  OPPORTUNITY_AREAS,
  OPPORTUNITY_GRADE_LEVELS,
  OPPORTUNITY_TYPES
} from "../../models/Opportunity.js";
import { parseExploreFilters } from "../middleware/parseExploreFilters.js";
import { requireLogin } from "../middleware/requireLogin.js";
import { getMyVotes, getUserById, getUserStats, getLeaderboard } from "../../services/user-service.js";

const router = express.Router();

// Home: the 3 verified opportunities with the most votes.
/**
 * GET /home handler
 * Objective: Handles GET /api/home and returns the featured opportunities as JSON, which are the three verified opportunities with the most total votes. It exists so the Home page can show a ranked selection without duplicating aggregation logic in the browser.
 * Input: req — Express request; no route parameters, query fields or session values are read by this handler; res — Express response; next — next middleware, called with any service error.
 * Output: Promise<void> | void — sends 200 JSON { featuredOpportunities } with an empty array when the service returns nothing; forwards errors to next(err).
 */
router.get("/home", async (req, res, next) => {
  try {
    const featuredOpportunities = await findFeaturedOpportunities();
    res.json({ featuredOpportunities: featuredOpportunities || [] });
  } catch (err) {
    next(err);
  }
});

// Explore: the regex stays in buildOpportunityFilter on the backend.
/**
 * GET /explore handler
 * Objective: Handles GET /api/explore and returns verified opportunities matching the submitted filters, together with the allowed area, level and type constants and the selected filters so the page can rebuild its controls. The search regex is built on the server through buildOpportunityFilter from the normalized req.filters produced by parseExploreFilters.
 * Input: req — Express request; req.query.area, req.query.level and req.query.type are checkbox values normalized by parseExploreFilters into req.filters.area/level/type arrays, and req.query.q is the search text trimmed into req.filters.q; res — Express response; next — next middleware, called with any service error.
 * Output: Promise<void> | void — sends 200 JSON { opportunities, OPPORTUNITY_AREAS, OPPORTUNITY_GRADE_LEVELS, OPPORTUNITY_TYPES, selected } with an empty opportunities array when nothing matches; forwards errors to next(err).
 */
router.get("/explore", parseExploreFilters, async (req, res, next) => {
  try {
    const filter = buildOpportunityFilter(req.filters);
    const opportunities = await findOpportunities(filter);

    res.json({
      opportunities: opportunities || [],
      OPPORTUNITY_AREAS,
      OPPORTUNITY_GRADE_LEVELS,
      OPPORTUNITY_TYPES,
      selected: req.filters
    });
  } catch (err) {
    next(err);
  }
});

// MyProfile: protected profile data used by the React profile page.
/**
 * GET /myProfile handler
 * Objective: Handles GET /api/myProfile and assembles the protected data shown on the profile page: the user, their statistics and the opportunities they created. requireLogin guards the route; if the session points to a deleted user, the session is destroyed and the client is told to go to the login page.
 * Input: req — Express request; req.session.userId identifies the signed-in user and is used for all three lookups; res — Express response; next — next middleware, called with any service error.
 * Output: Promise<void> | void — sends 401 JSON { error: "User not found", redirect: "/login" } after destroying a stale session, otherwise 200 JSON { user, stats, sharedOpportunities } with an empty array when no opportunities exist; forwards errors to next(err).
 */
router.get("/myProfile", requireLogin, async (req, res, next) => {
  try {
    const [user, stats, sharedResult] = await Promise.all([
      getUserById(req.session.userId),
      getUserStats(req.session.userId),
      findOpportunities({ createdBy: req.session.userId })
    ]);

    if (!user) {
      return req.session.destroy(() => {
        res.status(401).json({ error: "User not found", redirect: "/login" });
      });
    }

    return res.json({
      user,
      stats,
      sharedOpportunities: sharedResult || []
    });
  } catch (err) {
    next(err);
  }
});

// Verify: queue, the visitor's votes, stats and leaderboard.
/**
 * GET /verify handler
 * Objective: Handles GET /api/verify and returns everything the verification page needs: pending opportunities, the votes the visitor has already cast on them, their personal statistics when signed in, and the top five verifiers. It lets an anonymous visitor browse the queue while still giving signed-in users their personalized state.
 * Input: req — Express request; req.session.userId is optional and, when present, is used to load personal votes and statistics; res — Express response; next — next middleware, called with any service error.
 * Output: Promise<void> | void — sends 200 JSON { pendingOpportunities, myVotes, stats, leaderboard }; stats is null for anonymous visitors and the arrays fall back to empty; forwards errors to next(err).
 */
router.get("/verify", async (req, res, next) => {
  try {
    const [pendingResult, leaderboard] = await Promise.all([
      findOpportunities({ status: "Pending" }),
      getLeaderboard(5)
    ]);

    const pendingOpportunities = pendingResult || [];
    const myVotes = await getMyVotes(
      req.session.userId,
      pendingOpportunities.map((opportunity) => opportunity._id)
    );
    const stats = req.session.userId ? await getUserStats(req.session.userId) : null;

    res.json({
      pendingOpportunities,
      myVotes,
      stats,
      leaderboard: leaderboard || []
    });
  } catch (err) {
    next(err);
  }
});

// Opportunity detail. Keeps the same field names the EJS view received.
/**
 * GET /opportunities/:id handler
 * Objective: Handles GET /api/opportunities/:id and returns one opportunity in the exact shape the former EJS detail view expected, including a localized deadline and the current user's vote. It returns 404 when the id does not match a stored opportunity.
 * Input: req — Express request; req.params.id is the MongoDB id used by findOpportunity, and req.session.userId, which may be absent, is used to look up the visitor's vote on that opportunity; res — Express response; next — next middleware, called with any service error.
 * Output: Promise<void> | void — sends 404 JSON { error: "Opportunity not found" } when there is no match, otherwise 200 JSON with id, title, type, area, gradeLevels, image, description, deadline, deadlineRaw, location, url, tags, trustScore and myVote; forwards errors to next(err).
 */
router.get("/opportunities/:id", async (req, res, next) => {
  try {
    const opportunity = await findOpportunity(req.params.id);
    if (!opportunity) {
      return res.status(404).json({ error: "Opportunity not found" });
    }

    const myVoteMap = await getMyVotes(req.session.userId, [opportunity._id]);

    return res.json({
      id: opportunity._id,
      title: opportunity.title,
      type: opportunity.type,
      area: opportunity.area,
      gradeLevels: opportunity.gradeLevels,
      image: opportunity.imageUrl,
      description: opportunity.description,
      deadline: opportunity.deadline
        ? new Date(opportunity.deadline).toLocaleDateString()
        : undefined,
      deadlineRaw: opportunity.deadline || null,
      location: opportunity.location,
      url: opportunity.url,
      tags: opportunity.tags,
      trustScore: opportunity.trustScore,
      myVote: myVoteMap[String(opportunity._id)] || null
    });
  } catch (err) {
    next(err);
  }
});

export default router;
