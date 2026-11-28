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
router.get("/home", async (req, res, next) => {
  try {
    const featuredOpportunities = await findFeaturedOpportunities();
    res.json({ featuredOpportunities: featuredOpportunities || [] });
  } catch (err) {
    next(err);
  }
});

// Explore: the regex stays in buildOpportunityFilter on the backend.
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
